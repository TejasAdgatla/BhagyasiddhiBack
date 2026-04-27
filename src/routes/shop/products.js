const supabase = require('../../config/db');

module.exports = async function (fastify, opts) {
  // GET all products (public endpoint)
  fastify.get('/', async (request, reply) => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  });

  // GET single product (public endpoint)
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) return reply.code(404).send({ error: 'Not found' });
    return data;
  });
};
