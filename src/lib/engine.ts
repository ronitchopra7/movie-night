import {hasTaste,values,type Taste} from './preferences.ts'
import {regionalPlatforms} from './canada.ts'
import {catalog,searchIndex,type Title} from '../data/catalog.ts'
import {rank,nearby,type Filters} from './recommender.ts'
import {identity} from './scoring.ts'
import {seriesIndex,baseName} from './series.ts'
const size=catalog.length
const series=seriesIndex(catalog)
const canon=series.canonical
function indexSeries(id:number){
 const t=catalog[id]
 if((t.parts||t.format==='Anime')&&!searchIndex[id].includes(t.title.toLowerCase()))searchIndex[id]+=' '+t.title.toLowerCase()
}
for(const x of catalog)indexSeries(x.id)
let base=catalog.filter(x=>canon(x.id)===x.id)
const unique=(ids:number[])=>[...new Set(ids.map(canon))]
let us:Title[]|undefined
type Query={taste?:Taste;region?:string;f:Filters;liked:number[];seen:number[];hidden:number[];ids:number[];sort:string;limit:number}
let previous:{key:string;limit:number;order:Map<number,number>}|undefined
let lastKey=''
let mergedKey=''
let merged:ReturnType<typeof rank>=[]
let favourites:number[]=[]
function samplePool(matches:ReturnType<typeof rank>,taste?:Taste){
 const best=matches.reduce((n,x)=>Math.max(x.score,n),0)
 const threshold=Math.min(best-5,Math.max(65,best-14))
 const preferred:number[]=[],others:number[]=[]
 for(const m of matches){
  if(m.score<threshold)continue
  if(taste?.format.includes(m.format))preferred.push(m.id)
  else others.push(m.id)
 }
 return preferred.length>=3?preferred:preferred.concat(others)
}
function drawFrom(pool:number[],limit:number){
 const chosen=new Set<number>()
 if(!pool.length)return []
 const start=Math.floor(Math.random()*pool.length)
 for(let i=0;i<pool.length&&chosen.size<limit;i++){
  const index=Math.floor(Math.random()*pool.length)
  chosen.add(pool[index])
 }
 for(let i=0;i<pool.length&&chosen.size<limit;i++)chosen.add(pool[(start+i)%pool.length])
 return [...chosen]
}
let last:ReturnType<typeof rank>=[]
export function runQuery({taste,region="CA",f,liked,hidden,seen,ids,sort,limit}:Query){
 liked=unique(liked);hidden=unique(hidden);seen=unique(seen);f={...f,seeds:unique(f.seeds)}
 ids=unique(ids)
 const pool=region==='US'?(us??=base.map(x=>x.usPlatform||x.platform.length?{...x,platform:regionalPlatforms(x,'US')}:x)):base
 const cacheKey=JSON.stringify([region,taste,f,liked,hidden,seen])
 if(lastKey!==cacheKey){
  last=rank(f,liked,hidden,seen,pool,taste)
  lastKey=cacheKey
 }
 // Pagination alone should never rescan or sort the full catalog.
 const mergeKey=JSON.stringify([cacheKey,ids,sort])
 const reuse=mergedKey===mergeKey
 let matches=reuse?merged:last
 if(!reuse&&ids.length){
  const remote=rank(f,liked,hidden,seen,ids.map(id=>catalog[id]).filter(Boolean)
   .map(x=>region==='US'&&!x.remote?{...x,platform:regionalPlatforms(x,'US')}:x),taste)
  const names=new Set(remote.map(x=>identity(catalog[x.id])))
  const titles=new Set(remote.map(x=>x.title.toLowerCase()))
  const included=new Set(remote.map(x=>x.id))
  const rest=last.filter(x=>!included.has(x.id)&&!(titles.has(x.title.toLowerCase())&&names.has(identity(catalog[x.id]))))
  const lead=f.platform.length||f.format.length===1?0:Math.min(12,rest.length)
  if(hasTaste(taste)||liked.length||f.seeds.length){
   // Both pools are already sorted. Merge linearly and keep local ties first.
   matches=[]
   let i=0
   for(const match of remote){
    while(i<rest.length&&rest[i].raw>=match.raw)matches.push(rest[i++])
    matches.push(match)
   }
   while(i<rest.length)matches.push(rest[i++])
  }else matches=[...rest.slice(0,lead),...remote,...rest.slice(lead)]
 }
 if(!reuse&&sort!=='Best match')matches=matches.slice().sort(sort==='Newest'?(a,b)=>(+b.year||0)-(+a.year||0):(a,b)=>a.title.localeCompare(b.title))
 // Keep already rendered cards in place as live pages arrive.
 if(sort==='Best match'){
  const old=previous
  if(!reuse&&old?.key===cacheKey&&limit>32&&limit>=old.limit){
   const shown:typeof matches=[],remaining:typeof matches=[]
   for(const m of matches)(old.order.has(m.id)?shown:remaining).push(m)
   shown.sort((a,b)=>old.order.get(a.id)!-old.order.get(b.id)!)
   matches=shown.concat(remaining)
  }
  previous={key:cacheKey,limit,order:new Map(matches.slice(0,limit).map((m,i)=>[m.id,i]))}
 }else previous=undefined
 mergedKey=mergeKey
 merged=matches
 const alternatives=matches.length<=limit?nearby(f,matches,liked,hidden,seen,pool).slice(0,240):[]
 const offset=Math.floor((Math.min(limit,Math.max(1,matches.length))-1)/96)*96
 const results=matches.slice(offset,Math.min(offset+96,limit+64))
 const idsForView=new Set([...results,...alternatives].map(x=>x.id))
 // Sample by score even when the grid is alphabetized.
 if(!reuse)favourites=samplePool(matches,taste)
 const sample=drawFrom(favourites,60)
 for(const id of sample)idsForView.add(id)
 return {offset,results,alternatives,sample:[...new Set(sample)],total:matches.length,rows:Array.from(idsForView,i=>catalog[i])}
}
export function findTitles(term:string,limit:number){
 term=term.trim().toLowerCase()
 if(!term){
  const extra=catalog.slice(size).filter(x=>canon(x.id)===x.id)
  return {total:base.length+extra.length,rows:base.slice(0,limit).concat(extra.slice(0,Math.max(0,limit-base.length)))}
 }
 const order=[[],[],[]] as number[][]
 const query=baseName(term).toLowerCase()
 const found=new Set<number>()
 const editions=new Set<string>()
 let total=0
 for(let i=0;i<searchIndex.length;i++){
  const idx=searchIndex[i]
  if(!idx?.includes(term)&&!(query!==term&&idx?.includes(query)&&['Anime','TV Show'].includes(catalog[i].format)))continue
  const id=canon(i)
  if(found.has(id))continue
  found.add(id)
  total++
  const title=catalog[id].title.toLowerCase()
  if(term){
   const key=identity(catalog[id])
   if(editions.has(key)){total--;continue}
   editions.add(key)
  }
  const bucket=order[title===query||title===term?0:title.startsWith(query)?1:2]
  if(bucket.length<limit)bucket.push(id)
 }
 return {total,rows:order.flat().slice(0,limit).map(i=>catalog[i])}
}
function wild(query:Query){
 const skip=new Set([...query.hidden,...query.seen,...query.liked,...query.f.seeds].map(id=>catalog[canon(id)]).filter(Boolean).map(x=>x.format+x.title.toLowerCase()+x.year))
 const rows:Title[]=[]
 const start=Math.floor(Math.random()*base.length)
 for(let n=0;n<base.length&&rows.length<18;n++){
  const x=base[(start+n*7919)%base.length]
  if(skip.has(x.format+x.title.toLowerCase()+x.year)||values(x,'exclude').some(t=>query.f.exclude.includes(t)))continue
  rows.push(x)
 }
 return {rows}
}
type Job={serial:number;kind:string;query:Query;term:string;limit:number;ids:number[];remote:Title[]}
const scope=self as unknown as {onmessage:(event:MessageEvent<Job>)=>void;postMessage:(x:unknown)=>void}
scope.onmessage=({data})=>{
 const {kind,serial}=data
 try{
  if(data.remote?.length)mergedKey=''
  for(const x of data.remote||[])if(x.id>=size){
   catalog[x.id]=x
   searchIndex[x.id]=[x.title,x.format,...x.genre].join(' ').toLowerCase()
  }
  if(data.remote?.length){
   series.extend(data.remote)
   let changed=false
   for(const x of data.remote){
    const id=canon(x.id)
    indexSeries(id)
    if(id<size)changed=true
   }
   if(changed){
    base=base.filter(x=>canon(x.id)===x.id).map(x=>catalog[x.id])
    us=undefined;lastKey=''
   }
  }
  const value=kind==='draw'?{rows:drawFrom(favourites,60).map(i=>catalog[i])}:kind==='wild'?wild(data.query):kind==='rank'?runQuery(data.query):kind==='find'?findTitles(data.term,data.limit):{rows:data.ids.map(i=>catalog[i]).filter(Boolean)}
  scope.postMessage({kind,serial,value})
 }catch{scope.postMessage({kind:'failure',serial})}
}
