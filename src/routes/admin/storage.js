const { uploadFile } = require('../../services/storage.service');
const supabase = require('../../config/db');

module.exports = async function (fastify, opts) {
  // We should ideally have admin auth here too
  fastify.post('/upload', async (request, reply) => {
    const data = await request.file();
    if (!data) {
      return reply.status(400).send({ error: 'No file uploaded' });
    }

    try {
      const { filename, mimetype } = data;
      const result = await uploadFile(data.file, mimetype, filename);

      // Save to content_items table
      // Note: items are usually child of a course, but we'll return the URL for now 
      // so the admin can link it to a course in a separate step.
      
      return { 
        message: 'File uploaded successfully', 
        ...result 
      };

    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: err.message });
    }
  });

  // API to save credentials from Admin Panel
  fastify.post('/credentials', async (request, reply) => {
    const { provider, credentials } = request.body;
    
    try {
      const { error } = await supabase
        .from('storage_accounts')
        .upsert({ 
          provider, 
          credentials_json_encrypted: typeof credentials === 'string' ? credentials : JSON.stringify(credentials) 
        }, { onConflict: 'provider' });

      if (error) throw error;
      return { success: true };
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ 
        error: "Shield Synchronization Failure", 
        message: err.message,
        code: err.code
      });
    }
  });

  // Fetch linked accounts
  fastify.get('/accounts', async (request, reply) => {
    const { data, error } = await supabase
      .from('storage_accounts')
      .select('provider, created_at');
    
    if (error) throw error;
    return data;
  });
};
