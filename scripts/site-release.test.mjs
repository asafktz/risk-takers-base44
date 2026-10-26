import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const config = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

test('production forwards app requests to the same backend as the local proxy', () => {
  assert.deepEqual(config.rewrites[0], {
    source: '/api/apps/:path*',
    destination: 'https://app.base44.com/api/apps/:path*',
  });
});

test('the SPA fallback excludes API and asset routes', () => {
  const fallback = config.rewrites.find(({ destination }) => destination === '/index.html');
  const pattern = new RegExp(`^${fallback.source}$`);
  for (const path of ['/about', '/apply', '/watch/ai-defense-stack-showcase-day-n4qd']) {
    assert.ok(pattern.test(path), path);
  }
  for (const path of ['/api/replay', '/api/apps/public', '/assets/app.js']) {
    assert.equal(pattern.test(path), false, path);
  }
});
