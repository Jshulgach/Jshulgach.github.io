import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeRepositories, paginate, countReleaseDownloads } from './github-metrics.mjs';

test('excludes forks and private repos; overlapping repository IDs count once', () => {
  const repos = [{ id: 1, stargazers_count: 12 }, { id: 1, stargazers_count: 12 }, { id: 2, fork: true, stargazers_count: 90 }, { id: 3, private: true, stargazers_count: 30 }, { id: 4, stargazers_count: 7 }];
  const result = summarizeRepositories(repos);
  assert.equal(result.stars, 19);
  assert.equal(result.repositories.length, 2);
});
test('downloads include unique uploaded assets, excluding draft releases', () => {
  assert.equal(countReleaseDownloads([{ assets: [{ id: 1, download_count: 18 }] }, { assets: [{ id: 1, download_count: 18 }, { id: 2, download_count: 5 }] }, { draft: true, assets: [{ id: 3, download_count: 200 }] }]), 23);
});
test('pagination fetches all pages and preserves existing query parameters', async () => {
  const paths = [];
  const result = await paginate('/repos/test/releases?type=public', async path => { paths.push(path); return paths.length === 1 ? Array.from({ length: 100 }, (_, id) => id) : [100]; });
  assert.equal(result.length, 101);
  assert.equal(paths[1], '/repos/test/releases?type=public&per_page=100&page=2');
});
test('pagination rejects API failures rather than returning partial totals', async () => {
  await assert.rejects(paginate('/repos/test/releases', async () => ({ message: 'rate limited' })), /Expected an array/);
});
