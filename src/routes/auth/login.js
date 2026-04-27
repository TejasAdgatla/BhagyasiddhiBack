const supabase = require('../../config/db');
const bcrypt = require('bcryptjs');

module.exports = async function (fastify, opts) {
  fastify.post('/login', async (request, reply) => {
    const { phone, password } = request.body;

    if (!phone || !password) {
      return reply.status(400).send({ error: 'Phone and password required' });
    }

    try {
      const cleanPhone = phone.replace(/\D/g, '');
      
      // Fetch user by phone
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('phone', cleanPhone)
        .single();

      if (error || !user) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      // 2. Verify password
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      // 3. Generate Token
      const token = fastify.jwt.sign({ id: user.id, role: user.role });

      return {
        user: { id: user.id, phone: user.phone, full_name: user.full_name, role: user.role },
        token
      };

    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Login failed' });
    }
  });
};
