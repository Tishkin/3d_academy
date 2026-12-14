import { useState, type ReactNode } from 'react';
import type { Resource } from '../model/course';
import { download,templates,videoInfo } from '../model/tools';
import { useProgress } from '../model/useProgress';
export const Bar=({n,max}:{n:number;max:number})=><div className="bar" role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={max}><span style={{width:`${max?Math.min(100,Math.max(0,n/max*100)):0}%`}}/></div>;
export const LinkButton=({to,children,primary=false}:{to:string;children:ReactNode;primary?:boolean})=><a href={`#${to}`} className={`btn ${primary?'':'secondary'}`}>{children}</a>;
export const Chip=({children,kind=''}:{children:ReactNode;kind?:string})=><span className={`chip ${kind}`}>{children}</span>;
export const Head=({tag,title,children}:{tag:string;title:string;children?:ReactNode})=><header className="lesson-head"><div className="eyebrow">{tag}</div><h1>{title}</h1>{children&&<p className="muted">{children}</p>}</header>;
export function ResourceCard({resource,embed=false}:{resource:Resource;embed?:boolean}){
 const [playing,setPlaying]=useState(false),v=videoInfo(resource.url);let url:string;try{const u=new URL(resource.url);if(u.protocol!=='https:')return null;url=u.href;}catch{return null;}
 return <div className="resource" style={{display:'block'}}>{embed&&v&&(playing?<iframe className="video" src={v.src} title={resource.label} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button className="video-cover" onClick={()=>setPlaying(true)}><span>▶</span><small>Загрузить видео {v.platform}</small></button>)}<a href={url} target="_blank" rel="noopener noreferrer">{v?'▶':'↗'} {resource.label}</a><div className="type">{new URL(url).hostname} · открыть в новой вкладке</div></div>;
}
export function Copy({value}:{value:string}){const {notify}=useProgress();return <button className="btn secondary tiny" onClick={async()=>{try{await navigator.clipboard.writeText(value);notify('Промпт скопирован')}catch{notify('Буфер обмена недоступен. Выдели и скопируй текст вручную.')}}}>Копировать промпт</button>}
export function Templates(){return <div className="callout"><b>Шаблоны учёта мастерской</b><p>Пустые CSV-таблицы для Excel и Google Sheets.</p><div className="row">{templates.map(([key,title,cols])=><button key={key} className="btn secondary tiny" onClick={()=>download(`${key}.csv`,'\ufeff'+cols.join(';')+'\r\n','text/csv;charset=utf-8')}>{title} ↓</button>)}</div></div>}
