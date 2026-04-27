const supabase = require('../../config/db');
const { logEvent } = require('../../services/audit.service');

module.exports = async function (fastify, opts) {
  // CREATE product
  fastify.post('/', async (request, reply) => {
    const { title, description, price, type, category, image_url } = request.body;
    
    const { data, error } = await supabase
      .from('products')
      .insert({ title, description, price, type, category, image_url })
      .select()
      .single();
    
    if (error) throw error;

    await logEvent('PRODUCT_CREATED', 'product', data.id, 'admin', { title, price });

    return data;
  });

  // UPDATE product
  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params;
    const updates = request.body;
    
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;

    await logEvent('PRODUCT_UPDATED', 'product', id, 'admin', { updates });

    return data;
  });

  // DELETE product
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params;
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);
    
    if (error) throw error;

    await logEvent('PRODUCT_DELETED', 'product', id, 'admin', {});

    return { success: true };
  });
};
