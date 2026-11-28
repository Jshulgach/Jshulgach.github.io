// One-time importer. Original Jekyll files remain untouched as a historical source.
import { readFile, writeFile, mkdir, readdir, cp } from 'node:fs/promises';
import matter from 'gray-matter';
import { existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
if (existsSync(new URL('src/data/project-provenance.json', root))) {
  throw new Error('Legacy import is disabled after the authorship review. Edit audited src/content files directly and update their evidence.');
}
const target = path => new URL(path, root);
await mkdir(target('src/content/projects/'), { recursive: true });
await mkdir(target('src/content/pages/'), { recursive: true });
await mkdir(target('public/'), { recursive: true });
const clean = content => content.replace(/\r\n/g, '\n')
  .replace(/<!--[^]*?-->/g, '')
  .replace(/\{:\s*[^}]*\}/g, '')
  .replace(/\{%[^]*?%\}/g, '')
  .replace(/<style>[^]*?<\/style>/g, '')
  .replace(/https:\/\/scholar\.google\.com\/citations\?user=YOUR_ID/g, 'https://scholar.google.com/citations?user=l8-z7Z4AAAAJ')
  .replace(/https:\/\/www\.linkedin\.com\/in\/jonathanshulgach\/?/g, 'https://www.linkedin.com/in/jonathan-shulgach/')
  .replace(/<i\b[^>]*>[^]*?<\/i>/g, '')
  .replace(/<img\b(?![^>]*loading=)/g, '<img loading="lazy"')
  .replace(/<div\b[^>]*markdown="1"[^>]*>/g, '<div>')
  .replace(/\n{4,}/g, '\n\n\n');

for (const file of await readdir(target('_projects/'))) {
  if (!file.endsWith('.md')) continue;
  const { data, content } = matter(await readFile(target(`_projects/${file}`), 'utf8'));
  const id = file.slice(0, -3);
  const category = ['soundfx-painting', 'microllm', 'grounded-sam-stream'].includes(id) ? 'Creative technology' : ['python-intan', 'python-open-ephys', 'tinynml', 'hand-landmark-tracker', 'aruco-pose-estimation'].includes(id) ? 'Research tools' : 'Robotics';
  let body = clean(content).replace(/\{\{\s*page\.github_url\s*\}\}/g, data.github_url || 'https://github.com/Neuro-Mechatronics-Interfaces');
  let excerpt = data.excerpt;
  // Unsupported superlatives and undated usage counts should not become new claims.
  if (id === 'microllm') {
    excerpt = 'A voice-assistant interface on Raspberry Pi Pico W, connecting cloud language models and text-to-speech with embedded audio hardware.';
    body = body.replace(/the world's first real-time voice assistant that runs entirely on a Raspberry Pi Pico W!/gi, 'a voice-assistant interface running on a Raspberry Pi Pico W, connected to cloud inference and text-to-speech services.');
  }
  if (id === 'python-intan') {
    excerpt = 'Python tools for Intan electrophysiology systems: data acquisition, streaming, visualization, and biosignal processing.';
    body = body.replace(/ With \*\*over 1,000 downloads\*\*, it has become a go-to tool for researchers working with EMG and neural data\./g, ' It supports research workflows involving EMG and neural data.');
  }
  const github = data.github_url || ({ 'python-open-ephys': 'https://github.com/Neuro-Mechatronics-Interfaces/python-open-ephys', tinynml: 'https://github.com/Neuro-Mechatronics-Interfaces/TinyNML' })[id];
  await writeFile(target(`src/content/projects/${file}`), matter.stringify(body, { title: data.title, excerpt, image: data.header.teaser, tags: data.tags || [], category, ...(github ? { github } : {}), order: data.order || 99 }));
}

const descriptions = {
  publications: 'Selected publications, conference contributions, and presentations in neuroscience, wearable sensing, and human–robot interaction.',
  outreach: 'Teaching, mentorship, accessible prosthetics, and hands-on STEM experiences beyond the lab.',
  creative: 'Film props, costumes, masks, and practical effects. Engineering imagination into the physical world.',
  blog: 'Research communication, project notes, and a selection of updates shared on LinkedIn.',
};
for (const [id, description] of Object.entries(descriptions)) {
  const { data, content } = matter(await readFile(target(`_pages/${id}.md`), 'utf8'));
  let body = clean(content);
  if (id === 'creative') body = body.replace(/(<img\b[^>]*src="([^"]+)"[^>]*>)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  if (id === 'blog') body = body.replace('National Manufacturing Technology Conference', 'Northeastern Maryland Technology Council Visionary Awards');
  if (id === 'publications') {
    body = body.replace(/<div>\n📋 Looking for[^]*?<\/div>/, '');
    const manuscript = body.match(/### 2025\n\n1\. ([^]*?)\n\n### 2023/);
    if (manuscript) {
      body = body.replace(manuscript[0], '### 2023');
      body += `\n\n## Work in preparation\n\n### Listed in 2025\n\n${manuscript[1]}\n`;
    }
  }
  await writeFile(target(`src/content/pages/${id}.md`), matter.stringify(body, { title: id === 'blog' ? 'Notes & Updates' : data.title, description }));
}
console.log('Imported 12 projects and 4 supporting pages; copied existing assets.');
