// Build web-friendly copies of existing portfolio footage. Originals are preserved.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile, readFile, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const root = new URL('../', import.meta.url);
const output = new URL('public/demos/', root);
await mkdir(output, { recursive: true });
const sources = JSON.parse(await readFile(new URL('src/data/demo-provenance.json', root), 'utf8'));
for (const source of sources) {
  const input = fileURLToPath(new URL(source.source, root));
  const bytes = await readFile(input);
  const sha = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  if (sha !== source.sha) throw new Error(`Demo provenance mismatch: ${source.id}`);
  if (source.kind === 'local-render') {
    const manifest = new URL(source.sourceManifest, root);
    if (createHash('sha256').update(await readFile(manifest)).digest('hex') !== source.manifestSha256) throw new Error(`Render manifest mismatch: ${source.id}`);
    await copyFile(manifest, new URL(`${source.id.replace('-replay', '')}-provenance.json`, output));
  }
  const video = fileURLToPath(new URL(`${source.id}.mp4`, output));
  const poster = fileURLToPath(new URL(`${source.id}.jpg`, output));
  const shared = ['-y', '-ss', '0', '-i', input];
  execFileSync(ffmpeg, [...shared, '-t', String(source.maximumDurationSeconds), '-an', '-vf', 'scale=1280:720:force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1,fps=24', '-c:v', 'libx264', '-preset', 'medium', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video], { stdio: 'ignore', windowsHide: true });
  execFileSync(ffmpeg, [...shared, '-frames:v', '1', '-vf', 'scale=1280:720:force_original_aspect_ratio=decrease', '-q:v', '3', poster], { stdio: 'ignore', windowsHide: true });
  console.log(`Prepared ${source.id}`);
}
await writeFile(new URL('sources.json', output), JSON.stringify(sources.map(source => ({ ...source, startSeconds: 0, audio: false })), null, 2));
