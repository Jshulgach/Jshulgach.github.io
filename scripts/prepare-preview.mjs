import {mkdir,mkdtemp,cp,writeFile,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
await mkdir(path.join(root,'tmp'),{recursive:true});
const stage=await mkdtemp(path.join(root,'tmp','portfolio-live-'));
await cp(path.join(root,'dist'),stage,{recursive:true});
for(const folder of ['api','lib'])await cp(path.join(root,folder),path.join(stage,folder),{recursive:true});
const source=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const dependencies={'fast-xml-parser':source.dependencies['fast-xml-parser'].replace(/^[^\d]*/,'')};
await writeFile(path.join(stage,'package.json'),JSON.stringify({private:true,type:'module',engines:{node:'24.x'},dependencies},null,2));
await writeFile(path.join(stage,'vercel.json'),JSON.stringify({cleanUrls:true,trailingSlash:true,functions:{'api/updates.mjs':{maxDuration:60}},crons:[{path:'/api/updates/',schedule:'17 11 * * *'}],headers:[{source:'/(.*)',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]}]},null,2));
console.log(stage);

