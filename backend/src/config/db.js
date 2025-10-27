const { Pool } = require('pg');
require('dotenv').config();

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'book_management',
  user: process.env.DB_USER || 'yugabyte',
  password: process.env.DB_PASSWORD || 'yugabyte',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
};

// Create a new pool instance
const pool = new Pool(dbConfig);

// Handle pool errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Test database connection
const testConnection = async () => {
  try {
    // First connect to default database to create our target database
    const tempConfig = {
      ...dbConfig,
      database: 'yugabyte' // Connect to default database first
    };
    
    const tempPool = new Pool(tempConfig);
    const tempClient = await tempPool.connect();
    
    // Create database if it doesn't exist
    await tempClient.query('CREATE DATABASE book_management;').catch((err) => {
      if (err.code !== '42P04') { // 42P04 = database already exists
        console.log('Database creation note:', err.message);
      }
    });
    
    tempClient.release();
    await tempPool.end();
    
    // Now connect to our target database
    const client = await pool.connect();
    console.log('✅ Successfully connected to Yugabyte database');
    client.release();
    return true;
  } catch (err) {
    console.error('❌ Failed to connect to database:', err.message);
    return false;
  }
};

// Initialize database schema
const initSchema = async () => {
  try {
    const client = await pool.connect();
    
    // Create books table
    await client.query(`
      CREATE TABLE IF NOT EXISTS books (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author VARCHAR(255) NOT NULL,
        genre VARCHAR(100),
        publication_year INTEGER,
        isbn VARCHAR(20) UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create users table for authentication
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create updated_at trigger
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);
    
    await client.query(`
      DROP TRIGGER IF EXISTS update_books_updated_at ON books;
      CREATE TRIGGER update_books_updated_at
        BEFORE UPDATE ON books
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
    
    console.log('✅ Database schema initialized successfully');
    client.release();
  } catch (err) {
    console.error('❌ Failed to initialize database schema:', err.message);
    throw err;
  }
};

module.exports = {
  pool,
  testConnection,
  initSchema
};
