const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.get('/register', (req, res) => {
  res.render('register');
});

router.post('/register', async (req, res) => {
  await User.create(req.body);
  res.redirect('/login');
});

router.get('/login', (req, res) => {
  res.render('login');
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) {
    return res.render('login', { error: 'Neispravno korisničko ime ili lozinka' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.render('login', { error: 'Neispravno korisničko ime ili lozinka' });
  }

  req.session.user = user;
  res.redirect('/dashboard');
});


router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

module.exports = router;
