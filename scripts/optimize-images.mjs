// Optimize the images actually referenced by the Astro site. Originals stay in assets/.
import { readdir, readFile, writeFile, mkdir, cp, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const root = new URL('../', import.meta.url);
async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) files.push(...await walk(path)); else files.push(path);
  }
  return files;
}
await mkdir(new URL('public/media/', root), { recursive: true });
await mkdir(new URL('public/assets/docs/', root), { recursive: true });
await mkdir(new URL('public/assets/img/', root), { recursive: true });
await cp(new URL('assets/docs/', root), new URL('public/assets/docs/', root), { recursive: true });
await cp(new URL('assets/img/favicon.svg', root), new URL('public/assets/img/favicon.svg', root));
const mapping = new Map();
for (const file of await walk(new URL('src/', root))) {
  if (!/\.(astro|md|ts)$/.test(file.pathname)) continue;
  let source = await readFile(file, 'utf8');
  // Existing image paths may contain spaces; stop at a quote or Markdown delimiter.
  const paths = [...new Set(source.match(/\/assets\/img\/[^"'<>\n)]+?\.(?:png|jpg|jpeg|gif|PNG)/g) || [])];
  for (const path of paths) {
    if (!mapping.has(path)) {
      const name = `${createHash('sha256').update(path).digest('hex').slice(0,12)}${path.endsWith('.gif') ? '.gif' : '.webp'}`;
      if (path.endsWith('.gif')) {
        await cp(new URL('.' + path, root), new URL(`public/media/${name}`, root));
      } else {
        await sharp(fileURLToPath(new URL('.' + path, root))).rotate().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 82, effort: 4 }).toFile(fileURLToPath(new URL(`public/media/${name}`, root)));
      }
      mapping.set(path, `/media/${name}`);
    }
    source = source.replaceAll(path, mapping.get(path));
  }
  await writeFile(file, source);
}
console.log(`Optimized ${mapping.size} referenced images. Originals preserved in assets/.`);
const sourceFiles = await walk(new URL('src/', root));
const allSource = (await Promise.all(sourceFiles.filter(file => /\.(astro|md|ts)$/.test(file.pathname)).map(file => readFile(file, 'utf8')))).join('\n');
for (const entry of await readdir(new URL('public/media/', root))) {
  if (!allSource.includes(`/media/${entry}`)) await unlink(new URL(`public/media/${entry}`, root));
}
