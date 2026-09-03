import assert from "node:assert/strict";
import test from "node:test";
import securityHeaders from "../src/utils/security-headers";

test("security middleware applies browser protection headers", () => {
  const headers = new Map<string, string>();
  let nextCalled = false;
  const response = {
    setHeader(name: string, value: string) { headers.set(name, value); },
  } as any;

  securityHeaders({} as any, response, () => { nextCalled = true; });

  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headers.get("X-Frame-Options"), "DENY");
  assert.match(headers.get("Content-Security-Policy") ?? "", /frame-ancestors 'none'/);
  assert.equal(nextCalled, true);
});
