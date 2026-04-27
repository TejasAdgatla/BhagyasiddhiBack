const supabase = require('../../config/db');

module.exports = async function (fastify, opts) {
  // GET all courses for shop view
  fastify.get('/', async (request, reply) => {
    const { data, error } = await supabase
      .from('courses')
      .select('id, title, description, price, thumbnail_url')
      .eq('is_published', true);
    
    if (error) throw error;
    return data;
  });

  // GET enrolled courses for the logged-in user
  fastify.get('/enrolled', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const userId = request.user.id;
    try {
      // 1. Get IDs of courses owned by user
      const { data: orders, error: oErr } = await supabase
        .from('orders')
        .select('item_id')
        .eq('user_id', userId)
        .eq('item_type', 'course')
        .filter('status', 'in', '("paid", "SUCCESS")');

      if (oErr) throw oErr;
      if (!orders || orders.length === 0) return [];

      const courseIds = orders.map(o => o.item_id);

      // 2. Fetch full course metadata for those IDs
      const { data: courses, error: cErr } = await supabase
        .from('courses')
        .select('id, title, description, thumbnail_url')
        .in('id', courseIds);

      if (cErr) throw cErr;
      
      return courses;
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to fetch enrolled courses' });
    }
  });

  // GET single course with restricted content access
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;
    let userId = null;

    // Optional auth check
    if (request.headers.authorization) {
      try {
        await request.jwtVerify();
        userId = request.user.id;
      } catch (err) {}
    }

    try {
      // 1. Fetch Course metadata
      const { data: course, error: cErr } = await supabase
        .from('courses')
        .select('*, course_sections(*), content_items(*, content_translations(*))')
        .eq('id', id)
        .single();
      
      if (cErr || !course) return reply.status(404).send({ error: 'Course not found' });

      // 2. If no user, or user not enrolled, hide premium content URLs/details
      // We check the 'enrollments' (or 'orders') table for success status
      let isEnrolled = false;
      if (userId) {
        const { data: enroll } = await supabase
          .from('orders')
          .select('id')
          .eq('user_id', userId)
          .eq('item_id', id)
          .eq('item_type', 'course')
          .filter('status', 'in', '("paid", "SUCCESS")')
          .limit(1)
          .single();
        
        if (enroll) isEnrolled = true;
      }

      // 3. Filter/Redact content if not enrolled
      const redactedSections = course.course_sections.map(section => {
        // If course is sectional, check enrollment for THIS section specifically
        // But for MVP, we'll assume course-level access
        return {
          ...section,
          items: course.content_items
            .filter(item => item.section_id === section.id)
            .map(item => {
               if (isEnrolled || item.is_preview) {
                 let normalizedUrl = item.url;
                 if (item.provider === 'gdrive' && item.url.includes('drive.google.com')) {
                    const fileId = item.url.match(/id=([^&]+)/)?.[1];
                    const host = request.headers.host || 'localhost:3001';
                    const protocol = request.headers['x-forwarded-proto'] || 'http';
                    
                    if (fileId) {
                      normalizedUrl = `${protocol}://${host}/v1/media/stream/${fileId}`;
                    }
                 }

                 return {
                   ...item,
                   url: normalizedUrl,
                   content_url: normalizedUrl
                 };
               }
               return {
                 id: item.id,
                 title: item.title,
                 type: item.type,
                 is_locked: true,
                 thumbnail_url: item.thumbnail_url
               };
            })
        };
      });

      return {
        ...course,
        content_items: undefined, // cleanup
        course_sections: redactedSections,
        is_enrolled: isEnrolled
      };

    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to access course studio' });
    }
  });
};
