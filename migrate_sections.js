const { Client } = require('pg');
require('dotenv').config();
const client = new Client({ connectionString: process.env.DATABASE_URL });

async function migrate() {
  await client.connect();
  try {
    console.log('Starting migration...');
    // 1. Create course_sections table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.course_sections (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        price DECIMAL(10, 2) DEFAULT 0.00,
        position INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('course_sections table ready.');
    
    // 2. Add pricing_type to courses
    try {
        await client.query(`ALTER TABLE public.courses ADD COLUMN pricing_type TEXT DEFAULT 'unified' CHECK (pricing_type IN ('unified', 'sectional'));`);
    } catch(e) { if(e.code !== '42701') throw e; } // ignore if exists
    
    // 3. Add section_id to content_items
    try {
        await client.query(`ALTER TABLE public.content_items ADD COLUMN section_id UUID REFERENCES public.course_sections(id) ON DELETE CASCADE;`);
    } catch(e) { if(e.code !== '42701') throw e; }

    // 4. Update type constraint for content_items
    await client.query(`ALTER TABLE public.content_items DROP CONSTRAINT IF EXISTS content_items_type_check;`);
    await client.query(`ALTER TABLE public.content_items ADD CONSTRAINT content_items_type_check CHECK (type IN ('text', 'video', 'audio', 'image', 'document', 'pdf', 'ppt'));`);

    console.log('Migration successful.');
  } catch (e) {
    console.error('Migration failed:', e);
  } finally {
    await client.end();
  }
}
migrate();
