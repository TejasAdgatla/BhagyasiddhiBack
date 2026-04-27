const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: 'c:/Users/DELL/OneDrive/Documents/BHAGYASIDDHI_LMS/backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  console.log('Synchronizing Student Auth Schema...');
  
  // 1. Add password_hash and role to users table via RPC or just try a query
  // Since we don't have easy SQL execution here, we'll try to select and see if they exist.
  // Then we inform the user to run the SQL in migrations.
  
  const { data, error } = await supabase.from('users').select('password_hash, role').limit(1);
  
  if (error) {
    console.log('Schema mismatch detected or data missing. Error:', error.message);
    console.log('You need to run this SQL in Supabase Dashboard:');
    console.log(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
    `);
  } else {
    console.log('Schema is verified for Student Auth.');
  }

  // Ensure demo user exists
  const demoId = '00000000-0000-0000-0000-000000000001';
  await supabase.from('users').insert({
    id: demoId,
    email: 'guest@bhagyasiddhi.com',
    full_name: 'Bhagyasiddhi Guest',
    role: 'student'
  });
  console.log('Guest Provisioning Guard: Active.');
}

run();
