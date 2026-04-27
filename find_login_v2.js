const axios = require('axios');

async function findLoginForm() {
  try {
    const res = await axios.get('https://dashboard.blomp.com/');
    const formAction = res.data.match(/<form[^>]+action="([^"]+)"/);
    console.log('[Finder] Form Action:', formAction ? formAction[1] : 'Not Found');
    
    // Look for CSRF token
    const csrf = res.data.match(/name="_token" value="([^"]+)"/);
    console.log('[Finder] Login CSRF:', csrf ? csrf[1] : 'Not Found');
    
    console.log('[Finder] HTML Snippet:', res.data.substring(0, 1000));
  } catch (err) {
    console.error('[Finder] Error:', err.message);
  }
}

findLoginForm();
