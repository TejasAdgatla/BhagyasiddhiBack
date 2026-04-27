const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env', override: true });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function migrate() {
  console.log('Creating audit_logs table...');
  
  const { error } = await supabase.rpc('execute_sql', {
    sql_query: `
      CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        event_type TEXT NOT NULL,
        entity_type TEXT,
        entity_id TEXT,
        actor_id TEXT,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Index for performance
      CREATE INDEX IF NOT EXISTS idx_audit_logs_event_type ON audit_logs(event_type);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
    `
  });

  if (error) {
    // If execute_sql RPC doesn't exist, we might need a different approach 
    // but usually in these setups it's there or we provide a direct script.
    console.error('Error creating table:', error);
    
    // Fallback: try to just insert a dummy row to see if table exists
    const { error: testErr } = await supabase.from('audit_logs').select('id').limit(1);
    if (testErr) {
       console.log('Table doesn\'t exist and RPC failed. Please create audit_logs table manually in Supabase SQL editor:');
       console.log(`
          CREATE TABLE audit_logs (
            id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            event_type TEXT NOT NULL,
            entity_type TEXT,
            entity_id TEXT,
            actor_id TEXT,
            metadata JSONB DEFAULT '{}'
,            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
       `);
    } else {
       console.log('Table already exists.');
    }
  } else {
    console.log('Audit logs table created successfully.');
  }
}

migrate();
