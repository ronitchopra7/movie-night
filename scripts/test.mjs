import assert from 'node:assert/strict'
import fs from 'node:fs'
import {rank,defaults,nearby} from '../src/lib/recommender.ts'
import {catalog,formats,picks} from '../src/data/catalog.ts'
import {renderToStaticMarkup} from 'react-dom/server'
const run=(f={})=>rank({...defaults,...f},[],[],[])
assert.equal(run().length,catalog.length)
assert(catalog.length>50000)
for(const x of picks){
 assert(x.creator&&x.reviews.length===2&&x.status&&x.pacing)
 assert(catalog[x.link])
}
for(const format of formats){
 const list=run({format:[format]})
 assert(list.length&&list.every(x=>x.format===format))
}
assert.deepEqual(run({seeds:[4,5]}),run({seeds:[4,5]}))
assert(run({seeds:[4,5]}).every(x=>![4,5].includes(x.id)))
assert(!run({exclude:['Laugh tracks']}).some(x=>x.id===33))
assert(run({free:true,platform:['Netflix']}).length===0)
assert(run({duration:['Short film']}).length>=2)
const script=fs.readFileSync('public/NOCTURNAL.html','utf8').split('</main><script>')[1].split('</script>')[0]
const render=new Function('render','React',script.slice(0,script.lastIndexOf("require('react-dom/client')"))+"require('react-dom/client');cache.react={exports:React};return render(require('react').createElement(require('page').default))")
const html=render(renderToStaticMarkup,React)
assert.equal(html.match(/class="poster"/g).length,32)
assert(html.includes('image.tmdb.org'))

