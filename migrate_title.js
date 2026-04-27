const { Client } = require('pg');
require('dotenv').config();
const client = new Client({ connectionString: process.env.DATABASE_URL });

async function migrateTitle() {
  await client.connect();
  try {
    console.log('Adding title column to content_items...');
    try {
        await client.query(`ALTER TABLE public.content_items ADD COLUMN title TEXT;`);
    } catch(e) { 
        if(e.code !== '42701') throw e; 
    }
    console.log('Migration successful.');
  } catch (e) {
    console.error('Migration failed:', e);
  } finally {
    await client.end();
  }
}
migrateTitle();
