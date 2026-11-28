import {readFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const rows=JSON.parse(await readFile(new URL('src/data/project-presentation.json',root),'utf8'));
const projects=JSON.parse(await readFile(new URL('src/data/project-provenance.json',root),'utf8')).projects;
const demos=JSON.parse(await readFile(new URL('src/data/demo-provenance.json',root),'utf8'));
const audit=JSON.parse(await readFile(new URL('audit/project-presentation-2026-11-17.json',root),'utf8'));
if(rows.length!==Object.keys(projects).length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Project identity coverage is incomplete');
const icons=new Set();
for(const row of rows){
 const p=projects[row.id];const evidence=audit.portfolio.find(p=>p.id===row.id);
 if(!p||p.repository!==row.repository||p.role!==row.role||row.readmeSha!==evidence?.readmeSha||row.source!==evidence?.readmeUrl)throw Error('Presentation attribution mismatch: '+row.id);
 if(row.demo&&!demos.some(d=>d.id===row.demo))throw Error('Unreviewed demo: '+row.id);
 if(!row.setup?.length||!row.guide.startsWith('https://')||row.tagline.length>90)throw Error('Incomplete project presentation: '+row.id);
 for(const file of ['project-art/'+row.id+'.svg','project-art/'+row.id+'-scene.svg','project-art/'+row.id+'.png','project-icons/'+row.id+'.svg'])await access(new URL('public/'+file,root));
 const icon=await readFile(new URL('public/project-icons/'+row.id+'.svg',root));icons.add(createHash('sha256').update(icon).digest('hex'));
}
if(icons.size!==rows.length)throw Error('Project icons must be distinct');
console.log('Verified '+rows.length+' distinct project identities, assets, source attribution, guides, and demo mappings.');

