const supabase = require('./src/config/db');

async function check() {
  const { data, error } = await supabase.from('storage_accounts').select('*').limit(1);
  if (error) {
    console.error('Table check failed:', error);
  } else {
    console.log('Table exists, data:', data);
  }
}
check();
