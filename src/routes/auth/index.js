const supabase = require('../../config/db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = async function (fastify, opts) {
  // --- REGISTER ---
  fastify.post('/register', async (request, reply) => {
    const { password, full_name, phone } = request.body;
    if (!phone || !password || !full_name) {
      return reply.status(400).send({ error: 'Name, Phone and password required' });
    }

    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('phone', cleanPhone)
        .maybeSingle();

      if (existingUser) {
        return reply.status(400).send({ error: 'User with this Phone number already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);
      const user_id = uuidv4();

      const { error: insError } = await supabase.from('users').insert({
        id: user_id,
        phone: cleanPhone,
        password_hash,
        full_name,
        email: `${cleanPhone}@bhagyasiddhi.app`,
        role: 'student'
      });

      if (insError) throw insError;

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

  // --- LOGIN ---
  fastify.post('/login', async (request, reply) => {
    const { phone, password } = request.body;
    if (!phone || !password) {
      return reply.status(400).send({ error: 'Phone and password required' });
    }

    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('phone', cleanPhone)
        .single();

      if (error || !user) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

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
