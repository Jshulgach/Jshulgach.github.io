import { readFile, writeFile, rename } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { summarizeRepositories, paginate, countReleaseDownloads } from './github-metrics.mjs';

const configUrl = new URL('../src/data/github-accounts.json', import.meta.url);
const outputUrl = new URL('../src/data/github-stats.json', import.meta.url);
const config = JSON.parse(await readFile(configUrl, 'utf8'));
const run = promisify(execFile);
async function request(path) {
  // Optional local transport: reuse gh's credential store without extracting tokens.
  if (process.argv.includes('--github-cli')) {
    const { stdout } = await run('gh', ['api', path, '-H', 'Accept: application/vnd.github+json'], { timeout: 30000, maxBuffer: 10 * 1024 * 1024, windowsHide: true });
    return JSON.parse(stdout);
  }
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Jonathan-Shulgach-Portfolio', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path}. Previous snapshot preserved. Use GITHUB_TOKEN if rate limited.`);
  return response.json();
}

try {
  const repositories = [];
  for (const account of config.accounts) {
    const path = account.type === 'org' ? `/orgs/${account.login}/repos?type=public` : `/users/${account.login}/repos?type=owner`;
    repositories.push(...await paginate(path, request));
  }
  const summary = summarizeRepositories(repositories);
  const records = [];
  for (const repo of summary.repositories) {
    const releases = await paginate(`/repos/${repo.full_name}/releases`, request);
    records.push({ id: repo.id, name: repo.full_name, url: repo.html_url, stars: repo.stargazers_count, releaseDownloads: countReleaseDownloads(releases) });
  }
  const stats = { updatedAt: new Date().toISOString(), stars: summary.stars, releaseDownloads: records.reduce((sum, repo) => sum + repo.releaseDownloads, 0), accounts: config.accounts.map(account => account.login), scope: config.scope, repositories: records.sort((a,b) => b.stars - a.stars) };
  // A failed or partial run never replaces a complete snapshot.
  const temporaryUrl = new URL('./github-stats.pending.json', outputUrl);
  await writeFile(temporaryUrl, JSON.stringify(stats, null, 2) + '\n');
  await rename(temporaryUrl, outputUrl);
  console.log(`Updated ${records.length} repositories: ${stats.stars} stars and ${stats.releaseDownloads} release-asset downloads.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
