const { Pool } = require('pg');
require('dotenv').config();

// Database setup script
const setupDatabase = async () => {
  console.log('🔧 Setting up database...');
  
  try {
    // Connect to default database first
    const tempConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5433,
      database: 'yugabyte', // Connect to default database
      user: process.env.DB_USER || 'yugabyte',
      password: process.env.DB_PASSWORD || 'yugabyte',
    };
    
    const tempPool = new Pool(tempConfig);
    const client = await tempPool.connect();
    
    console.log('✅ Connected to Yugabyte default database');
    
    // Create our target database
    try {
      await client.query('CREATE DATABASE book_management;');
      console.log('✅ Created book_management database');
    } catch (err) {
      if (err.code === '42P04') {
        console.log('ℹ️  Database book_management already exists');
      } else {
        throw err;
      }
    }
    
    client.release();
    await tempPool.end();
    
    console.log('🎉 Database setup complete!');
    console.log('You can now run: npm run dev');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Make sure Docker is running');
    console.log('2. Make sure Yugabyte is running: docker-compose up -d');
    console.log('3. Wait a few minutes for Yugabyte to fully start');
    console.log('4. Check Yugabyte UI at http://localhost:7000');
    process.exit(1);
  }
};

setupDatabase();

