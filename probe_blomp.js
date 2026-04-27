const axios = require('axios');
const credentials = { email: 'tejasadgatla1000@gmail.com', password: 'Tejas@123' };

async function probeBlomp() {
  const { email, password } = credentials;
  console.log('[Probe] Starting Blomp Sanctuary Discovery...');

  const sessionHeaders = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  };

  try {
    const authRes = await axios.post('https://dashboard.blomp.com/authorize', 
      new URLSearchParams({ email, password }).toString(),
      { headers: { ...sessionHeaders, 'Content-Type': 'application/x-www-form-urlencoded' }, maxRedirects: 0, validateStatus: s => s < 400 }
    );

    const cookies = authRes.headers['set-cookie'];
    if (!cookies) throw new Error("Auth failed - No cookies.");
    const cookieStr = cookies.map(c => c.split(';')[0]).join('; ');

    const dashboardRes = await axios.get('https://dashboard.blomp.com/dashboard/storage', {
      headers: { ...sessionHeaders, 'Cookie': cookieStr }
    });

    console.log('[Probe] Dashboard access successful.');
    console.log('[Probe] HTML Body Snippet:', dashboardRes.data.substring(0, 1000));
    
    // Search for upload patterns
    const uploadPatterns = dashboardRes.data.match(/url:\s*["']([^"']+)["']/g) || [];
    console.log('[Probe] Potential Upload Endpoints found:', uploadPatterns);

  } catch (err) {
    console.error('[Probe] Failure:', err.message);
    if (err.response) console.log('[Probe] Status:', err.response.status);
  }
}

probeBlomp();
