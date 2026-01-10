import Redis from 'ioredis';
const g = globalThis as unknown as { redis: Redis | undefined };
export const redis =
  g.redis ??
  new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });
if (process.env.NODE_ENV !== 'production') g.redis = redis;
export default redis;
