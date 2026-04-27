const supabase = require('./src/config/db');
async function testInsert() {
  const { data, error } = await supabase.from('orders').insert({
    user_id: '00000000-0000-0000-0000-000000000001',
    item_id: '86811776-80f4-41d3-a0e4-ca13b865c192', // Assuming this exists or I'll use real one
    item_type: 'course',
    amount: 1999,
    status: 'manual_verification',
    cashfree_order_id: 'TEST_' + Date.now()
  });
  if (error) {
    console.error('INSERT FAILED:', error);
  } else {
    console.log('INSERT SUCCESS:', data);
  }
}
testInsert();
