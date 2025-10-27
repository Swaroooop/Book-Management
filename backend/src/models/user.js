const { pool } = require('../config/db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

async function createUser({ username, email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW()) RETURNING id, username, email, created_at, updated_at`,
      [username, normalizedEmail, hashed]
    );
    return result.rows[0];
  } catch (err) {
    throw new Error(`Failed to create user: ${err.message}`);
  }
}

async function findByEmail(email) {
  try {
    const normalizedEmail = String(email).trim().toLowerCase();
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [normalizedEmail]);
    return result.rows[0];
  } catch (err) {
    throw new Error(`Failed to fetch user by email: ${err.message}`);
  }
}

async function findById(id) {
  try {
    const result = await pool.query('SELECT id, username, email, created_at, updated_at FROM users WHERE id=$1', [id]);
    return result.rows[0];
  } catch (err) {
    throw new Error(`Failed to fetch user by id: ${err.message}`);
  }
}

async function verifyPassword(userRow, plainPassword) {
  if (!userRow) return false;
  try {
    return await bcrypt.compare(plainPassword, userRow.password_hash);
  } catch (err) {
    return false;
  }
}

module.exports = {
  createUser,
  findByEmail,
  findById,
  verifyPassword
};
