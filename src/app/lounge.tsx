import {catalogPage} from '../lib/api/client'
import {regionalPlatforms} from '../lib/canada'
import {Artwork} from './grid'
import {memo,useState,useEffect} from 'react'
import {catalog,picks,type Title} from '../data/library'
export type Notes=Record<number,{stars:number;text:string}>
export const modes=['Midnight Cinema','Rainy Library','Candlelit Study','Neon Rain']
export function Stats({seen,liked,notes}:{seen:number[];liked:number[];notes:Notes}){
 const entries=Array.from(new Set([...seen,...liked,...Object.keys(notes).map(Number)])).map(i=>catalog[i]).filter(Boolean)
 function counts(list:string[]){
 const map=new Map<string,number>()
 list.forEach(k=>map.set(k,(map.get(k)||0)+1))
 return Array.from(map).sort((a,b)=>b[1]-a[1])
 }
 const ratings=Object.values(notes).map(n=>n.stars).filter(Boolean)
 return <section className="stats"><h3>{seen.length} finished · {ratings.length?(ratings.reduce((a,b)=>a+b)/ratings.length).toFixed(1)+' / 5':'No ratings yet'}</h3>
 <p>Top genres · {counts(entries.flatMap(x=>x.genre)).slice(0,4).map(([k])=>k).join(' · ')||'Mark a title to start'}</p>
 {counts(entries.map(x=>x.format)).map(([k,n])=><Meter key={k} name={k} score={n} max={entries.length}/>)}</section>
}
function Meter({name,score,max=5}:{name:string;score:number;max?:number}){
 return <div className="meter">{name}<meter value={score} max={max}/>{score}/{max}</div>
}
export function Editorial({x,notes,save,show}:{x:Title;notes:Notes;save:(n:Notes)=>void;show:(i:number)=>void}){
 const note=notes[x.id]||{stars:0,text:''}
 const [draft,set]=useState(note),[saved,done]=useState(false)
 const level=({Cozy:1,Dreamy:2,Melancholic:3,Cerebral:3,Cathartic:4,Adrenaline:5} as Record<string,number>)[x.mood[0]]||3
 return <section className="editorial">
 {x.creator&&<p>{x.creator} · {x.status}</p>}
 {x.pacing&&<span className="badge">{x.pacing}</span>}
 {x.reviews&&catalog[x.link]&&<><h3>The vibe</h3><p>{x.reviews[1]} Pair it with {catalog[x.link]?.title} for another take on {x.mood[0].toLowerCase()} storytelling.</p>
 <h3>{['Book','Manga','Manhwa','Manhua','Light Novel'].includes(x.format)?'Read':x.format==='Game'?'Play':'Watch'} this if…</h3><ul><li>You’re in the mood for {x.topic.join(' and ').toLowerCase()}.</li><li>You liked <button className="gold" onClick={()=>show(x.link)}>{catalog[x.link].title}</button></li></ul></>}
 <Meter name="Cozy → Intense" score={level}/>
 <h3>My rating & note</h3><div className="stars">{[1,2,3,4,5].map(n=><button key={n} aria-label={n+' stars'} aria-pressed={draft.stars>=n} onClick={()=>{done(false);set({...draft,stars:draft.stars===n?0:n})}}>★</button>)}</div>
 <textarea aria-label="Personal note" placeholder="What stayed with you?" maxLength={3000} value={draft.text} onChange={e=>{done(false);set({...draft,text:e.target.value})}}/>
 <button className="primary" onClick={()=>{const all={...notes,[x.id]:draft};if(!draft.text&&!draft.stars)delete all[x.id];save(all);done(true)}}>{saved?'Saved ✓':'Save note'}</button></section>
}
const shelves:Record<string,number[]>={
 'Rainy Night Mysteries':[2,4,44,55,58,71,80],
 'Mind-Bending Sci-Fi':[0,7,16,24,37,38,50,83],
 'Cozy Comfort Reads':[39,42,46,47,49,72,74],
 'Masterpieces Under 2 Hours':[7,29,35,52,53,54,76,78],
 'Hidden Gems':[10,15,23,40,62,75,79,82],
 'Slow-Burn Obsessions':[4,5,29,48,59,64,72]
}
export function Shelves({show}:{show:(id:number)=>void}){
 const [shelf,choose]=useState('')
 return <section className="shelves" aria-label="Editorial collections"><div>{Object.keys(shelves).map(k=><button key={k} aria-pressed={shelf===k} onClick={()=>choose(shelf===k?'':k)}>{k}</button>)}</div>{shelf&&<div className="shelf" role="group" aria-label={shelf}>{shelves[shelf].map(i=><button key={i} data-item={picks[i].id} onClick={()=>show(picks[i].id)}>{picks[i].title}<small>{picks[i].format} · {picks[i].year}</small></button>)}</div>}</section>
}
export function Comparison({region,ids,remove,show}:{region:string;ids:number[];remove:(id:number)=>void;show:(id:number)=>void}){
 return <><p>Select two or three cards to compare. ★ indicates an editorial average or provider score.</p><div className="compare">{ids.map(i=>{
 const x=catalog[i]
 return <section key={i}><button className="gold" onClick={()=>show(i)}>{x.title}</button>{[x.mood.join(', '),x.pacing||'Pace unknown',x.length,x.scores?'★ '+((x.scores[0]+x.scores[1])/2).toFixed(1):x.rating?'★ '+x.rating.toFixed(1):'Unrated',x.topic.join(' · ')||x.genre.join(', '),regionalPlatforms(x,region).join(', ')||'No listing'].map((v,j)=><p key={j}>{v}</p>)}<button onClick={()=>remove(i)}>Remove</button></section>
 })}</div></>
}
export function useArtwork(x:Title,enabled:boolean,region="CA"){
 const [extra,set]=useState<{key:string;item?:Title}>()
 const key=x.id+'-'+region
 useEffect(()=>{
 if(!enabled||location.protocol==='file:')return
 const controller=new AbortController()
 const params=new URLSearchParams({region,format:x.format,title:x.title,year:x.year})
 if(x.tv)params.set("tv","1")
 if(x.format==='Book'&&x.creator)params.set('author',x.creator)
 if(x.work)params.set('work',x.work)
 if(x.external)params.set('id',String(x.external))
 catalogPage(params,controller.signal).then(r=>{if(!controller.signal.aborted)set({key,item:r.items?.[0]})}).catch(()=>undefined)
 return()=>controller.abort()
 },[x,enabled,region,key])
 return extra?.key===key?extra.item:undefined
}
export function Picture({x,banner,eager}:{x:Title;banner?:string;eager?:boolean}){
 return <Artwork key={x.id+'-'+(banner||'')} id={x.id} banner={banner} eager={eager}/>
}

