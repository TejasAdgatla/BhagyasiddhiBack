const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: 'c:/Users/DELL/OneDrive/Documents/BHAGYASIDDHI_LMS/backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  console.log('Using URL:', process.env.SUPABASE_URL);
  
  // Test simple select
  const { data, error } = await supabase.from('users').select('*').limit(1);
  
  if (error) {
    console.error('Error details:', JSON.stringify(error, null, 2));
  } else {
    console.log('Success! Columns in users table:', data.length > 0 ? Object.keys(data[0]) : 'Empty table');
  }
  
  // Try intentional insert of guest to see exact error
  const demoId = '00000000-0000-0000-0000-000000000001';
  const { error: insError } = await supabase.from('users').insert({
    id: demoId,
    email: 'guest@bhagyasiddhi.com',
    phone: '9999999999',
    full_name: 'Bhagyasiddhi Guest'
  });
  
  if (insError) {
    console.error('Insert error details:', JSON.stringify(insError, null, 2));
  } else {
    console.log('Insert success or user already exists without error');
  }
}

run();
