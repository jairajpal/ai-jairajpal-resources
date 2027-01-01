// 2 servers, 1 Redis, 1 user, 300 requests. Limit: 100 per minute.
import http from 'node:http';
import {createClient} from 'redis';
import {rateLimiter} from './rate-limiter.mjs';

const redis = createClient({url: process.env.REDIS_URL ?? 'redis://localhost:6379', socket: {reconnectStrategy: false}});
redis.on('error', () => {});
await redis.connect().catch(() => { console.error('Redis nahi chal raha. Pehle start karo: redis-server'); process.exit(1); });

const limit = rateLimiter(redis, {capacity: 100, perSeconds: 60});
const user = `demo-${Date.now()}`;

const startServer = () => new Promise((done) => {
  const server = http.createServer(async (req, res) => {
    const r = await limit(req.headers['x-demo-user']); // demo only: a real app must not trust this header
    if (!r.allowed) return res.writeHead(429, {'Retry-After': r.retryAfter}).end('Too Many Requests');
    res.end('OK');
  }).listen(0, '127.0.0.1', () => done(server));
});

const servers = await Promise.all([startServer(), startServer()]);
const count = {};
let retry;
const send = async (i) => {
  const {port} = servers[i % 2].address();
  const r = await fetch(`http://127.0.0.1:${port}/login`, {headers: {'x-demo-user': user}});
  await r.text();
  const key = `server ${(i % 2) + 1}: ${r.status}`;
  count[key] = (count[key] ?? 0) + 1;
  count[r.status] = (count[r.status] ?? 0) + 1;
  retry ??= r.headers.get('retry-after');
};
for (let i = 0; i < 300; i += 20) await Promise.all(Array.from({length: 20}, (_, k) => send(i + k))); // 20 at a time
console.log(count, `Retry-After: ${retry}s`);

servers.forEach((s) => { s.close(); s.closeAllConnections(); });
await redis.del(`rl:${user}`);
await redis.quit();
