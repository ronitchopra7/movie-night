import fs from 'node:fs'
import assert from 'node:assert/strict'
const script=fs.readFileSync('public/NOCTURNAL.html','utf8').split('</main><script>')[1].split('</script>')[0]
const setup=script.slice(0,script.lastIndexOf("require('react-dom/client')"))
const store=()=>{const values=new Map();return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}}
global.window={scrollTo(){},addEventListener(){},removeEventListener(){},setTimeout:()=>1}
global.location={protocol:'file:',search:'?quiz=1'}
async function mount(slow=false){
 const state=[],effects=[]
 let n=0
 const hooks={
  useTransition:()=>[false,fn=>fn()],memo:x=>x,useMemo:f=>f(),useRef:current=>state[n++]??={current},
  useState:init=>{
   const i=n++
   if(!(i in state))state[i]=typeof init==='function'?init():init
   return [state[i],v=>{state[i]=typeof v==='function'?v(state[i]):v}]
  },useLayoutEffect:fn=>effects.push(fn),useEffect:fn=>effects.push(fn)
 }
 const jsx=(type,props)=>({type,props})
 const {Home,Welcome}=new Function('hooks','jsx','slow',setup+"cache.react={exports:hooks};cache['react/jsx-runtime']={exports:{jsx,jsxs:jsx}};cache.background={exports:{request:async()=>slow?new Promise(()=>{}):({rows:[]})}};return {Home:require('page').default,Welcome:require('welcome').Welcome}")(hooks,jsx)
 assert.notEqual(Home().type,Welcome)
 const cleanups=effects.splice(0).map(f=>f())
 await new Promise(r=>setTimeout(r,0))
 n=0
 const view=Home()
 if(slow){
  const profile=state.find(v=>v?.liked&&v?.saved)
  assert.deepEqual(profile.liked,[0,123456])
  assert.deepEqual(profile.hidden,[1,123457])
  assert.deepEqual(profile.saved,[123458])
  assert.deepEqual(profile.filters.seeds,[123459])
  assert.equal(view.props.children.props.inert,false)
  const check=node=>{
   if(Array.isArray(node))return node.forEach(check)
   if(!node?.props)return
   if(node.props.results)assert(node.props.results.every(t=>t.id!==0&&t.id!==1))
   check(node.props.children)
  }
  check(view)
 }
 for(const cleanup of cleanups)cleanup?.()
 return view.type===Welcome?view.props:null
}
for(const skip of [false,true]){
 Object.defineProperty(global,'localStorage',{configurable:true,value:store()})
 Object.defineProperty(global,'sessionStorage',{configurable:true,value:store()})
 global.document={cookie:''}
 const quiz=await mount()
 assert(quiz)
 quiz.finish(skip?undefined:{...quiz.initial,genre:['Mystery']})
 assert.equal(localStorage.getItem('nocturnal.onboarding.v1.completed'),'true')
 const profile=JSON.parse(localStorage.getItem('nocturnal.profile.v1'))
 assert.deepEqual(profile.taste.genre,skip?[]:['Mystery'])
 assert.equal(await mount(),null)
 profile.liked=[0,123456]
 profile.hidden=[1,123457]
 profile.saved=[123458]
 profile.filters.seeds=[123459]
 localStorage.setItem('nocturnal.profile.v1',JSON.stringify(profile))
 assert.equal(await mount(true),null)
 localStorage.setItem('nocturnal.profile.v1','{')
 assert.equal(await mount(),null)
}
console.log('Home shell never renders welcome on reload after submit, skip or malformed profile.')

console.log('Saved IDs and exclusions restored with a permanently stalled catalog worker.')

const boot=()=>new Function(setup+"return {...require('instant'),...require('library'),...require('preferences'),register:require('live').register}")()
const app=boot()
const prefs={filters:app.defaults,region:'CA',taste:app.blankTaste,liked:[0],hidden:[1],seen:[2]}
const candidate={rows:app.picks,total:app.size}
const immediate=app.previewHome(prefs,candidate)
assert(immediate.results[0].reason.includes(app.catalog[0].title))
assert(!immediate.results.some(x=>[0,1,2].includes(x.id)))
app.rememberHome(prefs,immediate)
const reload=boot()
assert.deepEqual(reload.restoreHome(prefs).results,immediate.results)
const edited={...prefs,liked:[0,immediate.results[0].id]}
assert.equal(reload.restoreHome(edited),undefined)
const revised=reload.previewHome(edited,immediate)
assert(!revised.results.some(x=>edited.liked.includes(x.id)))
reload.rememberHome(edited,revised)
assert.deepEqual(boot().restoreHome(edited).results,revised.results)
const remote={...app.picks[0],remote:'movie-test',title:'Saved live result'}
const rid=app.register(remote)
const entry={...immediate.results[0],id:rid,title:remote.title}
app.rememberHome(prefs,{...immediate,results:[entry],rows:[app.catalog[rid]]})
reload.register({...remote,remote:'different-test'})
const restored=reload.restoreHome(prefs).results[0]
assert.notEqual(restored.id,rid)
assert.equal(reload.catalog[restored.id].remote,remote.remote)
console.log('Immediate scoring, cold restart, edited favourites and live title remapping passed.')
