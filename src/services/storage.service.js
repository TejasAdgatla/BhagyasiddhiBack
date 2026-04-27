const supabase = require('../config/db');
const { uploadToGDrive } = require('./gdrive.service');

async function uploadFile(fileStream, fileType, fileName) {
  console.log(`[Storage] Initializing GDrive sanctuary ingestion for: ${fileName}`);
  
  const { data: accounts, error: acctErr } = await supabase
    .from('storage_accounts')
    .select('*')
    .eq('provider', 'gdrive')
    .single();

  if (acctErr || !accounts) {
    throw new Error("Google Drive Sanctuary not linked. Please provide your OAuth credentials.");
  }

  try {
    const credentials = JSON.parse(accounts.credentials_json_encrypted);
    const result = await uploadToGDrive(fileStream, fileName, fileType, credentials);
    
    // Optimize URL for direct streaming/viewing
    // For images/content, we use uc?id=...&export=media
    // For videos, we use the preview link which allows streaming of any size
    let optimizedUrl = result.url;
    if (result.id) {
       // Direct media stream for full player control
       optimizedUrl = `https://drive.google.com/uc?id=${result.id}&export=media`;
    }

    return {
      url: optimizedUrl,
      gdrive_id: result.id,
      provider: 'gdrive',
      content_type: fileType,
      size: 0
    };
  } catch (err) {
    console.error('[Storage] GDrive ingestion failed:', err.message);
    throw new Error(`GDrive Sanctuary Failure: ${err.message}`);
  }
}

module.exports = { uploadFile };
