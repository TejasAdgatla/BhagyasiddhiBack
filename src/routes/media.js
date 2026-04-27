const supabase = require('../config/db');
const { getDriveStream } = require('../services/gdrive.service');

module.exports = async function (fastify, opts) {
  fastify.get('/stream/:fileId', async (request, reply) => {
    const { fileId } = request.params;
    
    try {
      // 1. Get GDrive Credentials from DB
      const { data: accounts, error: acctErr } = await supabase
        .from('storage_accounts')
        .select('*')
        .eq('provider', 'gdrive')
        .single();

      if (acctErr || !accounts) {
        return reply.status(404).send({ error: "Sanctuary Storage not linked" });
      }

      const credentials = JSON.parse(accounts.credentials_json_encrypted);
      
      // 2. Fetch the stream from Google as "Identity"
      const stream = await getDriveStream(fileId, credentials);

      // 3. Pipe it to the client (Student)
      // Note: For deep scrubbing, we'd need to handle Range headers, 
      // but Fastify/Node pipes handle basic streaming very well.
      reply.type('video/mp4'); // Standard video fallback
      return reply.send(stream);

    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ 
        error: "Sovereign Streaming Failure", 
        message: err.message 
      });
    }
  });
};
