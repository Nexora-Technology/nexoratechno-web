import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifyTurnstile } from './turnstile.ts';

test('accepts a token Cloudflare confirms and sends it with the secret', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true }));
  assert.equal(await verifyTurnstile('token', 'secret'), true);
  const init = (fetchMock.mock.calls[0].arguments as unknown as [string, RequestInit])[1];
  assert.deepEqual(JSON.parse(String(init.body)), { secret: 'secret', response: 'token' });
});

test('rejects a missing or malformed token without calling Cloudflare', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true }));
  for (const token of [undefined, '', ['token'], 'x'.repeat(2049)]) {
    assert.equal(await verifyTurnstile(token, 'secret'), false);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('rejects a token Cloudflare refuses', async (t) => {
  t.mock.method(console, 'warn', () => {});
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] })
  );
  assert.equal(await verifyTurnstile('token', 'secret'), false);
});

test('rejects when Cloudflare cannot be reached', async (t) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('network down');
  });
  assert.equal(await verifyTurnstile('token', 'secret'), false);
});
