require('dotenv').config();
const Redis = require('ioredis');

const redisUrl = process.env.REDIS_URL || process.env.UPSTASH_REDIS_URL;

if (!redisUrl) {
    console.warn('WARNING: REDIS_URL not set. Redis features will be disabled.');
}

// Using ioredis for compatibility with BullMQ as requested in requirements
const redis = redisUrl ? new Redis(redisUrl, {
    maxRetriesPerRequest: null, // Required for BullMQ
}) : null;

module.exports = redis;
