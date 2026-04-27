const supabase = require('./src/config/db');

async function check() {
  const { provider, credentials } = { provider: 'test', credentials: { foo: 'bar' } };
  const { data, error } = await supabase
    .from('storage_accounts')
    .upsert({ 
      provider, 
      credentials_json_encrypted: JSON.stringify(credentials) 
    }, { onConflict: 'provider' });

  if (error) {
    console.error('Upsert failed with error:', error);
  } else {
    console.log('Upsert worked!');
  }
}
check();
