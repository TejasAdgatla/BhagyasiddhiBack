const supabase = require('../../config/db');
const bcrypt = require('bcryptjs');

module.exports = async function (fastify, opts) {
  
  // 1. List all users (excluding sensitive hash)
  fastify.get('/', async (request, reply) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, phone, full_name, role, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (err) {
      return reply.status(500).send({ error: 'Failed to fetch users' });
    }
  });

  // 2. Delete User
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params;
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      return reply.status(500).send({ error: 'Failed to delete user' });
    }
  });

  // 3. Change Password
  fastify.put('/:id/password', async (request, reply) => {
    const { id } = request.params;
    const { newPassword } = request.body;

    if (!newPassword) return reply.status(400).send({ error: 'New password required' });

    try {
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(newPassword, salt);

      const { error } = await supabase
        .from('users')
        .update({ password_hash })
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      return reply.status(500).send({ error: 'Failed to update password' });
    }
  });

  // 4. Enroll User in Course
  fastify.post('/:id/enroll', async (request, reply) => {
    const { id: user_id } = request.params;
    const { course_id } = request.body;

    try {
      const { error } = await supabase
        .from('enrollments')
        .upsert({ user_id, course_id, enrolled_at: new Date().toISOString() });

      if (error) throw error;
      return { success: true };
    } catch (err) {
      return reply.status(500).send({ error: 'Enrollment failed' });
    }
  });

  // 5. Unenroll User
  fastify.delete('/:id/enroll/:course_id', async (request, reply) => {
    const { id: user_id, course_id } = request.params;
    try {
      const { error } = await supabase
        .from('enrollments')
        .delete()
        .eq('user_id', user_id)
        .eq('course_id', course_id);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      return reply.status(500).send({ error: 'Unenrollment failed' });
    }
  });
};
