import {catalogPage} from './api/client.ts'
import {canadian,usa} from './canada.ts'
import {catalog,formats,type Title} from '../data/library.ts'
import {useEffect,useState,useRef} from 'react'
import type {Filters} from './recommender'
export const localSize=catalog.length
const remoteIDs=new Map<string,number>()
export function register(item:Title){
 const index=remoteIDs.get(item.remote!)??-1
 if(index>=0){catalog[index]={...item,id:index,platform:[...new Set([...catalog[index].platform,...item.platform])]};return index}
 const id=catalog.length;remoteIDs.set(item.remote!,id)
 catalog.push({...item,id})
 return id
}
export function useDiscovery(f:Filters,region:string,live:boolean){
 const [page,next]=useState(1),[ids,set]=useState<number[]>([]),[message,status]=useState(''),[busy,wait]=useState(false),[hasMore,has]=useState(false)
 const [loadedKey,resolve]=useState('')
 const cursors=useRef(new Map<string,number>())
 const ended=useRef(new Set<string>())
 const key=JSON.stringify([f.format,f.genre,f.platform,region,live])
 useEffect(()=>{ended.current.clear();cursors.current.clear();next(1);resolve('');set([]);status('');has(false);wait(false)},[key])
 useEffect(()=>{
 if(!live)return
 const control=new AbortController()
 const streaming=(s:string)=>canadian(s)||Object.hasOwn(usa,s)
 const types=f.format.length?f.format:formats
 const active=types.filter(k=>!f.platform.length||f.platform.some(s=>streaming(s)===['Movie','TV Show','Documentary'].includes(k)))
 if(!active.length)return
 const timer=setTimeout(async()=>{
 const subjects=['Fantasy','Mystery','Sci-Fi','Romance','History','Horror','Adventure','Drama']
 const tracks=active.flatMap(format=>{
  const screen=['Movie','TV Show'].includes(format)
  const lanes=format==='Book'?(f.genre.length?['popular']:['popular',...subjects]):['popular',...(screen||format==='Documentary'?['recent']:[]),'rated','trending',...screen&&!f.genre.length?['Thriller','Comedy','Drama','Mystery','Sci-Fi']:[]]
  return lanes.map(lane=>({format,lane,track:format+'|'+lane}))
 }).filter(job=>!ended.current.has(job.track))
 // Round-robin ordering keeps the first two requests per format on different feeds.
 const jobs=active.flatMap(format=>{
  const lanes=tracks.filter(t=>t.format===format)
  if(!lanes.length)return []
  return lanes.slice(0,2).map((_,index)=>({...lanes[((page-1)*2+index)%lanes.length],index}))
 }).sort((a,b)=>a.index-b.index)
 wait(true)
 const fresh:number[]=[]
 let published=false
 function publish(){
   if(!fresh.length||control.signal.aborted)return
   const chunk=fresh.splice(0)
   resolve(key)
   set(old=>Array.from(new Set([...old,...chunk])))
   published=true
 }
 const messages=new Set<string>()
 let ok=false
 async function consume(){
  while(!control.signal.aborted){
   const job=jobs.shift()
   if(!job)return
   const {format,lane,track}=job
   const n=(cursors.current.get(track)||0)+1
   const p=new URLSearchParams({region,format,page:String(n),lane,sequence:String((page-1)*2+job.index+1)})
   f.platform.forEach(v=>p.append('provider',v))
   if(!['popular','recent','rated','trending'].includes(lane))p.append('genre',lane)
   else f.genre.forEach(v=>p.append('genre',v))
   try{
    const result=await catalogPage(p,control.signal)
    if(control.signal.aborted)return
    if(result.message)messages.add(result.message)
    if(result.items){
     ok=true
     cursors.current.set(track,n)
     for(const item of result.items)fresh.push(register(item))
     if(!published&&fresh.length>=16)publish()
    }
    if(!result.more||n>=500)ended.current.add(track)
   }catch{if(!control.signal.aborted)messages.add('Offline · local catalog')}
  }
 }
 await Promise.all(Array.from({length:3},consume))
 if(control.signal.aborted)return
 if(ok)resolve(key)
 publish()
 has(tracks.some(t=>!ended.current.has(t.track))&&ok)
 status(published?'':[...messages][0]||'')
 wait(false)
 },200)
 return()=>{clearTimeout(timer);control.abort()}
 },[key,page])
 return {resolved:loadedKey===key,ids,message,busy,hasMore,load:()=>next(n=>n+1)}
}
