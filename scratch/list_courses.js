const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: 'c:/Users/DELL/OneDrive/Documents/BHAGYASIDDHI_LMS/backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  const { data, error } = await supabase.from('courses').select('id, title, is_published');
  if (error) {
    console.error('Error fetching courses:', error);
  } else {
    console.log('Courses in DB:', data);
    
    if (data.length > 0 && !data.some(c => c.is_published)) {
       console.log('NOTICE: Found courses but NONE are published. Publishing the first one for testing...');
       await supabase.from('courses').update({ is_published: true }).eq('id', data[0].id);
       console.log('Published:', data[0].title);
    }
  }
}

run();
