const supabase = require('../../config/db');
const { logEvent } = require('../../services/audit.service');

module.exports = async function (fastify, opts) {
  // GET all courses
  fastify.get('/', async (request, reply) => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  });

  // GET single course
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;
    const { data: course, error } = await supabase
      .from('courses')
      .select('*, content_items(*, content_translations(*)), course_sections(*)')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    
    // Sort items if needed, or let frontend handle it
    return course;
  });

  // CREATE course
  fastify.post('/', async (request, reply) => {
    const { title, description, price, thumbnail_url, pricing_type } = request.body;
    const { data, error } = await supabase
      .from('courses')
      .insert({ 
        title, 
        description, 
        price, 
        thumbnail_url, 
        is_published: true, // Auto-publish on creation for now 
        pricing_type: pricing_type || 'unified' 
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  });

  // UPDATE course
  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params;
    const updates = request.body;
    const { data: oldData } = await supabase.from('courses').select('price, is_published').eq('id', id).single();

    const { data, error } = await supabase
      .from('courses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;

    // Log the event
    await logEvent('COURSE_UPDATED', 'course', id, 'admin', { 
       updates,
       previous_state: oldData
    });

    return data;
  });

  // DELETE course
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params;
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return { success: true };
  });

  // Sections Routes
  fastify.post('/:id/sections', async (request, reply) => {
    const { id } = request.params;
    const { title, price, position } = request.body;
    const { data, error } = await supabase
      .from('course_sections')
      .insert({ course_id: id, title, price: price || 0, position: position || 0 })
      .select()
      .single();
    
    if (error) throw error;

    await logEvent('SECTION_CREATED', 'section', data.id, 'admin', { title, price, course_id: id });

    return data;
  });

  fastify.put('/sections/:sectionId', async (request, reply) => {
    const { sectionId } = request.params;
    const updates = request.body;
    const { data, error } = await supabase
      .from('course_sections')
      .update(updates)
      .eq('id', sectionId)
      .select()
      .single();
    
    if (error) throw error;

    await logEvent('SECTION_UPDATED', 'section', sectionId, 'admin', { updates });

    return data;
  });

  fastify.delete('/sections/:sectionId', async (request, reply) => {
    const { sectionId } = request.params;
    const { error } = await supabase
      .from('course_sections')
      .delete()
      .eq('id', sectionId);
    
    if (error) throw error;
    return { success: true };
  });
};
