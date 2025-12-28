import assert from 'node:assert/strict';

export function expectStatusIn(res, allowed) {
  assert.ok(allowed.includes(res.status), `Unexpected status ${res.status}, expected one of ${allowed}`);
}
