import {useEffect,useState,type RefObject} from 'react'
import type {Title} from '../data/catalog'
import {catalogPage} from '../lib/api/client'
import {seasonLabel,type Part} from '../lib/series'

// Request TV summaries only while the card is in view. The drawer shares this URL.
export function useTvSummary(x:Title,element:RefObject<HTMLElement|null>){
 const [item,set]=useState<{id:number;value?:Title}>()
 useEffect(()=>{
  if(location.protocol==='file:'||x.format!=='TV Show'||!x.external||x.parts?.length||!element.current||typeof IntersectionObserver==='undefined')return
  const control=new AbortController()
  let timer=0
  const observer=new IntersectionObserver(([entry])=>{
   clearTimeout(timer)
   if(!entry.isIntersecting)return
   timer=window.setTimeout(()=>{
    observer.disconnect()
    const p=new URLSearchParams({region:x.region||'CA',format:x.format,title:x.title,year:x.year})
    if(x.tv)p.set('tv','1')
    p.set('id',String(x.external))
    catalogPage(p,control.signal).then(r=>{if(!control.signal.aborted)set({id:x.id,value:r.items?.[0]})}).catch(()=>undefined)
   },300)
  })
  observer.observe(element.current)
  return()=>{control.abort();clearTimeout(timer);observer.disconnect()}
 },[element,x])
 return item?.id===x.id?item.value:undefined
}

// Traverse only the serial AniList links, in batches, while this drawer is open.
export function useParts(x:Title,extra?:Title){
 const [enriched,set]=useState<{id:number;parts:Part[]}>()
 const initial=extra?.parts?.length?extra.parts:x.parts
 useEffect(()=>{
  if(location.protocol==='file:'||x.format!=='Anime')return
  const controller=new AbortController()
  const ids=new Set<number>([...x.relations||[],...extra?.relations||[]])
  for(const p of initial||[])if(p.ani)ids.add(p.ani)
  if(!ids.size)return
  if(x.external)ids.add(x.external)
  const items=new Map<number,Title>()
  if(extra?.external)items.set(extra.external,extra)
  const requested=new Set<number>()
  async function load(){
   for(let i=0;i<6&&!controller.signal.aborted;i++){
    const batch=[...ids].filter(id=>!items.has(id)&&!requested.has(id)).sort((a,b)=>a-b).slice(0,25)
    if(!batch.length)break
    const p=new URLSearchParams({format:'Anime'})
    for(const id of batch){requested.add(id);p.append('batch',String(id))}
    const res=await catalogPage(p,controller.signal)
    if(!res.items?.length||controller.signal.aborted)break
    for(const t of res.items){
     if(!t.external)continue
     items.set(t.external,t)
     for(const id of t.relations||[])ids.add(id)
    }
    if(!batch.some(id=>items.has(id)))break
   }
   if(controller.signal.aborted||!items.size)return
   const parts:Part[]=(initial||[]).map(p=>({...p}))
   for(const [ani,t] of items){
    let part=parts.find(p=>p.ani===ani)
    if(!part){
     const meta=seasonLabel(t.title)
     const label=meta.label||t.title
     const existing=parts.find(p=>!p.ani&&p.label===label)
     if(existing){existing.ani=ani;part=existing}
     else part={ani,label,season:meta.season,year:t.year}
     if(!existing)parts.push(part)
    }
    if(t.year!=='—')part.year=t.year
    part.poster=t.poster||part.poster
    part.story=t.story||part.story
    part.status=t.status||part.status
    part.score=t.rating?t.rating*2:part.score
    part.episodes=part.episodes||parseInt(t.length)||undefined
   }
   if(parts.length>1)set({id:x.id,parts:parts.sort((a,b)=>(+a.year||9999)-(+b.year||9999)||(a.season||1)-(b.season||1))})
  }
  void load().catch(()=>undefined)
  return()=>controller.abort()
 },[x,extra,initial])
 return enriched?.id===x.id?enriched.parts:initial||[]
}
