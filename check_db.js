const supabase = require('./src/config/db');
async function check() {
  const { data, error } = await supabase.from('users').select('id, full_name').limit(5);
  console.log('Users:', data);
  if (error) console.error('Error:', error);
}
check();
