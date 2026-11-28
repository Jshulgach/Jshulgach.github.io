import config from '../../lib/updates-config.json';
type Story={date:string;url:string;headline:string;title:string;outlet:string;kind:string};
type Paper={date:string;year:number;title:string;url:string;journal:string;authors:string[];doi:string;type:string};
const allowedNews=config.allowedHosts;
function safeLink(raw:string,hosts:string[]){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&hosts.includes(u.hostname)?u.href:null;}catch{return null;}}
function el(tag:string,text?:string){const node=document.createElement(tag);if(text)node.textContent=text;return node;}
function link(text:string,url:string){const node=el('a',text) as HTMLAnchorElement;node.href=url;return node;}
const targets=document.querySelector('[data-live-news], [data-publication-list], [data-news-list]');
if(targets){
  fetch('/api/updates/',{signal:AbortSignal.timeout(15000)}).then(async response=>{if(!response.ok)throw Error();return response.json();}).then(data=>{
    const coverage=(Array.isArray(data.coverage)?data.coverage:[]).filter((s:Story)=>typeof s.title==='string'&&typeof s.headline==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.date)&&safeLink(s.url,allowedNews)).sort((a:Story,b:Story)=>b.date.localeCompare(a.date));
    const papers=(Array.isArray(data.publications)?data.publications:[]).filter((p:Paper)=>typeof p.title==='string'&&Array.isArray(p.authors)&&safeLink(p.url,['pubmed.ncbi.nlm.nih.gov'])).sort((a:Paper,b:Paper)=>b.date.localeCompare(a.date));
    const latest=coverage[0];
    if(latest)document.querySelectorAll<HTMLElement>('[data-live-news]').forEach(block=>{
      const title=block.querySelector<HTMLAnchorElement>('[data-news-title]');if(title){title.textContent=latest.headline+' ↗';title.href=latest.url;}
      const date=block.querySelector<HTMLTimeElement>('[data-news-date]');if(date){date.dateTime=latest.date;date.textContent=new Date(latest.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});}
    });
    if(coverage.length)document.querySelectorAll('[data-more-news]').forEach(list=>{
      const fragment=document.createDocumentFragment();
      coverage.filter((story:Story)=>story.outlet!==latest?.outlet).slice(0,2).forEach((story:Story)=>{const item=el('li');const date=el('time',new Date(story.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}));date.setAttribute('datetime',story.date);item.append(date,link(story.headline+' ↗',story.url));fragment.append(item);});
      list.replaceChildren(fragment);
    });
    if(coverage.length)document.querySelectorAll('[data-news-list]').forEach(list=>{
      const fragment=document.createDocumentFragment();
      coverage.forEach((story:Story)=>{const row=el('article');row.className='news-story';const meta=el('div');meta.append(el('p',story.outlet));const date=el('time',new Date(story.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}));date.setAttribute('datetime',story.date);meta.append(date);const content=el('div');const title=el('h2');title.append(link(story.headline+' ↗',story.url));content.append(title);row.append(meta,content);fragment.append(row);});list.replaceChildren(fragment);
    });
    if(papers.length){
      document.querySelectorAll('[data-latest-paper]').forEach(block=>{const p=papers[0];const title=block.querySelector<HTMLAnchorElement>('[data-paper-title]');if(title){title.textContent=p.title+' ↗';title.href=p.url;}const year=block.querySelector('[data-paper-year]');if(year)year.textContent=String(p.year);});
      document.querySelectorAll('[data-publication-list]').forEach(list=>{const fragment=document.createDocumentFragment();papers.forEach((p:Paper)=>{const row=el('article');row.className='publication-item';const year=el('div',String(p.year));const content=el('div');const title=el('h2');title.append(link(p.title+' ↗',p.url));const details=el('details');details.append(el('summary','Authors & citation'),el('p',p.authors.join(', ')));const doi=p.doi&&/^10\.\d{4,9}\/\S+$/.test(p.doi)?'https://doi.org/'+encodeURI(p.doi):p.url;details.append(link('DOI / publication record ↗',doi));content.append(title,el('p',p.journal+' · '+p.type),details);row.append(year,content);fragment.append(row);});list.replaceChildren(fragment);});
    }
    if(typeof data.checkedAt==='string'&&!isNaN(Date.parse(data.checkedAt)))document.querySelectorAll('[data-updates-status]').forEach(node=>{node.textContent='Checked '+new Date(data.checkedAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+(data.publicationsOk?'':'; showing saved publications')+'.';});
  }).catch(()=>{/* Keep the complete server-rendered snapshot when a source is unavailable. */});
}

