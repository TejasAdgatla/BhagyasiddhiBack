module.exports = async (request, reply) => {
  const { platform } = request.user || {};

  // JWT claim check as per project context
  if (platform !== 'app') {
    reply.status(403).send({ 
      error: 'Forbidden: Content only accessible via Mobile App' 
    });
    return;
  }
};
