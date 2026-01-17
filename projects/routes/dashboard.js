const express = require('express');
const router = express.Router();
const Project = require('../models/Project');

router.get('/dashboard', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const userId = req.session.user._id;

  // Projekti gdje je korisnik voditelj
  const voditeljProjekti = await Project.find({ voditelj: userId, arhiviran: false }).populate('clanovi');
  // Projekti gdje je korisnik član
  const clanProjekti = await Project.find({ clanovi: userId, arhiviran: false }).populate('clanovi');

  res.render('dashboard', { voditeljProjekti, clanProjekti });
});

router.get('/archive', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const userId = req.session.user._id;

  const arhivirani = await Project.find({
    $or: [
      { voditelj: userId },
      { clanovi: userId }
    ],
    arhiviran: true
  }).populate('clanovi');

  res.render('archive', { projekti: arhivirani });
});

module.exports = router;
