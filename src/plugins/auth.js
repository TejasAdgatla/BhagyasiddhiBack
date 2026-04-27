const fp = require('fastify-plugin');
const fastifyJwt = require('@fastify/jwt');

module.exports = fp(async (fastify) => {
  fastify.register(fastifyJwt, {
    secret: process.env.JWT_SECRET || 'supersecretbhagyasiddhi2026'
  });

  fastify.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify();
      // After verification, request.user contains: id, platform, device_id, role as requested
    } catch (err) {
      reply.code(401).send({ error: 'Unauthorized: Invalid token' });
    }
  });

  console.log('Auth Plugin: JWT registration complete');
});
