const supabase = require('../../config/db');

module.exports = async function (fastify, opts) {
  // GET all orders
  fastify.get('/', async (request, reply) => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  });

  // Export CSV logic (simulated for now, returns data in CSV format)
  fastify.get('/export', async (request, reply) => {
    const { data, error } = await supabase
      .from('orders')
      .select('id, user_id, item_id, item_type, amount, status, created_at');
    
    if (error) throw error;

    const headers = ['Order ID', 'User ID', 'Item ID', 'Item Type', 'Amount', 'Status', 'Date'];
    const csvRows = [headers.join(',')];

    data.forEach(order => {
      csvRows.push([
        order.id,
        order.user_id,
        order.item_id,
        order.item_type,
        order.amount,
        order.status,
        new Date(order.created_at).toISOString()
      ].join(','));
    });

    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', 'attachment; filename=orders_export.csv');
    return csvRows.join('\n');
  });

  // 3. Get pending UPI verifications
  fastify.get('/pending-verifications', async (request, reply) => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, users(full_name, phone)')
      .eq('status', 'pending')
      .like('cashfree_order_id', 'MANUAL_%');
    
    if (error) throw error;
    return data;
  });

  // 4. Accept or Decline UPI verification
  fastify.post('/process-verification', async (request, reply) => {
    const { order_id, action } = request.body; // action: 'accept' or 'decline'

    try {
      const { data: order } = await supabase.from('orders').select('*').eq('id', order_id).single();
      if (!order) return reply.status(404).send({ error: 'Order not found' });

      if (action === 'accept') {
        const { error: updErr } = await supabase.from('orders').update({ status: 'paid' }).eq('id', order_id);
        if (updErr) throw updErr;
      } else {
        // Decline: Attempt to delete, fallback to 'FAILED' if linked
        const { error: delErr } = await supabase.from('orders').delete().eq('id', order_id);
        if (delErr) {
           console.warn("Soft-decline: Deletion blocked, marking as FAILED instead.", delErr.message);
           await supabase.from('orders').update({ status: 'FAILED' }).eq('id', order_id);
        }
      }

      return { success: true };
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Process failed' });
    }
  });
};