import React from 'react'
assert.equal(picks.length,84)
assert.equal(new Set(picks.map(x=>x.id)).size,84)
assert(run({format:['Book'],commitment:['Novella (<250 pages)']}).every(x=>parseInt(catalog[x.id].length)<250))
assert(run({format:['Book'],edition:['Translated']}).length>=2)
assert(run({platform:['Netflix']}).length>2500)
assert(!fs.readdirSync('public').some(name=>name.endsWith('.webp')))
assert(fs.readFileSync('public/index.html','utf8').includes('<title>Nocturnal</title>'))
for(const format of formats){
 const unique=new Set(catalog.filter(x=>x.format===format).map(x=>x.title.toLowerCase()))
 assert(unique.size>=(format==='Manhua'?16:10000),format)
}
assert(catalog.every(t=>!t.platform.some(p=>p==='Hulu'||p==='Max/HBO')))
assert(html.includes('Canada · CA'))
assert(run({since:2020,score:70}).every(t=>+t.year>=2020&&t.score>=70))
const {picture}=await import('../src/lib/artwork.ts')
global.window=global
global.location={protocol:'file:'}
let decoded=0
global.Image=class{
 naturalWidth=500
 naturalHeight=750
 async decode(){
  decoded++
  if(this.src.includes('bad'))throw Error('Missing cover')
  if(this.src.includes('pixel'))this.naturalWidth=1
 }
}
const item={id:-1,format:'Book',poster:'https://example.org/bad',altCover:'https://example.org/ok'}
assert.deepEqual(await Promise.all([picture(item),picture(item)]),[item.altCover,item.altCover])
assert.equal(decoded,2)
assert.equal(await picture(item),item.altCover)
assert.equal(decoded,2)
assert.equal(await picture({...item,id:-2,altCover:'https://example.org/pixel'}),'')
console.log('Catalog, markup, filters, image failover, pixel rejection and cache checks passed.')
for(const format of ['Movie','TV Show']){
 const filters={format:[format],platform:['Netflix']}
 const netflix=run(filters)
 const selection=run({...filters,genre:['Sci-Fi','Thriller','Psychological']})
 assert(netflix.length>=2000)
 assert(selection.length>=300)
 assert(selection.every(x=>x.format===format&&x.platform.includes('Netflix')))
 console.log('Netflix Canada snapshot',format,netflix.length,'with screenshot genres',selection.length)
}
const tight={...defaults,format:['Movie'],platform:['Netflix'],mood:['Cozy'],genre:['Sci-Fi'],topic:['Time Loops'],duration:['Short film'],since:2025,score:99,exclude:['Revenge','Horror']}
const perfect=run(tight)
const extra=nearby(tight,perfect,[2],[4],[5])
assert.equal(perfect.length,0)
assert(extra.length>=100)
assert(extra.slice(0,24).every(m=>m.format==='Movie'&&m.platform.includes('Netflix')))
assert(extra.every(m=>![2,4,5].includes(m.id)&&!catalog[m.id].topic.includes('Revenge')&&!catalog[m.id].genre.includes('Horror')))
assert.equal(new Set(extra.map(x=>x.id)).size,extra.length)
const prime=nearby({...tight,platform:['Prime Video']},[],[],[],[])
assert(prime.length&&prime[0].platform.includes('Prime Video'))
const limited=nearby({...tight,free:true},[],[],[],[])
assert(limited.length&&limited.every(x=>x.platform.some(v=>['CBC Gem','CTV','Tubi TV','Hoopla','Plex','Library','Webtoon','MangaPlus','Libby / Library'].includes(v))))
const blocked=nearby(tight,[],[],[],[],[catalog[20]])
assert(!blocked.length)
console.log('Zero-result recovery, platform priority, free-only and exclusion checks passed.')
let concurrent=0,peak=0
global.Image=class {
 naturalWidth=500
 naturalHeight=750
 async decode(){
  concurrent++
  peak=Math.max(peak,concurrent)
  await new Promise(resolve=>setTimeout(resolve,4))
  concurrent--
 }
}
const batch=await Promise.all(Array.from({length:32},(_,i)=>picture({...item,id:-100-i,poster:'https://example.org/cover'+i})))
assert.equal(peak,4)
assert(batch.every(Boolean))
assert(html.includes('aria-controls="extras"'))
assert(!html.includes('DAILY SPOTLIGHT'))
assert.equal(html.match(/class="card"/g).length,32)
for(const face of ['Manrope','InstrumentSerif-Regular','InstrumentSerif-Italic']){
 assert(fs.readFileSync('public/fonts/'+face+'.ttf').readUInt32BE(0)===65536)
}
console.log('Simulated 32 cover loads. Peak concurrent decodes:',peak)
const {runInNewContext}=await import('node:vm')
let reply
const self={postMessage:r=>{reply=r}}
runInNewContext(fs.readFileSync('public/discovery.js','utf8'),{self,URL,URLSearchParams})
const query={f:{...defaults,format:['Manhwa','Movie','Documentary']},liked:[],hidden:[],seen:[],ids:[],sort:'Best match',limit:32}
self.onmessage({data:{kind:'rank',serial:1,query}})
assert.equal(reply.kind,'rank')
assert(reply.value.total>69000)
assert.equal(reply.value.results.length,96)
console.log('Worker returned',reply.value.total,'matches')
self.onmessage({data:{kind:'find',serial:2,term:'the hobbit',limit:40}})
assert(reply.value.rows.some(x=>x.title==='The Hobbit'&&x.poster?.includes('image.tmdb.org')))
self.onmessage({data:{kind:'rows',serial:3,ids:[90001]}})
assert.equal(reply.value.rows[0].title,catalog[90001].title)
assert(picks.every(x=>x.poster?.startsWith('https://')))
const usaQuery={...query,region:'US',f:{...defaults,platform:['Max/HBO']}}
self.onmessage({data:{kind:'rank',serial:4,query:usaQuery}})
assert(reply.value.total>1000)
assert(reply.value.results.every(m=>m.platform.includes('Max/HBO')))
self.onmessage({data:{kind:'rank',serial:5,query:{...usaQuery,region:'CA'}}})
assert.equal(reply.value.total,0)
assert(html.includes('Manhua')&&html.includes('United States · US'))
assert(catalog.some(x=>x.format==='Manhua'&&x.poster?.includes('sevenseasentertainment')))
assert(catalog.filter(x=>x.poster?.includes('image.tmdb.org')).every(x=>x.poster.includes('/w780/')))

