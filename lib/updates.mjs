import { XMLParser } from 'fast-xml-parser';
import config from './updates-config.json' with { type: 'json' };
import snapshot from './updates-snapshot.json' with { type: 'json' };
const parser = new XMLParser({ignoreAttributes:false,parseTagValue:false,processEntities:true});
const array = value => value == null ? [] : Array.isArray(value) ? value : [value];
const value = item => typeof item === 'object' ? item?.['#text'] || '' : item || '';
export const plain = input => String(input || '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|apos|lt|gt);/g, x => ({'&nbsp;':' ','&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>'}[x])).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Math.min(Number(n),0x10ffff))).replace(/\s+/g,' ').trim();
export const mentionsJonathan = text => /\bJonathan(?:\s+A\.?)?\s+Shulgach\b/i.test(plain(text));
export function safeNewsUrl(input, base) {
  try { const url=new URL(input,base); if(url.protocol!=='https:'||url.username||url.password||url.port||!config.allowedHosts.includes(url.hostname))return null;url.hash='';url.search='';return url.href; } catch{return null;}
}
export function publicationDate(input, now=new Date()) {
  const date = new Date(input); if(!Number.isFinite(date.getTime())||date>now||date.getUTCFullYear()<1990)return null;return date.toISOString().slice(0,10);
}
export function mergeNewest(...groups) {
  const merged=new Map();
  for(const item of groups.flat()) {const key=(item.doi || item.url).toLowerCase().replace(/\/$/,'');merged.set(key,item);}
  return [...merged.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title));
}
function articleText(html) {
  const body=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] || html;
  return plain(body.replace(/<(?:nav|footer|header|aside)\b[^>]*>[\s\S]*?<\/(?:nav|footer|header|aside)>/gi,' '));
}
export function newsFromArticle(html, candidate, now=new Date()) {
  const text=articleText(html);
  if(!mentionsJonathan(text))return null;
  // Reviewed original dates can resolve undated articles and CMS migration metadata.
  let date=publicationDate(candidate.verifiedDate,now);
  for(const script of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {const walk=node=>{if(!node||typeof node!=='object')return; if(node.datePublished&&!date)date=publicationDate(node.datePublished,now);for(const child of Object.values(node))if(typeof child==='object')array(child).forEach(walk);};walk(JSON.parse(script[1]));} catch {}
  }
  const meta=html.match(/<meta\b[^>]*(?:property|name)=["']article:published_time["'][^>]*content=["']([^"']+)/i)?.[1];
  const datedPath=candidate.url.match(/\/(20\d\d)\/(\d\d)\/(\d\d)-/);
  date ||= publicationDate(meta || (datedPath ? datedPath.slice(1).join('-') : candidate.date),now);
  const titleBody=html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] || html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html;
  const ogTag=[...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).find(tag=>/(?:property|name)=["']og:title["']/i.test(tag));
  const ogTitle=ogTag?.match(/content=["']([^"']*)/i)?.[1];
  const title=plain(candidate.title || titleBody.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || ogTitle || titleBody.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i)?.[1]).slice(0,240);
  const url=safeNewsUrl(candidate.url);
  if(!date||!title||!url||config.excludedUrls.includes(url))return null;
  return {date,outlet:candidate.outlet,title,headline:title,summary:'',url,kind:'News'};
}
async function getText(url, allowedHosts, redirects=0) {
  if(!allowedHosts.includes(new URL(url).hostname)||redirects>3)throw Error('Invalid source');
  const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'User-Agent':'JonathanShulgachPortfolio/1.0 (public research updates)'}});
  if(r.status>=300&&r.status<400) {const target=new URL(r.headers.get('location'),url).href;return getText(target,allowedHosts,redirects+1);}
  if(!r.ok)throw Error('Source unavailable: '+r.status);
  const text=await r.text();if(text.length>3000000)throw Error('Source too large');return text;
}
async function pool(items,limit,fn) {
  let index=0;const results=[];
  await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{while(index<items.length){const item=items[index++];try{results.push(await fn(item));}catch{}}}));
  return results.filter(Boolean);
}
export async function refreshNews() {
  const candidates=[...(config.articles || [])];const statuses=[];
  await Promise.all(config.feeds.map(async source=>{
    try {const xml=await getText(source.url,config.allowedHosts);const feed=parser.parse(xml);const items=array(feed.rss?.channel?.item);if(!items.length)throw Error('Empty feed');
      for(const item of items.slice(0,16)) {
        const url=safeNewsUrl(value(item.link),source.url);if(!url)continue;
        const content=plain(item['content:encoded'] || item.description);
        if(source.outlet==='PyData Pittsburgh'&&!mentionsJonathan(content+' '+item.title))continue;
        candidates.push({url,outlet:source.outlet,title:plain(item.title),date:item.pubDate});
      }statuses.push({source:source.outlet,ok:true});
    } catch {statuses.push({source:source.outlet,ok:false});}
  }));
  await Promise.all(config.indexes.map(async source=>{
    try{const html=await getText(source.url,config.allowedHosts);const links=[...html.matchAll(/href=["']([^"'#]+)["']/g)].map(m=>safeNewsUrl(m[1],source.url)).filter(url=>url&&/\/20\d\d\/\d\d\/\d\d-/.test(url));for(const url of [...new Set(links)].slice(0,16))candidates.push({url,outlet:source.outlet});statuses.push({source:source.outlet,ok:true});}catch{statuses.push({source:source.outlet,ok:false});}
  }));
  // Pinned article metadata wins when the same URL also appears in a feed.
  const unique=[...new Map(candidates.map(x=>[x.url,x]).reverse()).values()];
  const found=await pool(unique,8,async item=>newsFromArticle(await getText(item.url,config.allowedHosts),item));
  return {items:mergeNewest(snapshot.coverage,found).slice(0,40),statuses};
}
export function parsePublications(xml,now=new Date()) {
  const root=parser.parse(xml);if(!root.PubmedArticleSet)throw Error('Invalid publication response');
  return array(root.PubmedArticleSet.PubmedArticle).flatMap(record=>{
    const article=record.MedlineCitation?.Article;
    if(!article)return [];
    const authors=array(article.AuthorList?.Author);
    if(!authors.some(a=>String(a.LastName).toLowerCase()==='shulgach'&&/^Jonathan(?:\s|$)/i.test(String(a.ForeName))))return [];
    const types=array(article.PublicationTypeList?.PublicationType).map(value);
    if(types.some(t=>/retract|erratum/i.test(t)))return [];
    const dateNode=array(article.ArticleDate).find(d=>d['@_DateType']==='Electronic') || article.Journal?.JournalIssue?.PubDate;
    const year=value(dateNode?.Year); const rawMonth=value(dateNode?.Month);
    const month=/^\d+$/.test(rawMonth)?String(rawMonth).padStart(2,'0'):String(['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(String(rawMonth).slice(0,3))+1).padStart(2,'0');
    const day=String(value(dateNode?.Day)||'01').padStart(2,'0');
    const date=publicationDate(year+'-'+(rawMonth?month:'01')+'-'+day,now);
    const id=String(value(record.MedlineCitation.PMID));
    const doi=String(value(array(record.PubmedData?.ArticleIdList?.ArticleId).find(id=>id['@_IdType']==='doi'))).toLowerCase();
    const title=plain(typeof article.ArticleTitle==='object'?value(article.ArticleTitle):article.ArticleTitle);
    if(!date||!/^\d+$/.test(id)||!title)return [];
    return [{id,date,year:Number(year),title,doi,url:'https://pubmed.ncbi.nlm.nih.gov/'+id+'/',journal:plain(article.Journal?.Title),authors:authors.map(a=>plain([a.ForeName,a.LastName].filter(Boolean).join(' '))),type:types.includes('Letter')?'Letter':'Publication'}];
  });
}
export async function refreshPublications() {
  const host=['eutils.ncbi.nlm.nih.gov'];const params=new URLSearchParams({db:'pubmed',term:config.pubmedTerm,retmode:'json',sort:'pub_date',retmax:'50'});
  const search=JSON.parse(await getText('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?'+params,host));
  const ids=search.esearchresult?.idlist;if(!Array.isArray(ids))throw Error('Invalid search');
  if(!ids.length)return snapshot.publications;
  const xml=await getText('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&id='+ids.join(','),host);
  const items=parsePublications(xml);if(!items.length)throw Error('No matching author records');
  return mergeNewest(snapshot.publications,items);
}
export async function refreshUpdates() {
  const [news,pubs]=await Promise.allSettled([refreshNews(),refreshPublications()]);
  return {checkedAt:new Date().toISOString(),coverage:news.status==='fulfilled'?news.value.items:snapshot.coverage,publications:pubs.status==='fulfilled'?pubs.value:snapshot.publications,
    sources:news.status==='fulfilled'?news.value.statuses:config.feeds.map(x=>({source:x.outlet,ok:false})),publicationsOk:pubs.status==='fulfilled'};
}

