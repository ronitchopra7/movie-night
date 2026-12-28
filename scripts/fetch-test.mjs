import assert from 'node:assert/strict'
import {FetchCoordinator} from '../src/lib/api/coordinator.ts'
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let active=0,peak=0,hits=0
const coordinator=new FetchCoordinator(2,3)
global.fetch=async(url,{signal})=>{
 hits++
 peak=Math.max(++active,peak)
 try{
  await pause(15)
  signal.throwIfAborted()
  return Response.json({url})
 }finally{active--}
}
const a=new AbortController(),b=new AbortController()
const first=coordinator.json('a',{signal:a.signal})
const second=coordinator.json('a',{signal:b.signal})
const rest=Promise.all(['b','c','d'].map(url=>coordinator.json(url)))
const queued=new AbortController()
const cancelled=coordinator.json('never',{signal:queued.signal})
queued.abort()
a.abort()
await Promise.all([first,cancelled].map(task=>assert.rejects(task,{name:'AbortError'})))
assert.equal((await second).url,'a')
await rest
assert.equal(peak,2)
assert.equal(hits,4)
await coordinator.json('b')
assert.equal(hits,4)
await coordinator.json('a')
assert.equal(hits,5)
await coordinator.json('expired',{ttl:5})
await pause(10)
await coordinator.json('expired',{ttl:5})
assert.equal(hits,7)
let attempts=0
global.fetch=async()=>++attempts<=2?new Response('',{status:attempts===1?429:503}):Response.json({ok:true})
assert((await coordinator.json('recover')).ok)
assert.equal(attempts,3)
global.fetch=async()=>{attempts++;return new Response('',{status:403})}
await assert.rejects(coordinator.json('forbidden'))
assert.equal(attempts,4)
const control=new AbortController()
global.fetch=async()=>new Response('',{status:429,headers:{'Retry-After':'3'}})
const retrying=coordinator.json('abort',{signal:control.signal})
setTimeout(()=>control.abort(),10)
await assert.rejects(retrying,{name:'AbortError'})
let saved='invalid'
global.window=global
Object.defineProperty(global,'sessionStorage',{configurable:true,value:{
 getItem:()=>saved,
 setItem:(_,s)=>{if(s.length>1300)throw new Error('Quota');saved=s},
 removeItem:()=>{saved=''}
}})
global.fetch=async url=>Response.json({url,padding:'-'.repeat(220)})
const browser=new FetchCoordinator()
for(let n=0;n<32;n++)await browser.json('/api/catalog?page='+n)
await browser.json('https://example.test/provider?key=private')
browser.flush()
assert(saved.includes('page=31')&&!saved.includes('private')&&!saved.includes('page=0'))
global.fetch=async()=>{throw new Error('unexpected fetch')}
assert.equal((await new FetchCoordinator().json('/api/catalog?page=31')).url,'/api/catalog?page=31')
assert.equal(JSON.parse(saved).length<=24,true)
console.log('Request concurrency, cancellation, retries, TTL, LRU, credential isolation and quota recovery passed.')
