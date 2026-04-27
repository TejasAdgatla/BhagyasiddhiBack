const supabase = require('../../config/db');

module.exports = async function (fastify, opts) {
  
  // 1. Get Progress for User
  fastify.get('/:course_id', { preValidation: [fastify.authenticate] }, async (request, reply) => {
    const { course_id } = request.params;
    const user_id = request.user.id;

    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user_id)
        .eq('course_id', course_id);

      if (error) throw error;
      return data || [];
    } catch (err) {
      return reply.status(500).send({ error: 'Failed to fetch progress' });
    }
  });

  // 2. Mark Lesson as Complete
  fastify.post('/complete', { preValidation: [fastify.authenticate] }, async (request, reply) => {
    const { course_id, lesson_id } = request.body;
    const user_id = request.user.id;

    try {
      const { error } = await supabase
        .from('user_progress')
        .upsert({ 
          user_id, 
          course_id, 
          lesson_id, 
          completed_at: new Date().toISOString() 
        }, { onConflict: 'user_id,lesson_id' });

      if (error) throw error;
      return { success: true };
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Failed to update progress' });
    }
  });
};
