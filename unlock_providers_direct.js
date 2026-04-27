require('dotenv').config({ override: true });
const { Client } = require('pg');

async function unlockProviders() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  try {
    await client.connect();
    console.log('Connected to Sanctuary Database...');
    
    console.log('Dropping old constraint...');
    await client.query('ALTER TABLE storage_accounts DROP CONSTRAINT IF EXISTS storage_accounts_provider_check');
    
    console.log('Adding universal constraint (Cloudinary, GDrive, Blomp, Supabase)...');
    await client.query("ALTER TABLE storage_accounts ADD CONSTRAINT storage_accounts_provider_check CHECK (provider IN ('cloudinary', 'gdrive', 'blomp', 'supabase'))");
    
    console.log('Governance Matrix successfully updated!');
  } catch (err) {
    console.error('FAILED to update governance:', err.message);
  } finally {
    await client.end();
  }
}

unlockProviders();
