import {catalog,receive,revision,size,type Title} from '../data/library'
let worker:Worker|undefined
let serial=0
let sent=new WeakSet<Title>()
const pending=new Map<number,{resolve:(v:unknown)=>void;reject:()=>void}>()
export function request<T>(msg:Record<string,unknown>):Promise<T>{
 return new Promise((resolve,reject)=>{
  if(!worker){
   const embedded=(globalThis as {__offlineWorker?:string}).__offlineWorker
   const url=embedded?URL.createObjectURL(new Blob([embedded],{type:'text/javascript'})):'/discovery.js?v='+revision
   try{worker=new Worker(url)}finally{if(embedded)URL.revokeObjectURL(url)}
   worker.onmessage=({data})=>{
    const job=pending.get(data.serial)
    pending.delete(data.serial)
    if(!job)return
    if(data.kind==='failure')return job.reject()
    receive(data.value.rows as Title[])
    for(const row of data.value.rows as Title[])if(row.id>=size&&catalog[row.id]?.remote===row.remote){
     catalog[row.id]=row;sent.add(row)
    }
    job.resolve(data.value)
   }
   worker.onmessageerror=worker.onerror=()=>{
    worker?.terminate()
    worker=undefined
    sent=new WeakSet()
    pending.forEach(job=>job.reject())
    pending.clear()
   }
  }
  // Only copy new or changed live titles across the worker boundary.
  const remote=catalog.slice(size).filter(x=>!sent.has(x))
  worker.postMessage({...msg,serial:++serial,remote})
  remote.forEach(x=>sent.add(x))
  pending.set(serial,{resolve:v=>resolve(v as T),reject})
 })
}
