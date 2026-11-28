import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uniquePackages, parseDownloadBadge, parseRecentDownloads, verifyPackageMetadata } from './pypi-metrics.mjs';

test('PyPI name aliases count once', () => {
  assert.equal(uniquePackages([{ name: 'Mini_Arm' }, { name: 'mini-arm' }, { name: 'mini.arm' }]).length, 1);
});
test('badge shadow and foreground count once; zero is valid', () => {
  assert.equal(parseDownloadBadge('<svg><text>Downloads</text><text>5,992</text><text>5,992</text></svg>'), 5992);
  assert.equal(parseDownloadBadge('<svg><text>Downloads</text><text>0</text></svg>'), 0);
});
test('rejects rounded, missing, inconsistent, and error responses', () => {
  for (const svg of ['<svg><text>6k</text></svg>', '<svg><text>unavailable</text></svg>', '<svg><text>12</text><text>14</text></svg>', '503 unavailable']) assert.throws(() => parseDownloadBadge(svg));
});
test('validates package identity, monthly count, and repository attribution', () => {
  assert.equal(parseRecentDownloads({ package: 'mini_arm', data: { last_month: 20 } }, 'mini-arm'), 20);
  assert.throws(() => parseRecentDownloads({ package: 'other', data: { last_month: 20 } }, 'mini-arm'));
  assert.throws(() => parseRecentDownloads({ package: 'mini-arm', data: {} }, 'mini-arm'));
  const item = { name: 'mini-arm', repository: 'https://github.com/Jshulgach/Mini-Arm' };
  verifyPackageMetadata({ info: { name: 'mini_arm', project_urls: { Repository: 'https://github.com/jshulgach/Mini-Arm.git' } } }, item);
  assert.throws(() => verifyPackageMetadata({ info: { name: 'mini-arm', project_urls: { Repository: 'https://github.com/other/Mini-Arm' } } }, item));
});
