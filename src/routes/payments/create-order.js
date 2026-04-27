const supabase = require('../../config/db');
const { v4: uuidv4 } = require('uuid');

module.exports = async function (fastify, opts) {
  fastify.post('/create-order', async (request, reply) => {
    const { item_id, item_type, user_id: body_user_id } = request.body;
    
    let user_id = body_user_id;

    if (request.headers.authorization) {
      try {
        await request.jwtVerify();
        if (request.user && request.user.id) {
          user_id = request.user.id;
        }
      } catch (err) {
        fastify.log.warn('Invalid token provided, falling back to guest checkout');
      }
    }

    if (!user_id) {
      return reply.status(400).send({ error: 'User identification required' });
    }

    try {
      // 1. Fetch Item Details
      const table = item_type === 'course' ? 'courses' : 'products';
      const { data: item, error: itemError } = await supabase
        .from(table)
        .select('*')
        .eq('id', item_id)
        .single();

      if (itemError || !item) {
        return reply.status(404).send({ error: 'Item not found' });
      }

      // 2. Fetch User Details
      let { data: user, error: userError } = await supabase
        .from('users')
        .select('email, phone')
        .eq('id', user_id)
        .single();

      if (userError || !user) {
        if (user_id === '00000000-0000-0000-0000-000000000001') {
          user = { email: 'guest@bhagyasiddhi.com', phone: '9999999999' };
        } else {
          return reply.status(404).send({ error: 'User not found' });
        }
      }

      // 3. Generate internal Order ID
      const internalOrderId = `BHS_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      // 4. Save to Database
      const { error: dbError } = await supabase
        .from('orders')
        .insert({
          user_id,
          item_id,
          item_type,
          status: 'pending',
          cashfree_order_id: internalOrderId, // Reusing field for internal ID
          amount: item.price
        });

      if (dbError) throw dbError;

      return {
        order_id: internalOrderId,
        amount: item.price,
        item_title: item.title,
        status: 'pending'
      };

    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ 
        error: 'Order creation failed', 
        details: err.message
      });
    }
  });

  // New endpoint for manual UPI verifications
  fastify.post('/request-upi-verification', async (request, reply) => {
    const { item_id, item_type, user_id } = request.body;
    
    if (!item_id || !item_type || !user_id) {
       return reply.status(400).send({ error: 'Missing required fields' });
    }

    try {
      const table = item_type === 'course' ? 'courses' : 'products';
      const { data: item, error: iErr } = await supabase.from(table).select('price, title').eq('id', item_id).single();
      
      if (iErr || !item) {
        return reply.status(404).send({ error: 'Item for verification not found' });
      }

      const internalOrderId = `MANUAL_${Date.now()}`;

      const { error: dbErr } = await supabase.from('orders').insert({
        user_id,
        item_id,
        item_type,
        amount: item.price,
        status: 'pending',
        cashfree_order_id: internalOrderId
      });

      if (dbErr) {
        console.error('FULL SUPABASE ERROR:', JSON.stringify(dbErr, null, 2));
        throw dbErr;
      }
      return { success: true };
    } catch (err) {
      console.error('FULL INTERNAL ERROR:', err);
      return reply.status(500).send({ error: 'Verification request failed internal audit', details: err.message, supabaseError: err });
    }
  });
};

