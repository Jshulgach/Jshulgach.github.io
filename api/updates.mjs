import { refreshUpdates, mergeNewest } from '../lib/updates.mjs';
let previous; let checkedAt=0;
export default async function handler(req,res) {
  if(req.method!=='GET'&&req.method!=='HEAD'){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
  try {
    if(!previous||Date.now()-checkedAt>(previous?.publicationsOk && previous?.sources.every(x=>x.ok)?21600000:300000)){const next=await refreshUpdates(); next.coverage=mergeNewest(previous?.coverage||[],next.coverage); next.publications=mergeNewest(previous?.publications||[],next.publications); previous=next;checkedAt=Date.now();}
    const partial=!previous.publicationsOk||previous.sources.some(x=>!x.ok);
    res.setHeader('Cache-Control','public, max-age=60, s-maxage='+(partial?300:21600)+', stale-while-revalidate=86400');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options','nosniff');
    return res.status(200).send(req.method==='HEAD'?'':JSON.stringify(previous));
  }catch{res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'Updates temporarily unavailable'});}
}

