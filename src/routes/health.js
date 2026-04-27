module.exports = async function (fastify, opts) {
  fastify.get('/health', async (request, reply) => {
    return { 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      service: 'bhagyasiddhi-backend'
    };
  });
};
