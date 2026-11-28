import {writeFile} from 'node:fs/promises';
import {refreshUpdates} from '../lib/updates.mjs';
const result=await refreshUpdates();
await writeFile(new URL('../lib/updates-snapshot.json',import.meta.url),JSON.stringify({checkedAt:result.checkedAt,coverage:result.coverage,publications:result.publications},null,2)+'\n');
console.log(JSON.stringify({coverage:result.coverage.length,publications:result.publications.length,sources:result.sources,publicationsOk:result.publicationsOk}));

