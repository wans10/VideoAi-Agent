import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { middleware } from '../frontend/middleware.ts';

const root = process.cwd();
const marketingLayoutPath = join(root, 'frontend/app/(localized)/[locale]/(marketing)/layout.tsx');

test('marketing layout keeps account lookup out of the cacheable public shell', () => {
  const source = readFileSync(marketingLayoutPath, 'utf8');

  assert.doesNotMatch(source, /getMarketingAuthSnapshot/);
  assert.doesNotMatch(source, /@\/server\/marketing-auth/);
  assert.match(source, /<MarketingNav navigation=\{marketingHeaderNavigation\}\s*\/>/);
});

test('canonical localized marketing pages do not set locale cookies in middleware', async () => {
  const response = await middleware(new NextRequest('https://maxvideoai.com/zh'));

  assert.equal(response.headers.get('set-cookie'), null);
});

test('canonical localized marketing pages receive cache headers on the middleware response', async () => {
  for (const url of [
    'https://maxvideoai.com/zh',
    'https://maxvideoai.com/zh/pricing',
    'https://maxvideoai.com/zh/models/veo-3-1',
  ]) {
    const response = await middleware(new NextRequest(url));

    assert.equal(response.headers.get('cache-control'), 'public, max-age=0, must-revalidate');
    assert.equal(
      response.headers.get('vercel-cdn-cache-control'),
      'max-age=300, stale-while-revalidate=60'
    );
  }
});

test('new visitors, bots and disabled-locale cookies choose Chinese without caching the redirect', async () => {
  for (const headers of [{}, { cookie: 'mvid_locale=fr' }, { cookie: 'mvid_locale=en' }, { 'user-agent': 'Googlebot' }]) {
    const response = await middleware(new NextRequest('https://app.keyvo.cn/', { headers }));
    assert.equal(response.status, 307);
    assert.equal(response.headers.get('location'), 'https://app.keyvo.cn/zh');
    assert.equal(response.headers.get('cache-control'), 'private, no-store, max-age=0');
    assert.equal(response.headers.get('vercel-cdn-cache-control'), 'no-store');
  }
});

test('cache-safe English pricing and model pages receive the middleware CDN policy', async () => {
  for (const url of [
    'https://maxvideoai.com/zh/pricing',
    'https://maxvideoai.com/zh/models',
    'https://maxvideoai.com/zh/models/veo-3-1',
  ]) {
    const response = await middleware(new NextRequest(url));

    assert.equal(response.headers.get('cache-control'), 'public, max-age=0, must-revalidate');
    assert.equal(
      response.headers.get('vercel-cdn-cache-control'),
      'max-age=300, stale-while-revalidate=60'
    );
  }
});

test('the hidden Academy editions only redirect to the zh site and are never cached', async () => {
  for (const path of ['/academy', '/fr/academy/choose-model', '/es/academy/text-to-video']) {
    const response = await middleware(new NextRequest('https://maxvideoai.com' + path));
    assert.equal(response.status, 307, path);
    assert.equal(new URL(response.headers.get('location')!).pathname, '/zh' + path.replace(/^\/(?:fr|es)(?=\/)/, ''));
    assert.equal(response.headers.get('cache-control'), 'private, no-store, max-age=0', path);
    assert.equal(response.headers.get('vercel-cdn-cache-control'), 'no-store', path);
  }
});

test('logout, authorization, non-idempotent and non-approved requests do not receive middleware cache eligibility', async () => {
  for (const url of [
    'https://maxvideoai.com/zh/pricing',
    'https://maxvideoai.com/zh/models',
    'https://maxvideoai.com/zh/models/veo-3-1',
  ]) {
    const personalizedResponse = await middleware(
      new NextRequest(url, {
        headers: { cookie: 'mv_logout_intent=1' },
      })
    );
    const postResponse = await middleware(
      new NextRequest(url, { method: 'POST' })
    );
    const authorizedResponse = await middleware(
      new NextRequest(url, { headers: { authorization: 'Bearer test-only' } })
    );

    assert.equal(personalizedResponse.headers.get('vercel-cdn-cache-control'), 'no-store');
    assert.equal(personalizedResponse.headers.get('vary'), '*');
    assert.equal(postResponse.headers.get('vercel-cdn-cache-control'), null);
    assert.equal(authorizedResponse.headers.get('vercel-cdn-cache-control'), null);
  }

  // Unprefixed paths redirect to zh without caching; a direct download passes through without cache eligibility.
  for (const [path, policy] of [['/academy/download/en.md', null], ['/academy/a/b', 'no-store'], ['/es/academy/a/b', 'no-store'], ['/academy-other', 'no-store']] as const) {
    const response = await middleware(new NextRequest('https://maxvideoai.com' + path));
    assert.equal(response.headers.get('vercel-cdn-cache-control'), policy, path);
  }
  const examplesResponse = await middleware(
    new NextRequest('https://maxvideoai.com/zh/examples/seedance')
  );

  assert.equal(examplesResponse.headers.get('vercel-cdn-cache-control'), null);
});

test('tracking URLs retain noindex while sharing the public per-URL cache policy', async () => {
  for (const path of [
    '/zh?utm_custom=campaign',
    '/zh/pricing?UTM_Source=campaign',
    '/zh/pricing?gclid=test-only',
    '/zh/pricing?utm_custom=campaign',
    '/zh/models/veo-3-1?UTM_Source=campaign',
    '/zh/models/veo-3-1?fbclid=test-only',
    '/zh/models/veo-3-1?fbclid=test-only',
  ]) {
    const response = await middleware(new NextRequest(`https://maxvideoai.com${path}`));
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow', path);
    assert.equal(response.headers.get('vercel-cdn-cache-control'), 'max-age=300, stale-while-revalidate=60', path);
    assert.equal(response.headers.get('set-cookie'), null, path);
  }
});

test('middleware-produced redirects and logout cookie clearing emit no-store headers', async () => {
  for (const path of ['/pricing?lang=fr', '/pricing?code=test-only']) {
    const response = await middleware(new NextRequest(`https://maxvideoai.com${path}`));
    assert.ok(response.status >= 300 && response.status < 400, path);
    assert.equal(response.headers.get('vercel-cdn-cache-control'), 'no-store', path);
    assert.equal(response.headers.get('vary'), '*', path);
  }
});
