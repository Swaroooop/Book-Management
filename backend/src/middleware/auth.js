const jwt = require('jsonwebtoken');
require('dotenv').config();
const { findById } = require('../models/user');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: { message: 'No token provided' } });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await findById(payload.sub);
    if (!user) return res.status(401).json({ error: { message: 'Invalid token user' } });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: { message: 'Invalid or expired token' } });
  }
}

module.exports = {
  authenticateToken
};
