const { google } = require('googleapis');

/**
 * High-Capacity Personal GDrive Service (OAuth2 / Identity Mode)
 */
async function uploadToGDrive(fileStream, fileName, mimetype, credentials) {
  const { client_id, client_secret, refresh_token, folder_id } = credentials;

  const oauth2Client = new google.auth.OAuth2(client_id, client_secret);
  oauth2Client.setCredentials({ refresh_token });

  const drive = google.drive({ version: 'v3', auth: oauth2Client });

  console.log(`[GDrive] Initializing ingestion to personal folder: ${folder_id}`);

  const { data } = await drive.files.create({
    requestBody: {
      name: `${Date.now()}_${fileName}`,
      parents: [folder_id],
      mimeType: mimetype
    },
    media: {
      mimeType: mimetype,
      body: fileStream
    },
    supportsAllDrives: true, // Universal scope
    fields: 'id, webViewLink, webContentLink'
  });

  // Ensure file is accessible (Identity mode files inherit folder permissions usually)
  try {
    await drive.permissions.create({
      fileId: data.id,
      requestBody: {
        role: 'reader',
        type: 'anyone'
      }
    });
  } catch (e) {
    console.warn('[GDrive] Optional mission: Public permissions failed, but file exists.');
  }

  console.log(`[GDrive] Ingestion Successful: ${data.id}`);

  return {
    id: data.id,
    url: data.webContentLink || data.webViewLink,
    provider: 'gdrive'
  };
}

async function getDriveStream(fileId, credentials) {
  const { client_id, client_secret, refresh_token } = credentials;
  const oauth2Client = new google.auth.OAuth2(client_id, client_secret);
  oauth2Client.setCredentials({ refresh_token });
  const drive = google.drive({ version: 'v3', auth: oauth2Client });

  const response = await drive.files.get(
    { fileId, alt: 'media' },
    { responseType: 'stream' }
  );
  
  return response.data;
}

module.exports = { uploadToGDrive, getDriveStream };
