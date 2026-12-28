import assert from 'node:assert/strict';
import test from 'node:test';
import { beginContactAttempt, verifyContactToken } from '../frontend/server/contact-protection';
import { contactCaptchaRequired } from '../frontend/server/turnstile-widgets';

const KEYS = [
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET_KEY', 'TURNSTILE_LEGACY_SITE_KEY', 'TURNSTILE_SECONDARY_SITE_KEY',
  'TURNSTILE_SECONDARY_SECRET_KEY', 'TURNSTILE_WIDGET_MODE', 'CHECKOUT_CAPTCHA_MODE', 'VERCEL', 'DATABASE_URL',
];

// Keyvo has no Turnstile account. The form must stay usable, and still be limited per visitor.
test('without any Turnstile key the contact form skips the challenge and keeps the per-IP limit', async (t) => {
  const before = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));
  t.after(() => KEYS.forEach((key) => (before[key] === undefined ? delete process.env[key] : (process.env[key] = before[key]))));
  KEYS.forEach((key) => delete process.env[key]);
  t.mock.method(Date, 'now', () => 1_900_000_000_000);
  t.mock.method(console, 'warn', () => {});
  t.mock.method(globalThis, 'fetch', async () => assert.fail('no challenge provider may be called'));

  assert.equal(contactCaptchaRequired(), false);
  // The first hop is visitor-supplied. Changing it must not reset the limit.
  const visit = (spoofed: string) => beginContactAttempt(new Headers({ 'x-forwarded-for': `${spoofed}, 198.51.100.7` }));
  for (let index = 0; index < 5; index += 1) {
    const attempt = await visit(`203.0.113.${index}`);
    assert.ok('secret' in attempt);
    assert.equal(attempt.ip, '198.51.100.7');
    assert.equal(await verifyContactToken(undefined, 'app.keyvo.cn', attempt), null);
  }
  const limited = await visit('203.0.113.99');
  assert.ok('error' in limited);
  assert.equal(limited.status, 429);

  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'site-without-secret';
  assert.equal(contactCaptchaRequired(), true);
  const partial = await visit('203.0.113.1');
  assert.ok('error' in partial);
  assert.equal(partial.status, 503, 'a partial configuration must fail closed');
});
