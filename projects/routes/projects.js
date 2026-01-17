const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

router.get('/dashboard', requireLogin, async (req, res) => {
  const userId = req.session.user._id.toString();
  const projects = await Project.find({
    $or: [{ voditelj: userId }, { clanovi: userId }],
    arhiviran: false
  }).populate('voditelj').populate('clanovi');
  res.render('dashboard', { projects });
});

router.get('/projects', requireLogin, async (req, res) => {
  const projects = await Project.find().populate('voditelj').populate('clanovi');
  res.render('index', { projects });
});

router.get('/projects/new', requireLogin, async (req, res) => {
  const users = await User.find();
  res.render('new', { users });
});

router.post('/projects', requireLogin, async (req, res) => {
  const { naziv, opis, cijena, poslovi, datumPocetka, datumZavrsetka, clanovi } = req.body;
  const project = new Project({
    naziv,
    opis,
    cijena,
    poslovi,
    datumPocetka,
    datumZavrsetka,
    voditelj: req.session.user._id,
    clanovi: clanovi ? (Array.isArray(clanovi) ? clanovi : [clanovi]) : [],
    arhiviran: false
  });
  await project.save();
  res.redirect('/dashboard');
});

router.get('/projects/:id/edit', requireLogin, async (req, res) => {
  const project = await Project.findById(req.params.id).populate('clanovi');
  const userId = req.session.user._id.toString();
  const isVoditelj = project.voditelj.toString() === userId;

  let users = [];
  if (isVoditelj) users = await User.find();

  res.render('edit', { project, isVoditelj, users });
});

router.post('/projects/:id/edit', requireLogin, async (req, res) => {
  const project = await Project.findById(req.params.id);
  const userId = req.session.user._id.toString();
  const isVoditelj = project.voditelj.toString() === userId;

  if (isVoditelj) {
    const { naziv, opis, cijena, poslovi, datumPocetka, datumZavrsetka, clanovi } = req.body;
    project.naziv = naziv;
    project.opis = opis;
    project.cijena = cijena;
    project.poslovi = poslovi;
    project.datumPocetka = datumPocetka;
    project.datumZavrsetka = datumZavrsetka;
    project.clanovi = clanovi ? (Array.isArray(clanovi) ? clanovi : [clanovi]) : [];
  } else {
    project.poslovi = req.body.poslovi;
  }

  await project.save();
  res.redirect('/dashboard');
});

router.post('/projects/:id/delete', requireLogin, async (req, res) => {
  const project = await Project.findById(req.params.id);
  const userId = req.session.user._id.toString();
  if (!project) return res.redirect('/dashboard');
  if (project.voditelj.toString() !== userId) return res.redirect('/dashboard'); // samo voditelj
  await Project.findByIdAndDelete(req.params.id);
  res.redirect('/dashboard');
});

router.get('/projects/:id', requireLogin, async (req, res) => {
  const project = await Project.findById(req.params.id).populate('voditelj').populate('clanovi');
  res.render('detail', { project });
});

router.get('/archive', requireLogin, async (req, res) => {
  const userId = req.session.user._id.toString();
  const projects = await Project.find({
    $or: [{ voditelj: userId }, { clanovi: userId }],
    arhiviran: true
  }).populate('voditelj').populate('clanovi');
  res.render('archive', { projects });
});

router.post('/projects/:id/archive', requireLogin, async (req, res) => {
  const project = await Project.findById(req.params.id);
  const userId = req.session.user._id.toString();
  if (project.voditelj.toString() !== userId) return res.redirect('/dashboard');
  project.arhiviran = true;
  await project.save();
  res.redirect('/dashboard');
});

module.exports = router;
