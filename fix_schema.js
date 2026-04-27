const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function fix() {
  await client.connect();
  try {
    console.log('Adding unique constraint to storage_accounts.provider...');
    await client.query('ALTER TABLE public.storage_accounts ADD CONSTRAINT storage_accounts_provider_unique UNIQUE (provider);');
    console.log('Success!');
  } catch (err) {
    if (err.code === '42710') {
      console.log('Constraint already exists.');
    } else {
      console.error('Error:', err.message);
    }
  } finally {
    await client.end();
  }
}
fix();
