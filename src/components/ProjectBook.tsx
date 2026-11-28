import {useEffect,useRef,useState,type CSSProperties} from 'react';
export type BookProject={id:string;name:string;title:string;tagline:string;kind:string;category:string;role:string;repository:string;guide:string;note:string;image?:string;imageLabel?:string;demo?:string;mediaLabel?:string;accent:string};
import {projectPoster,projectMediaLabel} from '../lib/project-media';
type Props={projects:BookProject[]};
const categories=['All','Research tools','Robotics','Creative technology'];
export default function ProjectBook({projects}:Props){
 const [category,setCategory]=useState('All');
 const [view,setView]=useState<'book'|'grid'>('book');
 const [index,setIndex]=useState(0);
 const [media,setMedia]=useState<'primary'|'cover'|'image'>('primary');
 const [turn,setTurn]=useState<{project:BookProject;direction:number}|null>(null);
 const [ready,setReady]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const start=useRef<{x:number;y:number}|null>(null);
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const items=projects.filter(p=>category==='All'||p.category===category);
 const current=items[index]||items[0];
 useEffect(()=>{
  const video=videoRef.current;if(!video)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
  let visible=false;
  let wantsPlayback=['mini-arm','aruco-pose-estimation'].includes(current.id)&&!motion.matches&&!connection?.saveData;
  const sync=()=>{if(wantsPlayback&&visible&&!document.hidden)video.play().catch(()=>{});else video.pause();};
  const played=()=>{wantsPlayback=true;};
  const paused=()=>{if(visible&&!document.hidden)wantsPlayback=false;};
  const preference=()=>{if(motion.matches){wantsPlayback=false;sync();}};
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{visible=entry.isIntersecting;sync();}),{threshold:.05});
  observer.observe(video);document.addEventListener('visibilitychange',sync);video.addEventListener('play',played);video.addEventListener('pause',paused);motion.addEventListener('change',preference);
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);video.removeEventListener('play',played);video.removeEventListener('pause',paused);motion.removeEventListener('change',preference);video.pause();};
 },[current.id,media,view]);
 useEffect(()=>{setReady(true);return()=>{if(timer.current)clearTimeout(timer.current);};},[]);
 function changeCategory(value:string){if(timer.current)clearTimeout(timer.current);setCategory(value);setIndex(0);setMedia('primary');setTurn(null);}
 function move(direction:number){
  if(turn||index+direction<0||index+direction>=items.length)return;
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){setTurn({project:current,direction});timer.current=setTimeout(()=>setTurn(null),620);}
  setIndex(index+direction);setMedia('primary');
 }
 return <div className="project-catalog demo-first-catalog">
  <div className="catalog-toolbar"><div className="catalog-filters" role="group" aria-label="Filter projects">{categories.map(value=><button key={value} type="button" aria-pressed={category===value} onClick={()=>changeCategory(value)}>{value}</button>)}</div><div className="catalog-views" role="group" aria-label="Project view"><button type="button" aria-pressed={view==='book'} onClick={()=>{setView('book');setTurn(null);}}>Flipbook</button><button type="button" aria-pressed={view==='grid'} onClick={()=>{setView('grid');setTurn(null);}}>Grid</button></div></div>
  {view==='book'?<>
   <section className="project-book demo-first-book" aria-label="Interactive project flipbook" tabIndex={0}
    onKeyDown={e=>{if((e.target as HTMLElement).closest('input,video,button,a,summary'))return;if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}}}
    onPointerDown={e=>{if((e.target as HTMLElement).closest('button,a,video,summary'))return;start.current={x:e.clientX,y:e.clientY};}}
    onPointerUp={e=>{if(start.current){const dx=e.clientX-start.current.x,dy=e.clientY-start.current.y;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);}start.current=null;}}
    onPointerCancel={()=>{start.current=null;}}>
    <div className="book-page book-info" style={{'--project-accent':current.accent} as CSSProperties}>
     <div className="book-index"><span>{String(index+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span><span>{current.kind}</span></div>
     <img draggable={false} className="book-mark" src={'/project-icons/'+current.id+'.svg'} alt="" width="44" height="44"/>
     <h2><a href={'/projects/'+current.id+'/'}>{current.name}</a></h2>
     <p className="book-tagline">{current.tagline}</p>
     <div className="book-links"><a className="pill" href={'/projects/'+current.id+'/'}>Explore ↗</a><a href={current.repository}>GitHub ↗</a></div>
     <details className="book-context"><summary>My role & credits</summary><p>{current.role}</p><p>{current.note}</p></details>
    </div>
    <div className="book-page book-visual">
     <p className="book-mobile-title">{current.name}</p>
     <div className="book-media-tabs" role="group" aria-label={'Media for '+current.name}>
      <button type="button" aria-pressed={media==='primary'} onClick={()=>setMedia('primary')}>{current.demo?'Demo':'Project image'}</button>
      {current.demo&&current.image&&<button type="button" aria-pressed={media==='image'} onClick={()=>setMedia('image')}>Image</button>}
      {(current.demo||current.image)&&<button type="button" aria-pressed={media==='cover'} onClick={()=>setMedia('cover')}>Artwork</button>}
     </div>
     <div className="book-media">
      {media==='primary'&&current.demo?<video ref={videoRef} key={current.id} controls playsInline muted loop preload="none" poster={projectPoster(current)} aria-label={current.mediaLabel}><source src={'/demos/'+current.demo+'.mp4'} type="video/mp4"/></video>:<img draggable={false} src={media==='cover'?'/project-art/'+current.id+'-scene.svg':media==='image'&&current.image?current.image:projectPoster(current)} alt={media==='cover'?current.name+' original project illustration':(current.imageLabel||projectMediaLabel(current))+' — '+current.name} width="1200" height="630"/>}
     </div>
     <p className="book-media-caption">{media==='cover'?'Original project illustration':media==='image'?(current.imageLabel||'Repository image'):projectMediaLabel(current)}</p>
    </div>
    {turn&&<div className={'turning-leaf '+(turn.direction<0?'turn-back':'')} aria-hidden="true"><div className="leaf-front"><img draggable={false} src={projectPoster(turn.project)} alt=""/></div><div className="leaf-back"><img draggable={false} src={projectPoster(current)} alt=""/></div></div>}
   </section>
   <div className="book-controls"><button type="button" onClick={()=>move(-1)} disabled={!ready||index===0||!!turn} aria-label="Previous project">← Previous</button><p aria-live="polite" aria-atomic="true">{current.name} · {index+1} of {items.length}</p><button type="button" onClick={()=>move(1)} disabled={!ready||index===items.length-1||!!turn} aria-label="Next project">Next →</button></div>
  </>:<div className="identity-grid" aria-label="Project grid">{items.map(project=><article className="identity-card" key={project.id}><a href={'/projects/'+project.id+'/'}><img draggable={false} src={projectPoster(project)} alt={projectMediaLabel(project)+' — '+project.name} width="1200" height="630" loading="lazy"/></a><div><h2><a href={'/projects/'+project.id+'/'}>{project.name} ↗</a></h2><p>{projectMediaLabel(project)}</p></div></article>)}</div>}
 </div>;
}

