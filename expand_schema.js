const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function expandSchema() {
  await client.connect();
  try {
    console.log('Expanding allowed provider list for content_items...');
    
    // Drop existing constraint
    await client.query('ALTER TABLE public.content_items DROP CONSTRAINT IF EXISTS content_items_provider_check;');
    
    // Add expanded constraint including 'internal'
    await client.query(`
      ALTER TABLE public.content_items 
      ADD CONSTRAINT content_items_provider_check 
      CHECK (provider = ANY (ARRAY['cloudinary'::text, 'gdrive'::text, 'internal'::text, 'youtube'::text]));
    `);
    
    console.log('✅ Expansion Success! "internal" and "youtube" are now accepted identities.');
  } catch (err) {
    console.error('❌ Expansion Failure:', err.message);
  } finally {
    await client.end();
  }
}

expandSchema();
