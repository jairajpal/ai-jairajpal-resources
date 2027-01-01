// Token bucket in Redis. The Lua script runs as one step, so two servers can never spend the same token.
const SCRIPT = `
local capacity = tonumber(ARGV[1])
local per_ms = tonumber(ARGV[2])            -- tokens added every millisecond
local t = redis.call('TIME')                -- Redis clock, same for every server
local now = t[1] * 1000 + math.floor(t[2] / 1000)
local b = redis.call('HMGET', KEYS[1], 'tokens', 'at')
local tokens = tonumber(b[1]) or capacity
local at = tonumber(b[2]) or now
tokens = math.min(capacity, tokens + math.max(0, now - at) * per_ms)
local ok = 0
if tokens >= 1 then tokens = tokens - 1; ok = 1 end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'at', now)
redis.call('PEXPIRE', KEYS[1], math.ceil(capacity / per_ms))
local wait = 0
if ok == 0 then wait = math.ceil((1 - tokens) / per_ms) end
return {ok, math.floor(tokens), wait}
`;

export function rateLimiter(redis, {capacity = 100, perSeconds = 60} = {}) {
  const perMs = capacity / (perSeconds * 1000);
  return async (id) => {
    const [ok, left, waitMs] = await redis.eval(SCRIPT, {
      keys: [`rl:${id}`],
      arguments: [String(capacity), String(perMs)],
    });
    return {allowed: ok === 1, left, retryAfter: Math.ceil(waitMs / 1000)};
  };
}
