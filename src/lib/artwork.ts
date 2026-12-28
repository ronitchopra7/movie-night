import {fetchJson} from './api/coordinator.ts'
import {catalogPage} from './api/client.ts'
import type {Title} from '../data/catalog'
const platforms:Record<string,string>={Wii:'Nintendo - Wii',DS:'Nintendo - Nintendo DS',NES:'Nintendo - Nintendo Entertainment System',GB:'Nintendo - Game Boy',SNES:'Nintendo - Super Nintendo Entertainment System',N64:'Nintendo - Nintendo 64',GBA:'Nintendo - Game Boy Advance','3DS':'Nintendo - Nintendo 3DS',GC:'Nintendo - GameCube',PS:'Sony - PlayStation',PS2:'Sony - PlayStation 2',PSP:'Sony - PlayStation Portable',PS3:'Sony - PlayStation 3',X360:'Microsoft - Xbox 360',XB:'Microsoft - Xbox',GEN:'Sega - Mega Drive - Genesis',DC:'Sega - Dreamcast',SAT:'Sega - Saturn',PSV:'Sony - PlayStation Vita',WiiU:'Nintendo - Wii U','2600':'Atari - 2600'}
const artCache=new Map<number,string>()
const pending=new Map<number,{task:Promise<string>;control:AbortController;users:number}>()
const failed=new Map<number,number>()
const storageKey='nocturne:art:v3'
const saved=new Map<number,{title:string,url:string}>()
let initialized=false,writeTimer=0
function validCover(url:string){
 return typeof url==='string'&&url.length<=2048&&/^(https:\/\/|\/[^/\\])/.test(url)
}
function readSaved(){
 if(initialized||typeof window==='undefined')return
 initialized=true
 try{
  const rows=JSON.parse(sessionStorage.getItem(storageKey)||'[]')
  for(const [id,item] of rows.slice(-500)){
   if(Number.isSafeInteger(id)&&typeof item?.title==='string'&&validCover(item.url))saved.set(id,item)
  }
  window.addEventListener('pagehide',writeSaved,{once:true})
 }catch{/* Private mode or corrupt cache. */}
}
function writeSaved(){
 if(!writeTimer)return
 clearTimeout(writeTimer)
 writeTimer=0
 try{sessionStorage.setItem(storageKey,JSON.stringify([...saved]))}catch{/* Storage is optional. */}
}
function scheduleSave(){
 if(!writeTimer)writeTimer=window.setTimeout(writeSaved,200)
}
export function restoredArt(x:Title){
 if(x.remote||x.id<0)return undefined
 readSaved()
 const item=saved.get(x.id)
 return item&&item.title===x.title?item.url:undefined
}
export function rememberArt(x:Title,url:string){
 if(!validCover(url))return
 if(artCache.size>=750&&!artCache.has(x.id))artCache.delete(artCache.keys().next().value!)
 failed.delete(x.id)
 artCache.set(x.id,url)
 if(x.remote||x.id<0||typeof window==='undefined'||restoredArt(x)===url)return
 saved.delete(x.id)
 if(saved.size>=500)saved.delete(saved.keys().next().value!)
 saved.set(x.id,{title:x.title,url})
 scheduleSave()
}
// A successfully decoded URL can expire before the visible element loads.
const rejected=new Map<string,number>()
export function rejectArt(id:number,url:string){
 if(artCache.get(id)===url)artCache.delete(id)
 readSaved()
 if(saved.get(id)?.url===url){
  saved.delete(id)
  scheduleSave()
 }
 if(rejected.size>=500)rejected.delete(rejected.keys().next().value!)
 rejected.set(url,Date.now()+60000)
}
const batch=new Map<string,{x:Title,signal:AbortSignal,resolve:(x?:Title)=>void}[]>()
let timer=0
async function flush(){
 timer=0
 const jobs=Array.from(batch.values()).map(group=>group.filter(client=>{
  if(!client.signal.aborted)return true
  client.resolve()
  return false
 })).filter(group=>group.length);batch.clear()
 for(const type of ['Anime','Manga']){
 const group=jobs.filter(([j])=>(j.x.format==='Anime')===(type==='Anime'))
 for(let i=0;i<group.length;i+=25){
 const part=group.slice(i,i+25),params=new URLSearchParams({format:type})
 part.forEach(([j])=>params.append('batch',String(j.x.external)))
 const control=new AbortController()
 const clients=part.flat()
 const check=()=>{if(clients.every(c=>c.signal.aborted))control.abort()}
 for(const c of clients)c.signal.addEventListener('abort',check)
 check()
 const data=await metadata(params,control.signal)
 for(const c of clients)c.signal.removeEventListener('abort',check)
 for(const list of part)for(const j of list)j.resolve(data.find(x=>x.external===j.x.external))
 }
 }
}
async function metadata(p:URLSearchParams,signal:AbortSignal):Promise<Title[]>{
 try{return (await catalogPage(p,signal)).items||[]}catch{return []}
}
let tmdb=true
function lookup(x:Title,signal:AbortSignal):Promise<Title|undefined>{
 if(location.protocol==='file:')return Promise.resolve(undefined)
 const anime=['Anime','Manhwa','Manhua','Manga','Light Novel'].includes(x.format)
 if(x.external&&anime)return new Promise(resolve=>{
 const key=(x.format==='Anime'?'a':'m')+x.external
 const list=batch.get(key)||[]
 list.push({x,signal,resolve});batch.set(key,list)
 if(!timer)timer=window.setTimeout(flush,45)
 })
 if(['TV Show','Movie','Documentary'].includes(x.format)&&!tmdb)return Promise.resolve(undefined)
 const p=new URLSearchParams({format:x.format,title:x.title,year:x.year})
 if(x.external)p.set('id',String(x.external))
 if(x.tv)p.set('tv','1')
 if(x.work)p.set('work',x.work)
 if(x.format==='Book'&&x.creator)p.set('author',x.creator)
 return catalogPage(p,signal).then(r=>{
 if(r.message?.startsWith('TMDB key missing'))tmdb=false
 return r.items?.[0]
 }).catch(()=>undefined)
}
function candidates(x:Title){
 const urls=[x.poster,x.altCover]
 if(x.poster?.startsWith('https://image.tmdb.org/t/p/w780/'))urls.push(x.poster.replace('/w780/','/original/'),x.poster.replace('/w780/','/w500/'))
 urls.push(x.backdrop)
 if(x.imdb)urls.push('https://images.metahub.space/poster/medium/'+x.imdb+'/img')
 if(x.poster?.includes('static.tvmaze.com/uploads/images/medium_portrait/'))urls.push(x.poster.replace('/medium_portrait/','/original_untouched/'))
 if(x.poster?.startsWith('https://s4.anilist.co/file/anilistcdn/media/'))urls.push(x.poster.replace('/cover/large/bx','/cover/large/b'))
 if(x.isbn)urls.push('https://covers.openlibrary.org/b/isbn/'+x.isbn+'-L.jpg?default=false')
 for(const code of x.systems||[]){
 if(!platforms[code])continue
 const title=x.title.replace(/^(The|A|An) (.+)$/,'$2, $1').replace(/[:&/\\*?"<>|]/g,'_')
 urls.push('https://thumbnails.libretro.com/'+encodeURIComponent(platforms[code])+'/Named_Boxarts/'+encodeURIComponent(title+' (USA)')+'.png')
 }
 return [...new Set(urls.filter((v):v is string=>!!v&&(v.startsWith('https://')||/^\/(?!\/)/.test(v))))]
}
// Keep decoding bounded across the main grid, close picks and detail drawer.
const waiting:Array<()=>void>=[]
let decoding=0
async function checked(url:string,signal:AbortSignal){
 if(decoding>=4)await new Promise<void>(resolve=>waiting.push(resolve))
 else decoding++
 try{return !signal.aborted&&await decodeCover(url,signal)}
 finally{
  const wake=waiting.shift()
  if(wake)wake()
  else decoding--
 }
}
async function decodeCover(url:string,signal:AbortSignal){
 const img=new Image()
 img.referrerPolicy='no-referrer'
 img.decoding='async';img.src=url
 const cancel=()=>img.removeAttribute?.('src')
 signal.addEventListener('abort',cancel,{once:true})
 let timeout=0
 try{
 await Promise.race([img.decode(),new Promise((_,reject)=>{timeout=window.setTimeout(reject,6000)})])
 return img.naturalWidth>=110&&img.naturalHeight>=110
 }catch{img.removeAttribute?.('src');return false}finally{clearTimeout(timeout);signal.removeEventListener('abort',cancel)}
}
async function resolveArt(x:Title,signal:AbortSignal){
 const attempted=new Set<string>()
 async function firstValid(urls:string[]){
  for(const url of urls){
   signal.throwIfAborted()
   if(attempted.has(url)||(rejected.get(url)||0)>Date.now())continue
   attempted.add(url)
   if(await checked(url,signal))return url
  }
 }
 const direct=await firstValid(candidates(x))
 signal.throwIfAborted()
 if(direct)return direct
 if(location.protocol==='file:')return ''
 // The local catalog abbreviates the 2012 film's name.
 const title=x.title==='The Hobbit'&&x.format==='Movie'&&x.year==='2012'?'The Hobbit: An Unexpected Journey':x.title
 if(!x.remote){
  const extra=await lookup(title===x.title?x:{...x,title},signal)
  if(extra){
   const resolved=await firstValid(candidates(extra))
   if(resolved)return resolved
  }
 }
 try{
  const p=new URLSearchParams({title,format:x.format,year:x.year,author:x.creator||''})
  const {urls}=await fetchJson<{urls:string[]}>('/api/cover?'+p,{signal:AbortSignal.any([signal,AbortSignal.timeout(8000)])})
  return (await firstValid(urls))||''
 }catch{/* Show the editorial card when all providers fail. */}
 return ''
}
export function picture(x:Title,signal?:AbortSignal){
 if(signal?.aborted)return Promise.resolve('')
 if(artCache.has(x.id))return Promise.resolve(artCache.get(x.id)!)
 if(Date.now()-(failed.get(x.id)||0)<60000)return Promise.resolve('')
 let job=pending.get(x.id)
 if(!job){
  const control=new AbortController()
  const task=resolveArt(x,control.signal).catch(()=>'').then(url=>{
   if(control.signal.aborted)return ''
   if(url)rememberArt(x,url)
   else{
    if(failed.size>=500)failed.delete(failed.keys().next().value!)
    failed.set(x.id,Date.now())
   }
   pending.delete(x.id)
   return url
  })
  job={task,control,users:0}
  pending.set(x.id,job)
 }
 const active=job
 active.users++
 const release=()=>{
  if(!--active.users&&pending.get(x.id)===active){
   pending.delete(x.id)
   active.control.abort()
  }
 }
 signal?.addEventListener('abort',release,{once:true})
 return active.task.finally(()=>signal?.removeEventListener('abort',release))
}
export function readyArt(id:number){return artCache.get(id)}

export function retryArt(){failed.clear();rejected.clear()}
