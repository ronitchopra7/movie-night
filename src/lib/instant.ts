import {validStoredTitle,catalog,picks,receive,revision,size,type Title} from '../data/library'
import {register} from './live'
import {regionalPlatforms} from './canada'
import {scorePool,identity} from './scoring'
import type {runQuery} from './engine'
import type {Taste,Filters} from './preferences'
type View=ReturnType<typeof runQuery>
type Inputs={taste:Taste;filters:Filters;liked:number[];hidden:number[];seen:number[];region:string}
const key='nocturnal.home.v1'
const stable=(id:number)=>catalog[id]?.remote||id
export function signature(p:Inputs){
 return JSON.stringify([revision,size,p.region,p.taste,{...p.filters,seeds:p.filters.seeds.map(stable)},p.liked.map(stable),p.hidden.map(stable),p.seen.map(stable)])
}

// Keep one bounded first page. Live IDs are allocated per visit, so remap them
// through the same provider keys used for watchlist imports.
export function rememberHome(p:Inputs,value:View){
 const results=value.results.slice(0,32)
 const alternatives=value.alternatives.slice(0,24)
 const ids=new Set([...results,...alternatives].map(t=>t.id))
 const rows=value.rows.filter(x=>ids.has(x.id)).map(x=>catalog[x.id]||x)
 const refs=[...p.liked,...p.filters.seeds].slice(-48).map(i=>catalog[i]).filter(x=>x&&x.id<size)
 try{
  const data=JSON.stringify({expires:Date.now()+86400000,key:signature(p),results,alternatives,rows,refs,total:value.total})
  if(data.length<350000)localStorage.setItem(key,data)
 }catch{/* The saved profile always takes priority over the preview. */}
}

export function restoreHome(p:Inputs):View|undefined{
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null')
  if(saved?.key!==signature(p)||!Number.isFinite(saved.expires)||saved.expires<Date.now()||!Array.isArray(saved.rows)||saved.rows.length>56||!Array.isArray(saved.refs)||!Number.isSafeInteger(saved.total))return
  if(!saved.rows.every(validStoredTitle)||!saved.refs.every(validStoredTitle)||saved.refs.length>48)return
  const ids=new Map<number,number>()
  for(const x of saved.rows as Title[]){
   if(x.id>=size&&!x.remote)return
   ids.set(x.id,x.id>=size?register(x):x.id)
  }
  receive([...saved.refs,...saved.rows].filter(x=>x&&x.id<size&&!catalog[x.id]))
  const remap=(list:View['results'])=>list.map(m=>{
   const id=ids.get(m.id)
   if(id===undefined||!catalog[id]||!Array.isArray(m.platform)||!m.platform.every(s=>typeof s==='string')||typeof m.reason!=='string'||!Number.isFinite(m.score))throw Error()
   return {...m,id}
  })
  const results=remap(saved.results)
  return {offset:0,results,alternatives:remap(saved.alternatives),sample:results.map(m=>m.id),total:saved.total,rows:Array.from(ids.values(),id=>catalog[id])}
 }catch{return}
}

export function previewHome(p:Inputs,view:View):View|undefined{
 const unique=new Map<string,Title>()
 for(const x of [...view.rows.slice(0,128),...picks]){
  if(!x||x.remote&&x.region&&x.region!==p.region)continue
  const k=identity(x)
  if(!unique.has(k))unique.set(k,{...x,platform:regionalPlatforms(x,p.region)})
 }
 const pool=[...unique.values()]
 const filters={...p.filters,seeds:p.filters.seeds.slice(-48)}
 const blocked=new Set([...p.liked,...p.filters.seeds])
 const results=scorePool(catalog,filters,p.liked.slice(-48),p.hidden,p.seen,pool,p.taste)
  .filter(m=>!blocked.has(m.id)).slice(0,32)
 if(!results.length)return
 return {offset:0,results,alternatives:[],total:view.total,rows:pool,sample:results.slice(0,12).map(m=>m.id)}
}
