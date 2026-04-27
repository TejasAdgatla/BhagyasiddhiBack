const { Client } = require('pg');
require('dotenv').config({ path: '.env', override: true });

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  await client.connect();
  try {
    console.log('Synchronizing products table schema...');
    
    // Add missing columns if they don't exist
    await client.query(`
      ALTER TABLE products 
      ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'physical_product',
      ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Standard',
      ADD COLUMN IF NOT EXISTS image_url TEXT;
    `);

    console.log('Schema synchronized successfully.');
  } catch (err) {
    console.error('Migration Error:', err);
  } finally {
    await client.end();
  }
}

run();
