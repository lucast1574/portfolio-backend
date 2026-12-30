const { test } = require('node:test');
const assert = require('node:assert/strict');
const { visibleRepositories, verifiedRepositories } = require('../dist/projects/public-repositories');

const shown = { url: 'https://github.com/lucast1574/Harkai-app.git', isPublic: true };
const hidden = { url: 'https://github.com/lucast1574/vitruko', isPublic: true };
const disabled = { url: 'https://github.com/lucast1574/nexode-mcp', isPublic: false };
const repos = [shown, hidden, disabled];
const urls = new Set(['https://github.com/lucast1574/harkai-app', disabled.url]);

test('a link must be public on GitHub and enabled in the catalog', () => {
  assert.deepEqual(visibleRepositories(repos, urls, false), [shown]);
  assert.deepEqual(visibleRepositories(repos, urls, true), [shown, { ...hidden, isPublic: false }, disabled]);
  assert.equal(hidden.isPublic, true);
});

test('an outage hides links without discarding admin data', () => {
  assert.deepEqual(visibleRepositories(repos, null, false), []);
  assert.deepEqual(visibleRepositories(repos, null, true), repos);
});

test('concurrent requests share a single lookup and reject private entries', async t => {
  const request = t.mock.method(global, 'fetch', async () => Response.json([
    { html_url: disabled.url, private: false },
    { html_url: hidden.url, private: true },
  ]));
  const [first, second] = await Promise.all([verifiedRepositories(), verifiedRepositories()]);
  assert.equal(request.mock.callCount(), 1);
  assert.deepEqual(first, new Set([disabled.url]));
  assert.equal(second, first);
});
