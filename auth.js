const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret123';

// POST /auth/register { username, password }
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({ error: 'missing' });
  const existing = await User.findOne({ username });
  if(existing) return res.status(400).json({ error: 'exists' });
  const hash = bcrypt.hashSync(password, 8);
  const u = await User.create({ username, passwordHash: hash });
  const token = jwt.sign({ userId: u._id, username: u.username }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, user: { userId: u._id, username: u.username }});
});

// POST /auth/login { username, password }
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const u = await User.findOne({ username });
  if(!u) return res.status(400).json({ error: 'invalid' });
  const ok = u.verifyPassword(password);
  if(!ok) return res.status(400).json({ error: 'invalid' });
  const token = jwt.sign({ userId: u._id, username: u.username }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, user: { userId: u._id, username: u.username }});
});

module.exports = router;
