const axios = require('axios');

async function findLoginForm() {
  try {
    const res = await axios.get('https://dashboard.blomp.com/login');
    const formAction = res.data.match(/<form[^>]+action="([^"]+)"/);
    console.log('[Finder] Form Action:', formAction ? formAction[1] : 'Not Found');
    
    // Also look for any new CSRF tokens in login page
    const csrf = res.data.match(/name="_token" value="([^"]+)"/);
    console.log('[Finder] Login CSRF:', csrf ? csrf[1] : 'Not Found');
  } catch (err) {
    console.error('[Finder] Error:', err.message);
  }
}

findLoginForm();
