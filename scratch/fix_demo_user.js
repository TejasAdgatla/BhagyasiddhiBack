const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: 'c:/Users/DELL/OneDrive/Documents/BHAGYASIDDHI_LMS/backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  const demoId = '00000000-0000-0000-0000-000000000001';
  console.log('Checking for demo user:', demoId);
  
  const { data, error } = await supabase
    .from('users')
    .select('id')
    .eq('id', demoId)
    .single();

  if (error && error.code === 'PGRST116') {
    console.log('User not found, creating...');
    const { error: insError } = await supabase.from('users').insert({
      id: demoId,
      email: 'guest@bhagyasiddhi.com',
      phone: '9999999999',
      full_name: 'Bhagyasiddhi Guest'
    });
    
    if (insError) {
      console.error('Insert error:', insError);
    } else {
      console.log('Demo user created successfully');
    }
  } else if (error) {
    console.error('Select error:', error);
  } else {
    console.log('Demo user already exists:', data.id);
  }
}

run();
