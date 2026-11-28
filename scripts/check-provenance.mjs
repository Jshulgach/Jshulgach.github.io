import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import matter from 'gray-matter';
const root = new URL('../', import.meta.url);
const projects = JSON.parse(await readFile(new URL('src/data/project-provenance.json', root), 'utf8')).projects;
const demos = JSON.parse(await readFile(new URL('src/data/demo-provenance.json', root), 'utf8'));
for (const file of await readdir(new URL('src/content/projects/', root))) {
  if (!file.endsWith('.md')) continue;
  const id = file.slice(0, -3);
  const { data } = matter(await readFile(new URL(`src/content/projects/${file}`, root), 'utf8'));
  const source = projects[id];
  if (!source || source.repository !== data.github || !source.contribution || !source.sources.length || source.image !== (data.image ?? null)) throw new Error(`Project attribution missing or inconsistent: ${id}`);
}
const ids = new Set(demos.map(item => item.id));
for (const demo of demos) {
  if (!demo.evidenceUrl || !demo.context || !demo.repo) throw new Error(`Missing demo source: ${demo.id}`);
  const bytes = await readFile(new URL(demo.source, root));
  const sha = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  if (sha !== demo.sha) throw new Error(`Source bytes changed for demo: ${demo.id}`);
  if (demo.kind === 'local-recording') {
    const manifest = await readFile(new URL(demo.sourceManifest, root));
    if (createHash('sha256').update(manifest).digest('hex') !== demo.manifestSha256) throw new Error(`Recording manifest changed: ${demo.id}`);
    if (JSON.parse(manifest).annotated_video_sha256 !== createHash('sha256').update(bytes).digest('hex')) throw new Error(`Recording differs from verified run: ${demo.id}`);
  }
  if (demo.kind === 'local-render') {
    if (!demo.sourceManifest || !demo.manifestSha256) throw new Error(`Missing local render manifest: ${demo.id}`);
    const manifest = await readFile(new URL(demo.sourceManifest, root));
    if (createHash('sha256').update(manifest).digest('hex') !== demo.manifestSha256) throw new Error(`Render manifest changed: ${demo.id}`);
    const record = JSON.parse(manifest);
    if (!record.inputSha256 || !record.rendererSha256 || !record.credits?.length || !record.localSourceNote) throw new Error(`Incomplete render provenance: ${demo.id}`);
    if (record.type === 'offline-urdf-animation') {
      for (const [file, expected] of [[record.rendererPath,record.rendererSha256],[record.trajectoryPath,record.trajectorySha256],[record.scenePath,record.inputSha256],[record.urdfPath,record.urdfSha256],[record.helperPath,record.transformHelperSha256]]) {
        if (!file || createHash('sha256').update(await readFile(new URL(file,root))).digest('hex') !== expected) throw new Error(`Animation input changed: ${file}`);
      }
      if (createHash('sha256').update(bytes).digest('hex') !== record.videoSha256 || !record.validation.limitsPassed || !record.validation.velocityPassed || !record.validation.loopClosed) throw new Error(`Animation validation failed: ${demo.id}`);
    }
  }
}
for (const file of await readdir(new URL('public/demos/', root))) {
  if (/\.(mp4|jpg)$/.test(file) && !ids.has(file.replace(/\.(mp4|jpg)$/, ''))) throw new Error(`Unreviewed published demo file: ${file}`);
}
const figure = JSON.parse(await readFile(new URL('audit/research-figure-2026-11-17.json', root), 'utf8'));
const figureBytes = await readFile(new URL(figure.localSource, root));
const figureBlob = createHash('sha1').update(`blob ${figureBytes.length}\0`).update(figureBytes).digest('hex');
if (figureBlob !== figure.gitBlob) throw new Error('Research figure source bytes changed');
const figureOutput = await readFile(new URL(figure.output, root));
if (createHash('sha256').update(figureOutput).digest('hex') !== figure.outputSha256) throw new Error('Research figure output changed');
console.log('Verified the repository research figure and its web derivative.');
const poseEvidence = JSON.parse(await readFile(new URL('audit/aruco-coordinate-feature-2026-11-17.json', root), 'utf8'));
const poseBytes = await readFile(new URL(poseEvidence.localFile, root));
const poseBlob = createHash('sha1').update(`blob ${poseBytes.length}\0`).update(poseBytes).digest('hex');
if (poseBlob !== poseEvidence.gitBlob) throw new Error('ArUco synthetic validation source changed');
const robotEvidence = JSON.parse(await readFile(new URL('audit/mini-arm-render-2026-11-24.json', root), 'utf8'));
for (const [file,expected] of [[robotEvidence.image,robotEvidence.imageSha256],[robotEvidence.manifest,robotEvidence.manifestSha256],['scripts/render-miniarm-cinematic.py',robotEvidence.rendererSha256]]) {
  if (createHash('sha256').update(await readFile(new URL(file,root))).digest('hex') !== expected) throw new Error(`Mini-Arm render source changed: ${file}`);
}
console.log('Verified Mini-Arm cinematic render, reconstruction manifest, and renderer.');
for (const file of robotEvidence.assemblySources ?? []) {
  if (createHash('sha256').update(await readFile(new URL(file.path,root))).digest('hex') !== file.sha256) throw new Error(`Mini-Arm assembly source changed: ${file.path}`);
}
console.log(`Verified attribution for ${Object.keys(projects).length} projects and source hashes for ${ids.size} demos, including local render manifests.`);
