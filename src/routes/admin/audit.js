const supabase = require('../../config/db');

module.exports = async function (fastify, opts) {
  // GET recent audit logs
  fastify.get('/', async (request, reply) => {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    
    if (error) throw error;
    return data;
  });

  // Log an event (Helper for other routes to use)
  // In a real system you'd use an internal event emitter or similar
};
