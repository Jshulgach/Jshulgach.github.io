import { readdir, readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../dist/', import.meta.url));
async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(target)); else if (entry.name.endsWith('.html')) files.push(target);
  }
  return files;
}
const failures = [];
const pages = await walk(root);
for (const page of pages) {
  const html = await readFile(page, 'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const href = match[1];
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const url = new URL(href, 'https://local.test');
    const pathname = decodeURIComponent(url.pathname);
    const local = path.join(root, pathname.endsWith('/') ? pathname + 'index.html' : pathname);
    try { await access(local); } catch { failures.push(`${path.relative(root, page)} → ${href}`); }
  }
  if (/YOUR_ID|\{%|\{\{\s*page\.|\{:\s*\./.test(html)) failures.push(`${path.relative(root, page)} contains a migration placeholder`);
}
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(`Verified internal page and asset targets across ${pages.length} built HTML pages.`);
