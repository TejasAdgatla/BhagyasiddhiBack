const supabase = require('../../config/db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = async function (fastify, opts) {
  fastify.post('/register', async (request, reply) => {
    const { password, full_name, phone } = request.body;

    if (!phone || !password || !full_name) {
      return reply.status(400).send({ error: 'Name, Phone and password required' });
    }

    try {
      const cleanPhone = phone.replace(/\D/g, '');

      // 1. Check if phone exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('phone', cleanPhone)
        .maybeSingle();

      if (existingUser) {
        return reply.status(400).send({ error: 'User with this Phone number already exists' });
      }

      // 2. Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      // 3. Create user
      const user_id = uuidv4();
      const { error: insError } = await supabase.from('users').insert({
        id: user_id,
        phone: cleanPhone,
        password_hash,
        full_name,
        email: `${cleanPhone}@bhagyasiddhi.app`, // internal identifier
        role: 'student'
      });

      if (insError) throw insError;

      // 4. Generate Token
      const token = fastify.jwt.sign({ id: user_id, role: 'student' });

      return {
        user: { id: user_id, phone: cleanPhone, full_name, role: 'student' },
        token
      };

    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Registration failed' });
    }
  });
};
