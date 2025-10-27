const { Pool } = require('pg');
require('dotenv').config();

// Database reset script
const resetDatabase = async () => {
  console.log('🔄 Resetting database...');
  
  try {
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5433,
      database: process.env.DB_NAME || 'book_management',
      user: process.env.DB_USER || 'yugabyte',
      password: process.env.DB_PASSWORD || 'yugabyte',
    };
    
    const pool = new Pool(dbConfig);
    const client = await pool.connect();
    
    console.log('✅ Connected to database');
    
    // Drop and recreate the books table
    await client.query('DROP TABLE IF EXISTS books CASCADE;');
    console.log('✅ Dropped existing books table');
    
    // Create books table with updated schema
    await client.query(`
      CREATE TABLE books (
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
    console.log('✅ Created books table with updated schema');
    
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
    console.log('✅ Created updated_at trigger');
    
    client.release();
    await pool.end();
    
    console.log('🎉 Database reset complete!');
    console.log('You can now run: npm run seed');
    
  } catch (error) {
    console.error('❌ Database reset failed:', error.message);
    process.exit(1);
  }
};

resetDatabase();

