require('dotenv').config({ override: true });
const fastify = require('fastify')({
  logger: {
    transport: {
      target: 'pino-pretty'
    }
  },
  ignoreTrailingSlash: true
});
const cors = require('@fastify/cors');
const multipart = require('@fastify/multipart');
const authPlugin = require('./plugins/auth');
const healthRoutes = require('./routes/health');

// Register Plugins
fastify.register(cors, {
  origin: true, 
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true
});

fastify.register(multipart, {
  limits: {
    fieldNameSize: 100, // Max field name size in bytes
    fieldSize: 1000000, // Max field value size in bytes (1MB)
    fields: 10,         // Max number of non-file fields
    fileSize: 500000000, // Max file size in bytes (500MB)
    files: 1            // Max number of file fields
  }
});

fastify.register(authPlugin);

// Register Routes
fastify.register(healthRoutes);
fastify.register(require('./routes/auth/index'), { prefix: '/v1/auth' });
fastify.register(require('./routes/payments/create-order'), { prefix: '/v1/payments' });
fastify.register(require('./routes/admin/storage'), { prefix: '/v1/admin/storage' });
fastify.register(require('./routes/admin/courses'), { prefix: '/v1/admin/courses' });
fastify.register(require('./routes/admin/content'), { prefix: '/v1/admin/content' });
fastify.register(require('./routes/admin/settings'), { prefix: '/v1/admin/settings' });
fastify.register(require('./routes/admin/audit'), { prefix: '/v1/admin/audit' });
fastify.register(require('./routes/admin/products'), { prefix: '/v1/admin/products' });
fastify.register(require('./routes/admin/orders'), { prefix: '/v1/admin/orders' });
fastify.register(require('./routes/admin/users'), { prefix: '/v1/admin/users' });
fastify.register(require('./routes/shop/products'), { prefix: '/v1/shop/products' });
fastify.register(require('./routes/shop/courses'), { prefix: '/v1/shop/courses' });
fastify.register(require('./routes/shop/progress'), { prefix: '/v1/shop/progress' });
fastify.register(require('./routes/media'), { prefix: '/v1/media' });

// Start Workers (In production, these might run in a separate process)
if (process.env.NODE_ENV !== 'test') {
  require('./workers/notification.worker');
}

const start = async () => {
  try {
    const port = process.env.PORT || 3001;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