// Simulate an image error that fired before hydration and a successful cached retry.
const effects=[],state=[]
let index=0,skipped=false
const img={complete:true,naturalWidth:0,naturalHeight:0,addEventListener(){},removeEventListener(){}}
const hooks={
 memo:x=>x,
 useRef:current=>({current}),
 useState:init=>{
  const i=index++
  if(!(i in state))state[i]=typeof init==='function'?init():init
  return [state[i],v=>{state[i]=v}]
 },
 useEffect:fn=>effects.push(fn)
}
const setup=script.slice(0,script.lastIndexOf("require('react-dom/client')"))
const Artwork=new Function('hooks',setup+"cache.react={exports:hooks};cache['react/jsx-runtime']={exports:{jsx:(t,p)=>p}};return require('grid').Artwork")(hooks)
function draw(){
 index=0
 const el=Artwork({id:2,skip:()=>{skipped=true}})
 if(el.children)el.children.ref.current=img
 effects.splice(0).forEach(fn=>fn())
 return el.children
}
assert(draw().src.includes('tvmaze'))
assert.equal(state[0],'')
draw()
await new Promise(r=>setTimeout(r,40))
assert(state[0].includes('medium_portrait'))
img.naturalWidth=210
img.naturalHeight=295
draw()
assert.equal(draw().className,'lit')
assert.equal(skipped,false)
console.log('Pre-hydration image failure and cached alternate passed.')
for(const [id,expected] of [[55916,[31921,69964]],[8,[55956,55892]],[4,[55917]],[1,[55927]],[42997,[55869]],[71347,[3923]],[6,[55902]]]){
 for(const related of expected){
  assert(catalog[id].versions.includes(related))
  assert(catalog[related].versions.includes(id))
 }
}
assert(!catalog[4].versions.includes(4399))
assert(catalog[69964].platform.includes('Netflix'))
self.onmessage({data:{kind:'rank',serial:6,query:{...query,limit:128}}})
assert.equal(reply.value.offset,96)
assert(reply.value.results.length<=96)
console.log('Adaptation links, unrelated namesakes and bounded pages passed.')
assert(catalog.length>200000)
assert(!html.includes('Welcome to')&&!html.includes('Skip for now'))
const taste={format:['Manhua'],genre:['Adventure'],vibe:['Mind-Bending'],speed:50,weight:50}
const tuned={...query,taste,f:{...defaults,exclude:['Heavy gore']},hidden:[156255],seen:[156256]}
self.onmessage({data:{kind:'rank',serial:7,query:tuned}})
assert.equal(reply.value.results[0].format,'Manhua')
assert(reply.value.results.some(x=>x.reason.includes('Because you like Adventure')))
self.onmessage({data:{kind:'draw',serial:8}})
assert(reply.value.rows.length>=3)
assert(reply.value.rows.every(x=>x.format==='Manhua'&&![156255,156256].includes(x.id)))
self.onmessage({data:{kind:'wild',serial:9,query:tuned}})
assert(reply.value.rows.every(x=>![156255,156256].includes(x.id)))
const cozy={...taste,format:['Book'],genre:['Fantasy'],vibe:['Cozy'],speed:15,weight:15}
const hits=rank(defaults,[],[],[],picks,cozy)
assert.equal(hits[0].title,'Legends & Lattes')
assert(!rank({...defaults,exclude:['Heavy gore']},[],[],[],picks,taste).some(x=>x.title==='Berserk'))
console.log('Welcome, score preferences, favourite formats, exclusions and wildcard passed.')

