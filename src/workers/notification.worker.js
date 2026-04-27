const { Worker } = require('bullmq');
const { Resend } = require('resend');
const redis = require('../config/redis');
const supabase = require('../config/db');

// Lazy init — only fails when an email is actually sent, not at boot
let resend = null;
function getResend() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not configured. Set it in your .env file.');
  }
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}

// Skip worker entirely if Redis is not configured (dev mode without Redis)
if (!redis) {
  console.warn('Worker: Redis not configured — notification worker is DISABLED. Set REDIS_URL to enable it.');
  module.exports = null;
} else {
  const worker = new Worker('notifications', async (job) => {
    const { user_id, order_id, type } = job.data;

    try {
      // 1. Fetch User and Order Data
      const { data: user } = await supabase.from('users').select('email').eq('id', user_id).single();
      const { data: order } = await supabase.from('orders').select('*').eq('id', order_id).single();

      if (!user || !user.email) return;

      // 2. Send Email based on type
      if (type === 'product') {
        await getResend().emails.send({
          from: 'Bhagyasiddhi Shop <no-reply@bhagyasiddhi.com>',
          to: user.email,
          subject: 'Order Confirmed - Bhagyasiddhi Numerology',
          html: `
            <h1>Thank you for your purchase!</h1>
            <p>Your order for product #${order_id} has been confirmed.</p>
            <p>Amount Paid: ₹${order.amount}</p>
            <p>We will process your order shortly.</p>
          `
        });
        console.log(`Notification email sent to ${user.email} for order ${order_id}`);
      }

    } catch (error) {
      console.error(`Worker Error (Job ${job.id}):`, error.message);
      throw error; // Re-queue job
    }
  }, { connection: redis });

  worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed successfully`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed with error: ${err.message}`);
  });

  module.exports = worker;
}
