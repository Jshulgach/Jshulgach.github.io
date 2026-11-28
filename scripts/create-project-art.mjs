import {readFile,mkdir,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const projects=JSON.parse(await readFile(new URL('../src/data/project-presentation.json',import.meta.url),'utf8'));
const marks={
exo:'<path d="M16 56V29q0-5 4-5t4 5V15q0-5 4-5t4 5V8q0-5 4-5t4 5v9q0-5 4-5t4 5v17l5-9q3-4 6-1t0 8L47 53v7H23v-4Z"/><path d="M24 30v12m8-24v23m8-17v18M22 48h23M30 48v9m10-9v9"/>',
signal:'<rect x="10" y="10" width="44" height="44" rx="8"/><path d="M3 32h12l5-12 7 25 7-30 6 18 4-6 5 5h12M22 3v7m10-7v7m10-7v7M22 54v7m10-7v7m10-7v7"/>',
arm:'<path d="M10 58h43M18 58v-9h25v9M29 48 18 30l17-18 15 10M50 22l7-7m-7 7 7 5"/><circle cx="18" cy="30" r="5"/><circle cx="35" cy="12" r="5"/><circle cx="30" cy="47" r="5"/><path d="m22 30 10 13M23 28l12-12"/>',
neural:'<rect x="11" y="11" width="42" height="42" rx="7"/><path d="M22 3v8m10-8v8m10-8v8M22 53v8m10-8v8m10-8v8M3 22h8m-8 10h8m-8 10h8m42-20h8m-8 10h8m-8 10h8M23 24l18 8-18 8m0-16v16m0-8h18"/><circle cx="23" cy="24" r="3"/><circle cx="41" cy="32" r="3"/><circle cx="23" cy="40" r="3"/>',
hand:'<path d="m14 53-6-17 9 7-3-22 9 19-1-29 8 29 4-33 3 33 11-25-5 29 12-13-9 22Z"/><g fill="currentColor" stroke="none"><circle cx="8" cy="36" r="2"/><circle cx="14" cy="21" r="2"/><circle cx="22" cy="11" r="2"/><circle cx="34" cy="7" r="2"/><circle cx="48" cy="15" r="2"/><circle cx="55" cy="31" r="2"/><circle cx="14" cy="53" r="2"/><circle cx="30" cy="40" r="2"/><circle cx="46" cy="53" r="2"/></g>',
marker:'<path d="M4 20V5h15m26 0h15v15M4 44v15h15m26 0h15V44"/><rect x="14" y="14" width="12" height="12"/><rect x="38" y="14" width="12" height="12"/><rect x="14" y="38" width="12" height="12"/><path d="M38 38h6v6h6v6H38ZM28 32h8M32 28v8"/><path d="m26 26 6 6 6-6m-6 6v9"/>',
voice:'<rect x="7" y="23" width="28" height="31" rx="5"/><path d="M12 17h18M12 60h18M1 31h6m-6 9h6m-6 9h6M35 31h5m-5 9h5m-5 9h5M43 10q0-7 7-7t7 7v9q0 7-7 7t-7-7ZM38 18q0 14 12 14t12-14M50 32v9m-6 0h12"/><path d="m14 38 5-6-1 11 6-6"/>',
stream:'<path d="M3 17h8l5-9 6 20 6-12h8m-33 16h9l5-6 6 15 5-9h8m-33 16h9l6-10 5 16 5-6h8"/><ellipse cx="49" cy="14" rx="10" ry="5"/><path d="M39 14v34q0 5 10 5t10-5V14M39 25q0 5 10 5t10-5M39 36q0 5 10 5t10-5"/>',
dual:'<path d="M6 58h52M16 58V44L8 28l13-13 9 11M48 58V44l8-16-13-13-9 11M29 25l-4 6m4-6 5 4M35 25l4 6m-4-6-5 4"/><circle cx="8" cy="28" r="4"/><circle cx="21" cy="15" r="4"/><circle cx="43" cy="15" r="4"/><circle cx="56" cy="28" r="4"/><circle cx="16" cy="44" r="4"/><circle cx="48" cy="44" r="4"/>',
search:'<path d="M3 19V7h13m32 0h13v12M3 45v12h13m32 0h13V45"/><rect x="13" y="17" width="24" height="24" rx="2"/><path d="M8 50h27"/><circle cx="44" cy="35" r="10"/><path d="m51 42 9 10M23 23v12m-6-6h12"/>',
desktop:'<path d="M3 58h58M10 58v-9h37v9M27 49 17 32 34 13l19 11M53 24l6-7m-6 7 6 7"/><circle cx="17" cy="32" r="6"/><circle cx="34" cy="13" r="6"/><path d="M23 31 34 20M27 47l-6-14M4 7h14M4 7v14m0 18v8h8"/>',
painting:'<rect x="5" y="7" width="40" height="50" rx="2"/><path d="M11 13h28v38H11ZM12 41l9-11 8 6 9-12"/><circle cx="21" cy="22" r="3"/><path d="M51 25q7 7 0 14m5-19q13 12 0 24M47 30v4"/>'
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
await mkdir('public/project-art',{recursive:true});await mkdir('public/project-icons',{recursive:true});
for(const [i,p] of projects.entries()){
 const glyph='<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+marks[p.mark]+'</g>';
 const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" style="color:'+p.accent+'"><title>'+esc(p.name)+' project mark</title>'+glyph+'</svg>';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><title>${esc(p.name)} — project identity</title><desc>Original conceptual identity artwork, not a product screenshot or engineering drawing.</desc><defs><pattern id="grid" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M42 0H0V42" fill="none" stroke="${p.accent}" stroke-opacity=".09"/></pattern><radialGradient id="a"><stop stop-color="${p.accent}" stop-opacity=".18"/><stop offset="1" stop-color="#03070b" stop-opacity="0"/></radialGradient><filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter></defs><rect width="1200" height="630" fill="#03070b"/><rect width="1200" height="630" fill="url(#grid)"/><ellipse cx="930" cy="280" rx="360" ry="340" fill="url(#a)"/><path d="M24 110V24h92M1084 24h92v86M24 520v86h92m968 0h92v-86" fill="none" stroke="${p.accent}" stroke-width="2" opacity=".7"/><path d="M626 430h80l55-55h365M715 465h95l40-40h276" fill="none" stroke="${p.accent}" stroke-opacity=".25"/><g style="color:${p.accent}" transform="translate(812 135) scale(4.6)"><g opacity=".5" filter="url(#glow)">${glyph}</g>${glyph}</g><g font-family="Segoe UI,Arial,sans-serif"><text x="64" y="103" fill="${p.accent}" font-size="16" letter-spacing="5">JONATHAN SHULGACH / PROJECT ${String(i+1).padStart(2,'0')}</text><text x="64" y="239" fill="#effaff" font-size="${p.name.length>17?56:68}" font-weight="600" letter-spacing="-2">${esc(p.name)}</text><text x="68" y="291" fill="#a4bdca" font-size="25">${esc(p.tagline)}</text><text x="66" y="548" fill="${p.accent}" font-size="17" letter-spacing="3">${esc(p.kind.toUpperCase())}</text><text x="1130" y="550" text-anchor="end" fill="#6e94a6" font-size="16" letter-spacing="2">OPEN PROJECT ↗</text></g></svg>`;
 await writeFile('public/project-icons/'+p.id+'.svg',icon);
 await writeFile('public/project-art/'+p.id+'.svg',svg);
 const scene=svg.replace(/<g font-family="Segoe UI,Arial,sans-serif">[\s\S]*<\/g><\/svg>$/,'</svg>').replace('translate(812 135) scale(4.6)','translate(405 100) scale(6.5)').replace('cx="930"','cx="600"');
 await writeFile('public/project-art/'+p.id+'-scene.svg',scene);
 await sharp(Buffer.from(svg)).png().toFile('public/project-art/'+p.id+'.png');
}
console.log('Created '+projects.length+' original project icons, vector covers, and social PNGs.');