// Artwork failures must never demote a recommendation.
{
 const slots=[]
 let cursor=0
 const mock={...hooks,useMemo:f=>f(),useEffect:()=>{},useState:init=>{
  const i=cursor++
  slots[i]??=init()
  return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v}]
 }}
 const jsx=(type,props)=>props
 const Grid=new Function('hooks','jsx',setup+"cache.react={exports:hooks};cache['react/jsx-runtime']={exports:{jsx,jsxs:jsx}};return require('grid').Grid")(mock,jsx)
 const render=()=>{
  cursor=0
  return Grid({results:[1,2,3].map(id=>({id,platform:[]})),limit:2,saved:[],compare:[],platform:[]}).children
 }
 const ids=()=>render()[0].children.map(t=>t.id)
 const failCover=render()[0].children[0].onUnavailable
 assert.deepEqual(ids(),[1,2])
 failCover(1)
 assert.deepEqual(ids(),[1,2])
 assert.deepEqual(render()[0].children.map(t=>t.brief),[true,false])
 failCover(2)
 assert.deepEqual(ids(),[1,2])
 assert(render()[0].children.every(t=>t.brief))
 render()[1].children.onClick()
 assert.deepEqual(ids(),[1,2])
 assert(render()[0].children.every(t=>!t.brief))
 console.log('Ranked editorial cards and artwork retry passed.')
}
{
 const find=term=>{
  self.onmessage({data:{kind:'find',term,limit:40}})
  return reply.value.rows
 }
 const aot=find('attack on titan season 3')
 assert.equal(aot.length,1)
 assert.equal(aot[0].title,'Attack on Titan')
 const {summary,baseName}=await import('../src/lib/series.ts')
 assert.equal(summary(aot[0].parts,'').length,'4 Seasons · 89 eps')
 assert(find('my hero academia').some(x=>x.format==='Anime'))
 for(const suffix of ['II','III','IV','S2','Cour 2','Final Season Part 2','2nd Season'])assert.equal(baseName('Show '+suffix),'Show')
 const one=find('one piece').filter(x=>x.title.toLowerCase()==='one piece')
 for(const f of ['TV Show','Anime','Manga']){
  const x=one.find(t=>t.format===f)
  assert(x&&one.every(y=>y.id===x.id||x.versions.includes(y.id)))
 }
 console.log('Season search, parts, episode counts, aliases and adaptations passed.')
}
{
 const {complete,hasCompleted,readProfile,writeProfile}=await import('../src/lib/storage.ts')
 const store=()=>{const m=new Map();return {setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)??null}}
 const blocked={getItem(){throw Error()},setItem(){throw Error()}}
 const local=store(),session=store()
 Object.defineProperty(global,'localStorage',{configurable:true,value:local,writable:true})
 Object.defineProperty(global,'sessionStorage',{configurable:true,value:session,writable:true})
 global.document={cookie:''}
 assert(!hasCompleted())
 local.setItem('nocturnal_onboarding_done','1')
 local.setItem('nocturne','old')
 assert(hasCompleted()&&readProfile()==='old')
 assert(complete())
 assert.equal(local.getItem('nocturnal.onboarding.v1.completed'),'true')
 writeProfile('new')
 assert.equal(local.getItem('nocturnal.profile.v1'),'new')
 writeProfile('{')
 assert(hasCompleted())
 global.localStorage=blocked
 assert(hasCompleted())
 assert(writeProfile('fallback'))
 assert.equal(readProfile(),'fallback')
 global.sessionStorage=blocked
 assert(hasCompleted())
 global.document.cookie=''
 assert(!hasCompleted())
 assert(complete()&&hasCompleted())
 console.log('Completion, migration, independent profile writes, blocked storage and cookie recovery passed.')
}
self.onmessage({data:{kind:'find',term:'project hail mary',limit:10}})
const phm=reply.value.rows
const film=phm.find(x=>x.format==='Movie')
const book=phm.find(x=>x.format==='Book')
assert.equal(film.external,687163)
assert.equal(film.year,'2026')
assert(film.platform.includes('Prime Video'))
assert(book.versions.includes(film.id)&&film.versions.includes(book.id))
console.log('Project Hail Mary adaptation, Canadian availability and reverse link passed.')
