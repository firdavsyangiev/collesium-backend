import assert from "node:assert/strict";
import test from "node:test";
import { createRateLimiter } from "../src/utils/rate-limit";

test("rate limiter blocks requests above the configured limit", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2, message: "Slow down" });
  let nextCalls = 0;
  let statusCode = 200;
  let responseBody: unknown;
  const req = { ip: "127.0.0.1", socket: {} } as any;
  const res = {
    setHeader: () => undefined,
    status(code: number) { statusCode = code; return this; },
    json(body: unknown) { responseBody = body; return this; },
  } as any;
  const next = () => { nextCalls += 1; };

  limiter(req, res, next);
  limiter(req, res, next);
  limiter(req, res, next);

  assert.equal(nextCalls, 2);
  assert.equal(statusCode, 429);
  assert.deepEqual(responseBody, { error: { message: "Slow down" } });
});
