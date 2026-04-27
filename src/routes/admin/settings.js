const supabase = require('../../config/db');

module.exports = async function (fastify, opts) {
  // GET all settings
  fastify.get('/', async (request, reply) => {
    const { data, error } = await supabase
      .from('settings')
      .select('*');
    
    if (error) throw error;
    
    // Transform to key-value object
    const settingsObj = data.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});

    return settingsObj;
  });

  // PATCH settings
  fastify.patch('/', async (request, reply) => {
    const updates = request.body; // Expecting { key1: val1, key2: val2 }

    const rows = Object.entries(updates).map(([key, value]) => ({
      key,
      value
    }));

    const { error } = await supabase
      .from('settings')
      .upsert(rows, { onConflict: 'key' });

    if (error) throw error;
    return { success: true };
  });
};
