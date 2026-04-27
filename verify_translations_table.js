const supabase = require('./src/config/db');

async function verifyTables() {
  console.log("--- DIVINE TABLE VERIFICATION ---");
  
  const { data: items, error: itemsErr } = await supabase.from('content_items').select('count', { count: 'exact', head: true });
  if (itemsErr) {
    console.error("❌ content_items table missing or inaccessible:", itemsErr.message);
  } else {
    console.log("✅ content_items table is present.");
  }

  const { data: trans, error: transErr } = await supabase.from('content_translations').select('count', { count: 'exact', head: true });
  if (transErr) {
    console.error("❌ content_translations table missing or inaccessible:", transErr.message);
    if (transErr.message.includes("does not exist")) {
        console.log("⚠️ ACTION REQUIRED: You must create the content_translations table in Supabase.");
    }
  } else {
    console.log("✅ content_translations table is present.");
  }
}

verifyTables();
