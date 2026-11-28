import { readFile, writeFile, rename } from 'node:fs/promises';
import { uniquePackages, parseDownloadBadge, parseRecentDownloads, verifyPackageMetadata } from './pypi-metrics.mjs';

const config = JSON.parse(await readFile(new URL('../src/data/github-accounts.json', import.meta.url), 'utf8'));
const output = new URL('../src/data/pypi-stats.json', import.meta.url);
async function request(url, json = true) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Jonathan-Shulgach-Portfolio/1.0', Accept: json ? 'application/json' : 'image/svg+xml' } });
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return json ? response.json() : response.text();
}

try {
  const packages = [];
  for (const item of uniquePackages(config.packages)) {
    const metadata = await request(`https://pypi.org/pypi/${item.name}/json`);
    verifyPackageMetadata(metadata, item);
    const lifetimeSource = `https://api.pepy.tech/personalized-badge/${item.name}?period=TOTAL&units=NONE&left_text=Downloads`;
    const monthlySource = `https://pypistats.org/api/packages/${item.name}/recent`;
    const totalDownloads = parseDownloadBadge(await request(lifetimeSource, false));
    const lastMonthDownloads = parseRecentDownloads(await request(monthlySource), item.name);
    packages.push({ ...item, totalDownloads, lastMonthDownloads, pypi: `https://pypi.org/project/${item.name}/`, lifetimeSource, monthlySource, version: metadata.info.version });
  }
  if (!packages.length) throw new Error('No packages configured');
  const data = { updatedAt: new Date().toISOString(), totalDownloads: packages.reduce((sum, item) => sum + item.totalDownloads, 0), lastMonthDownloads: packages.reduce((sum, item) => sum + item.lastMonthDownloads, 0), packages: packages.sort((a,b) => b.totalDownloads - a.totalDownloads) };
  // Publish only a complete snapshot; failures retain the last successful totals.
  const temporary = new URL('./pypi-stats.pending.json', output);
  await writeFile(temporary, JSON.stringify(data, null, 2) + '\n');
  await rename(temporary, output);
  console.log(`Updated ${packages.length} packages: ${data.totalDownloads} lifetime PyPI downloads; ${data.lastMonthDownloads} downloads in the last 30 days.`);
} catch (error) {
  console.error(`PyPI refresh failed; previous snapshot preserved. ${error.message}`);
  process.exitCode = 1;
}
