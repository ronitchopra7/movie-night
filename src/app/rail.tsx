import {memo,useId,useState,type ReactNode} from 'react'
import {catalog,picks,formats} from '../data/library'
import {channels,canadian,usa} from '../lib/canada'
import {defaults,groups,values,avoid,hasTaste,type Taste,type Filters,type Group} from '../lib/preferences'
import {I,type Icon} from './icons'
export const options=groups.map(k=>Array.from(new Set([
 ...(k==='platform'?Object.keys({...channels,...usa}):k==='format'?formats:[]),...picks.flatMap(x=>values(x,k)),
 ...(['genre','exclude'].includes(k)?['Horror','Adventure','Animation','Sports','RPG','Strategy','Supernatural','Music','Crime','History','Family','War','Western','Puzzle','Racing','Shooter']:[]),
 ...(k==='exclude'?avoid:[]),
 ...(k==='edition'?['Translated','Graphic Novel']:[])
])))
type Apply=(patch:Partial<Filters>)=>void
const flip=<T,>(a:T[],v:T)=>a.includes(v)?a.filter(k=>k!==v):[...a,v]
function selected(f:Filters){
 const items:{text:string;patch:Partial<Filters>}[]=[]
 for(const k of groups)for(const v of f[k])items.push({text:k==='exclude'?'− '+v:v,patch:{[k]:flip(f[k],v)}})
 for(const i of f.seeds)items.push({text:catalog[i]?.title||'Favourite',patch:{seeds:flip(f.seeds,i)}})
 if(f.free)items.push({text:'Free / Included',patch:{free:false}})
 if(f.status)items.push({text:f.status,patch:{status:''}})
 if(f.since)items.push({text:f.since+' onward',patch:{since:0}})
 if(f.score)items.push({text:f.score+'%+ match',patch:{score:0}})
 if(f.intensity)items.push({text:f.intensity,patch:{intensity:''}})
 if(f.pace)items.push({text:f.pace,patch:{pace:''}})
 if(f.weights.some((v,i)=>v!==defaults.weights[i]))items.push({text:'Tuned taste',patch:{weights:defaults.weights}})
 return items
}
export function Active({f,filter}:{f:Filters;filter:Apply}){
 const items=selected(f)
 return items.length?<div className="active wrap" role="group" aria-label="Active filters">{items.map(({text,patch},i)=><button key={i} aria-label={'Remove '+text} onClick={()=>filter(patch)}>{text}<I n="x"/></button>)}<button onClick={()=>filter(defaults)}>Clear all</button></div>:null
}
function Fold({icon,title,count,start,children}:{icon:Icon;title:string;count:number;start?:boolean;children:ReactNode}){
 const id=useId()
 const [expanded,set]=useState(!!start||count>0)
 return <section className="fold"><button className="foldHead" aria-controls={id} aria-expanded={expanded} onClick={()=>set(!expanded)}><I n={icon}/>{title}{count>0&&<small>{count}</small>}<I n="down"/></button><div id={id} className="foldBody" inert={!expanded}><div>{children}</div></div></section>
}
const dots=['#ff545e','#58b9f1','#4ac9c4','#728ef6','#eee','#ff944a','#d587ff','#99bc93']
const Chip=memo(function Chip({value,pressed,dot}:{value:string;pressed:boolean;dot?:string}){
 return <button type="button" value={value} aria-pressed={pressed}>{dot&&<b style={{background:dot}}/>}{value}</button>
})
const weights=['Tone & pacing','Plot & twists','Visual style','Similarity']
const currentYear=new Date().getFullYear()
export function Rail({taste,adjust,region,changeRegion,f,filter,total,close,live,connect,status,open,children}:{taste:Taste;adjust:(t:Taste)=>void;region:string;changeRegion:(v:string)=>void;f:Filters;filter:Apply;total:number;close:number;live:boolean;connect:(on:boolean)=>void;status:string;open:(s:string)=>void;children:ReactNode}){
 const [query,search]=useState(''),[all,more]=useState(false)
 const tuned=f.weights.some((v,i)=>v!==defaults.weights[i])
 const reading=f.format.some(k=>['Book','Light Novel','Manhwa','Manhua','Manga'].includes(k))
 function pills(k:Group){
 const list=options[groups.indexOf(k)].filter(s=>k!=='topic'||s.toLowerCase().includes(query.toLowerCase()))
 if(k==='platform'){
 const services=region==='CA'?channels:usa
 list.splice(0,list.length,...Object.keys(services),...list.filter(k=>!(k in channels||k in usa)))
 }
 const trimmed=k==='platform'&&!all?list.filter((v,i)=>i<6||f[k].includes(v)||reading&&!canadian(v)):list
 return <div className={'wrap '+k} onClick={e=>{
   const choice=(e.target as Element).closest('button')
   if(choice)filter({[k]:flip(f[k],choice.value)})
 }}>
  {trimmed.map((v,i)=><Chip key={v} value={v} pressed={f[k].includes(v)} dot={k==='platform'?dots[i%dots.length]:undefined}/>)}
  {!trimmed.length&&<small>No matching tags</small>}
 </div>
 }
 return <section className="rail" aria-label="Discovery filters"><div className="railHead"><div><h3><I n="filter"/>Filters</h3><small role="status" aria-atomic="true">{total?total.toLocaleString('en-US')+' matches':close?'Close picks available':'No eligible titles'}</small></div><button disabled={!selected(f).length} onClick={()=>filter(defaults)}>Reset all</button></div>
 {hasTaste(taste)&&<section className="tastePrefs"><h3><I n="star"/>Your taste</h3><small>Guides your recommendations</small><div className="wrap">
 {(['format','genre','vibe'] as const).flatMap(k=>taste[k].map(v=><button key={k+v} aria-label={'Remove preference for '+v} aria-pressed="true" onClick={()=>adjust({...taste,[k]:flip(taste[k],v)})}><I n="check"/>{v}</button>))}
 {(['speed','weight'] as const).map(k=>taste[k]!==50&&<button key={k} aria-pressed="true" onClick={()=>adjust({...taste,[k]:50})}>{k==='speed'?taste.speed<50?'Slow burn':'Fast-paced':taste.weight<50?'Light':'Intense'}<I n="x"/></button>)}
 </div></section>}
 <Fold icon="tv"  title="Where to watch / read" count={f.platform.length+Number(f.free)} start>
 <div className="region"><select aria-label="Watch region" value={region} onChange={e=>changeRegion(e.target.value)}><option value="CA">Canada · CA</option><option value="US">United States · US</option></select><label><input type="checkbox" checked={live} onChange={()=>connect(!live)}/> Live</label></div>
 {pills('platform')}
 <button className="gold reveal" aria-expanded={all} onClick={()=>more(!all)}>{all?'Show fewer':'All platforms +'} </button>
 <label className="switch">Free / Included<input type="checkbox" checked={f.free} onChange={()=>filter({free:!f.free})}/></label>
 <small className="status">{status}</small>
 </Fold>
 <Fold icon="heart" title="Because you loved" count={f.seeds.length+Number(tuned)}>
 <div className="wrap references">{f.seeds.map(i=><button aria-label={'Remove '+(catalog[i]?.title||'favourite')} key={i} onClick={()=>filter({seeds:flip(f.seeds,i)})}>{catalog[i]?.title||'Favourite'}<I n="x"/></button>)}</div>
 <button className="addSeed" onClick={()=>open('Because you loved')}><I n="plus"/>Add a title</button>
 {(f.seeds.length>0||tuned)&&<details className="weights">
  <summary>Adjust similarity<I n="down"/></summary>
  {weights.map((label,i)=><label key={label}>
   <span>{label}<small>{f.weights[i]}%</small></span>
   <input type="range" min="0" max="100" step="5" aria-label={label} value={f.weights[i]} onChange={e=>filter({weights:f.weights.map((w,index)=>i===index?+e.target.value:w)})}/>
   {i===3&&<span className="ends"><small>Wildcard</small><small>Exact</small></span>}
  </label>)}
  {tuned&&<button className="gold" onClick={()=>filter({weights:defaults.weights})}>Reset weights</button>}
 </details>}</Fold>
 {reading&&<Fold icon="book" title="Reading" count={f.commitment.length+f.edition.length} start>{pills('commitment')}<p>Edition</p>{pills('edition')}</Fold>}
 <Fold icon="film" title="Genres" count={f.genre.length} start>{pills('genre')}</Fold>
 <Fold icon="star" title="Mood & pacing" count={f.mood.length+Number(!!f.intensity)+Number(!!f.pace)}>
 {(['intensity','pace'] as const).map(k=><div className="seg" role="group" aria-label={k} key={k}>{(k==='pace'?['Fast','Any','Slow Burn']:['Cozy','Any','Intense']).map(s=><button key={s} aria-pressed={s===(f[k]||'Any')} onClick={()=>filter({[k]:s==='Any'?'':s})}>{s}</button>)}</div>)}{pills('mood')}</Fold>
 <Fold icon="grid" title="Topics & tropes" count={f.topic.length}><input className="tagSearch" type="search" placeholder="Find a topic…" aria-label="Search topics" value={query} onChange={e=>search(e.target.value)}/>{pills('topic')}</Fold>
 <Fold icon="filter" title="Length, status & year" count={f.duration.length+Number(!!f.status)+Number(!!f.since)+Number(!!f.score)}>{pills('duration')}
 <label>Status<select value={f.status||''} onChange={e=>filter({status:e.target.value as Filters['status']})}>{['','Completed','Airing','Standalone','Upcoming'].map(s=><option value={s} key={s}>{s||'Any status'}</option>)}</select></label>
 <label>Released since<select value={f.since} onChange={e=>filter({since:+e.target.value})}>{[0,1950,1970,1980,1990,2000,2010,2015,2020,2023,2024,2025,...Array.from({length:Math.max(1,currentYear-2025)},(_,i)=>2026+i)].map(y=><option value={y} key={y}>{y||'Any year'}</option>)}</select></label>
 <label>Match score<select value={f.score} onChange={e=>filter({score:+e.target.value})}>{[0,50,60,70,80,90,95].map(y=><option value={y} key={y}>{y?y+'% +':'Any'}</option>)}</select></label></Fold>
 <Fold icon="hide" title="Not in the mood for" count={f.exclude.length}>{pills('exclude')}</Fold>
 <div className="presets">{children}</div></section>
}
