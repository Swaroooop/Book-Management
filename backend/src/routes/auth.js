const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const { createUser, findByEmail, verifyPassword } = require('../models/user');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Register
router.post(
  '/register',
  body('username').isLength({ min: 3 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: { message: 'Validation failed', details: errors.array() } });
    }

    const { username, email, password } = req.body;
    try {
      const existing = await findByEmail(email);
      if (existing) {
        return res.status(409).json({ error: { message: 'Email already registered' } });
      }
      const user = await createUser({ username, email, password });
      const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
      return res.json({ success: true, user, token });
    } catch (err) {
      console.error('Register error', err);
      return res.status(500).json({ error: { message: 'Internal server error' } });
    }
  }
);

// Login
router.post('/login', body('email').isEmail().normalizeEmail(), body('password').isLength({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
  return res.status(400).json({ error: { message: 'Validation failed', details: errors.array() } });
  }

  const { email, password } = req.body;
  try {
    const userRow = await findByEmail(email);
    if (!userRow) return res.status(401).json({ error: { message: 'Invalid credentials' } });
    const ok = await verifyPassword(userRow, password);
    if (!ok) return res.status(401).json({ error: { message: 'Invalid credentials' } });
    const user = {
      id: userRow.id,
      username: userRow.username,
      email: userRow.email,
      created_at: userRow.created_at,
      updated_at: userRow.updated_at
    };
    const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return res.json({ success: true, user, token });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ error: { message: 'Internal server error' } });
  }
});

module.exports = router;
