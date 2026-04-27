const { Cashfree } = require('cashfree-pg');
const supabase = require('../../config/db');
const { Queue } = require('bullmq');
const redis = require('../../config/redis');

// Initialize Queue only when Redis is available
const notificationQueue = redis ? new Queue('notifications', { connection: redis }) : null;

module.exports = async function (fastify, opts) {
  fastify.post('/webhook', async (request, reply) => {
    try {
      // 1. Verify Signature
      const signature = request.headers['x-webhook-signature'];
      const rawBody = JSON.stringify(request.body);
      const timestamp = request.headers['x-webhook-timestamp'];

      // Verification using Cashfree SDK
      Cashfree.PGVerifyWebhookSignature(signature, rawBody, timestamp);

      const { data } = request.body;
      const orderId = data.order.order_id;
      const paymentStatus = data.payment.payment_status;

      // 2. Handle Payment Success
      if (paymentStatus === 'SUCCESS') {
        // Fetch original order
        const { data: order, error: fetchErr } = await supabase
          .from('orders')
          .select('*')
          .eq('cashfree_order_id', orderId)
          .single();

        if (fetchErr || !order) return reply.code(404).send();

        // Update Order Status
        await supabase
          .from('orders')
          .update({ status: 'paid' })
          .eq('cashfree_order_id', orderId);

        // Logic based on Item Type
        if (order.item_type === 'product') {
          // Add to BullMQ for email notification (only if Redis is configured)
          if (notificationQueue) {
            await notificationQueue.add('send-email', {
              user_id: order.user_id,
              order_id: order.id,
              type: 'product'
            });
          } else {
            console.warn('Notification skipped: Redis/BullMQ not configured.');
          }
        } 
        else if (order.item_type === 'course') {
          // Grant Course Access
          await supabase
            .from('course_access')
            .upsert({ user_id: order.user_id, course_id: order.item_id });

          // Fetch WA Settings for construction
          const { data: settings } = await supabase
            .from('settings')
            .select('*');
          
          const waNumber = settings.find(s => s.key === 'whatsapp_number')?.value;
          const waTemplate = settings.find(s => s.key === 'whatsapp_message_template')?.value;
          
          // Construct URL (note: webhooks are async, we return 200 to Cashfree, 
          // but we prepare this data for the frontend to fetch)
          console.log(`Course paid. WA Redirect prepared for user ${order.user_id}`);
        }

        return reply.code(200).send({ status: 'PROCESSED' });
      } else {
        // Handle Failure/Pending
        await supabase
          .from('orders')
          .update({ status: 'failed' })
          .eq('cashfree_order_id', orderId);
        
        return reply.code(200).send({ status: 'FAILED_RECOGNIZED' });
      }

    } catch (err) {
      fastify.log.error('Webhook Verification Failed:', err.message);
      return reply.code(400).send({ error: 'Invalid Webhook' });
    }
  });
};
