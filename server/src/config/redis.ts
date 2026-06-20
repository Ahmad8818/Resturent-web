import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

export const redisConnection = new Redis(redisUrl, {
    maxRetriesPerRequest: null, // Critical requirement for BullMQ
});

redisConnection.on('connect', () => {
    console.log('🔌 Redis client connected successfully');
});

redisConnection.on('error', (err) => {
    console.error('❌ Redis client connection error:', err);
});

export default redisConnection;
