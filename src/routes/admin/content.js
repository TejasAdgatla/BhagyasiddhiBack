const supabase = require('../../config/db');
const { logEvent } = require('../../services/audit.service');
const { uploadFile } = require('../../services/storage.service');
const { detectLanguage, translateContent } = require('../../services/translation.service');

module.exports = async function (fastify, opts) {
  fastify.post('/upload', async (request, reply) => {
    // Handle both Multipart (files) and JSON (text content)
    const isMultipart = request.isMultipart();
    
    let course_id, type, body, title, file, filename, mimetype, sectionIdToUse;

    if (isMultipart) {
      const data = await request.file();
      course_id = data.fields.course_id?.value;
      type = data.fields.type?.value;
      title = data.fields.title?.value || null;
      file = data.file;
      filename = data.filename;
      mimetype = data.mimetype;

      console.log('--- Multipart Ingestion ---');
      console.log('Course ID:', course_id);
      console.log('Type:', type);
      console.log('Fields found:', Object.keys(data.fields));

      if (!course_id || !type) {
        throw new Error("Missing required metadata: course_id or type");
      }

      sectionIdToUse = data.fields.section_id ? data.fields.section_id.value : null;
    } else {
      ({ course_id, type, body, title } = request.body);
      sectionIdToUse = request.body.section_id || null;
    }

    try {
      if (type === 'text') {
        const { data: item, error: itemErr } = await supabase
          .from('content_items')
          .insert({ 
            course_id, 
            type, 
            provider: 'internal', 
            url: 'text_content', 
            position: 0,
            title: title || 'Untitled Theory Module',
            section_id: sectionIdToUse
          })
          .select()
          .single();
        
        if (itemErr) throw itemErr;

        const sourceLang = await detectLanguage(body);
        const translations = await translateContent(body, sourceLang);

        const translationRows = Object.entries(translations).map(([lang, text]) => ({
          content_id: item.id,
          lang,
          body: text
        }));

        await supabase.from('content_translations').insert(translationRows);
        await logEvent('CONTENT_DEPLOYED', 'content', item.id, 'admin', { type: 'text', title: item.title, section_id: item.section_id });

        return { message: 'Text content and translations saved', item_id: item.id };
      } 
      // Handle External Links (JSON with url)
      else if (!isMultipart && request.body?.url) {
        const { data: item, error: itemErr } = await supabase
          .from('content_items')
          .insert({ 
            course_id, 
            type, 
            provider: request.body.url.includes('drive.google.com') ? 'gdrive' : 'external', 
            url: request.body.url, 
            position: 0,
            title: title || `External ${type}`,
            section_id: sectionIdToUse
          })
          .select()
          .single();

        if (itemErr) throw itemErr;
        await logEvent('CONTENT_LINKED', 'content', item.id, 'admin', { type, url: request.body.url });
        return { message: 'External link saved', item };
      }
      else {
        // File Upload Logic
        if (!file) throw new Error("No file shared for upload");
        const result = await uploadFile(file, mimetype, filename);
        
        const { data: item, error: itemErr } = await supabase
          .from('content_items')
          .insert({ 
            course_id, 
            type, 
            provider: result.provider, 
            url: result.url, 
            size: result.size,
            position: 0,
            title: title || `Uploaded ${type}`,
            section_id: sectionIdToUse
          })
          .select()
          .single();

        if (itemErr) throw itemErr;
        await logEvent('CONTENT_UPLOADED', 'content', item.id, 'admin', { type, title: item.title, section_id: item.section_id });
        return { message: 'File content saved', item };
      }

    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ 
        error: "Sanctuary Ingestion Failure", 
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
        details: err.code || "No error code shared"
      });
    }
  });

  // DELETE Content
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params;
    const { data: itemData } = await supabase.from('content_items').select('title, type').eq('id', id).single();

    const { error } = await supabase
      .from('content_items')
      .delete()
      .eq('id', id);
    
    if (error) throw error;

    await logEvent('CONTENT_REMOVED', 'content', id, 'admin', { title: itemData?.title, type: itemData?.type });

    return { success: true };
  });

  // UPDATE Content
  fastify.patch('/:id', async (request, reply) => {
    const { id } = request.params;
    const { title, body, section_id } = request.body;
    
    // Update main item properties
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (section_id !== undefined) updates.section_id = section_id;

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from('content_items')
        .update(updates)
        .eq('id', id);
      if (error) throw error;
    }

    // If body is updated (for text modules)
    if (body !== undefined) {
      // 1. Translation Pipeline
      const sourceLang = await detectLanguage(body);
      const translations = await translateContent(body, sourceLang);

      // 2. Clear old translations
      await supabase.from('content_translations').delete().eq('content_id', id);

      // 3. Save new translations
      const translationRows = Object.entries(translations).map(([lang, text]) => ({
        content_id: id,
        lang,
        body: text
      }));

      const { error: transErr } = await supabase
        .from('content_translations')
        .insert(translationRows);
      
      if (transErr) throw transErr;
    }
    
    if (Object.keys(updates).length > 0 || body !== undefined) {
      await logEvent('CONTENT_MODIFIED', 'content', id, 'admin', { updates_applied: !!Object.keys(updates).length, body_retranslated: body !== undefined });
    }
    
    return { success: true };
  });

  // REORDER Content
  fastify.patch('/reorder', async (request, reply) => {
    const { items } = request.body; // Array of { id, position, section_id }
    
    for (const item of items) {
      await supabase
        .from('content_items')
        .update({ position: item.position, section_id: item.section_id || null })
        .eq('id', item.id);
    }
    
    return { success: true };
  });
};