export function Ratings({x,extra}:{x:Title;extra?:Title}){
 const score=extra?.sourceRating||x.sourceRating
 if(!score)return x.rating?<div className="sourceScore"><b>★ {x.rating.toFixed(1)}/5</b>Catalog rating</div>:null
 return <div className="sourceScore"><b>★ {+score.score.toFixed(1)}/{score.scale}</b>{score.source}
 {score.count!=null&&<span>{score.count.toLocaleString('en-US')} votes</span>}</div>
}
const ReviewItem=memo(function ReviewItem({author,source,date,rating,scale,text}:{author:string;source:string;date?:string;rating?:number|null;scale:number;text:string}){
 return <div>
 <header><b>{author}</b><small>{source}{date?' · '+date:''}</small>
 {rating!=null&&<strong>★ {rating}/{scale}</strong>}</header>
 {text.length>168?<details><summary><span>{text.slice(0,165)}…</span> Read more</summary><p>{text}</p></details>:<p>{text}</p>}
 </div>
})
export function Reviews({x,extra}:{x:Title;extra?:Title}){
 const live=extra?.community||[]
 const editorial=(x.reviews||[]).map((text,i)=>({text,author:'Nocturnal',source:'Editorial',rating:x.scores?.[i],scale:5,date:''}))
 const reviews=[...live,...(x.community||[]).filter(r=>!live.some(v=>v.text===r.text)),...editorial].slice(0,3)
 if(!reviews.length)return null
 return <section className="voices"><h3>Reviews</h3>
 {reviews.map((r,i)=><ReviewItem key={x.id+'-'+r.author+'-'+i+'-'+r.text.slice(0,32)} {...r}/>)}</section>
}
