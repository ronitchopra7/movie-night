'use client';

import { useTransition, useMemo, useEffect, useLayoutEffect, useState, useRef } from 'react';
import {Ratings,Reviews,Picture,useArtwork,Comparison,Editorial,Stats,Shelves,modes,type Notes} from './lounge'
import {useDiscovery,localSize,register} from '../lib/live'
import { picks, first, size, versionsOf, catalog, formats, type Title } from '../data/library';
import {Grid} from './grid'
import {Rail,Active,options} from './rail'
import {regionalPlatforms,channels,usa} from '../lib/canada'
import { blankTaste,hasTaste,defaults, groups, type Filters } from '../lib/preferences';
import { provider } from '../lib/provider';
import { I, type Icon } from './icons';
import {catalogPage} from '../lib/api/client'
import {useParts} from './parts'
import {summary} from '../lib/series'
import {hasCompleted,complete,readProfile,writeProfile} from '../lib/storage'
import {vibes,avoid} from '../lib/preferences'
import {Welcome,type Answers} from './welcome'
const initial = {
  taste:blankTaste,
  filters: defaults,notes:{} as Notes,region:'CA',mode:0,remotes:[] as Title[],
  liked: [] as number[],
  hidden: [] as number[],
  seen: [] as number[],
  saved: [] as number[],
  presets: [] as {
    name: string;
    f: Filters;
  }[],
  history: [] as number[]
};
type Profile = typeof initial;
type List = 'liked' | 'hidden' | 'seen' | 'saved';
const labels = {
  liked: 'Liked',
  hidden: 'Disliked / hidden',
  seen: 'Watched or read',
  saved: 'Watchlist'
};
const validId=(id:number)=>Number.isInteger(id)&&id>=0&&(id<size||!!catalog[id])
function valid(f: Filters,known=validId) {
  return ['','Completed','Upcoming','Standalone','Airing'].includes(f.status)&&
    ['','Cozy','Intense'].includes(f.intensity)&&['','Fast','Slow Burn'].includes(f.pace)&&
    Number.isFinite(f.since)&&Number.isFinite(f.score)&&groups.every((k, i) => Array.isArray(f[k]) && f[k].every(s => options[i].includes(s))) && Array.isArray(f.seeds) && f.seeds.every(known) && typeof f.free === 'boolean' && Array.isArray(f.weights) && f.weights.length === 4 && f.weights.every(v => Number.isFinite(v) && v >= 0 && v <= 100);
}
import {validStoredTitle} from '../data/library'
import {rememberHome,restoreHome,previewHome,signature} from '../lib/instant'
import {request} from '../lib/background'
import type {runQuery,findTitles} from '../lib/engine'
function parse(s: string): Profile {
  const parsed=JSON.parse(s)
  if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw Error()
  const p: Profile = {...initial,...parsed,filters:{...defaults,...parsed.filters}};
  if(typeof p.notes!=='object'||Array.isArray(p.notes)||!Array.isArray(p.remotes)||!Array.isArray(p.presets)||!p.notes||!['CA','US'].includes(p.region))throw Error()
  if(!Number.isInteger(p.mode)||!modes[p.mode])p.mode=0
  if(!p.taste||![p.taste.format,p.taste.genre,p.taste.vibe].every(a=>Array.isArray(a)&&a.every(s=>typeof s==='string'))||![p.taste.speed,p.taste.weight].every(v=>Number.isFinite(v)&&v>=0&&v<=100))p.taste=blankTaste
  const remap=new Map<number,number>()
  for(const t of p.remotes){
    if(!validStoredTitle(t)||!formats.includes(t.format)||!t.remote||remap.has(t.id))throw Error()
    remap.set(t.id,t.id)
  }
  const map=(i:number)=>{
    if(!Number.isSafeInteger(i)||i<0||(i>=size&&!remap.has(i)))throw Error('Unknown profile title')
    return remap.get(i)??i
  }
  p.notes=Object.fromEntries(Object.entries(p.notes).map(([id,n])=>{
    if(!Number.isSafeInteger(map(+id))||typeof n.text!=='string'||!Number.isInteger(n.stars)||n.stars<0||n.stars>5)throw Error()
    return [map(+id),n]
  }))
  for(const f of [p.filters,...p.presets.map(a=>a.f)]){
    f.status??='';f.intensity??="";f.pace??="";f.since??=0;f.score??=0;f.commitment??=[];f.edition??=[];f.seeds=f.seeds.map(map)
  }
  const known=(id:number)=>Number.isSafeInteger(id)&&id>=0&&(id<size||remap.has(id))
  if (!valid(p.filters,known) || !Array.isArray(p.presets) || !p.presets.every(x => typeof x.name === 'string' && valid(x.f,known))) throw Error();
  for (const a of [p.saved, p.liked, p.hidden, p.seen, p.history]) if (!Array.isArray(a) || !a.every(known)) throw Error();
  for(const t of p.remotes)remap.set(t.id,register(t))
  for(const k of ['seen','liked','saved','hidden','history'] as const)p[k]=[...new Set(p[k].map(map))]
  for(const f of [p.filters,...p.presets.map(a=>a.f)])f.seeds=[...new Set(f.seeds.map(map))]
  p.notes=Object.fromEntries(Object.entries(p.notes).map(([i,n])=>[map(+i),n]))
  p.remotes=[]
  return p;
}
const toggle = <T,>(a: T[], v: T) => a.includes(v) ? a.filter(i => i !== v) : [...a, v];
const icons: Icon[] = ['grid', 'film', 'tv', 'star', 'book', 'book', 'book', 'game', 'camera','book','book'];
function profileIds(p:Profile){
 return new Set([...p.seen,...p.saved,...p.history,...p.hidden,...p.liked,...p.filters.seeds,...p.presets.flatMap(a=>a.f.seeds),...Object.keys(p.notes).map(Number)])
}
function serialize(p:Profile){
 const ids=profileIds(p)
 return JSON.stringify({...p,remotes:[...ids].filter(i=>i>=localSize).map(i=>catalog[i])})
}
function Sources({x,extra}:{x:Title;extra?:Title}){
 const imdb=[extra?.imdbId,x.imdbId,x.imdb].find(v=>v&&/^tt[0-9]{7,10}$/.test(v))
 const q=encodeURIComponent(x.title.toWellFormed())
 const links=[{label:imdb?'View on IMDb':'Search IMDb',href:imdb?'https://www.imdb.com/title/'+imdb+'/':'https://www.imdb.com/find/?q='+q}]
 const id=extra?.external||x.external
 if(['Anime','Manga','Manhwa','Manhua','Light Novel'].includes(x.format)){
  const type=x.format==='Anime'?'anime':'manga'
  links.push({label:'AniList',href:'https://anilist.co/'+(id?type+'/'+id:'search/'+type+'?search='+q)})
 }else if(x.format==='Book'){
  const work=extra?.work||x.work
  links.push({label:'Open Library',href:'https://openlibrary.org'+(work&&/^\/works\/OL\d+W$/.test(work)?work:'/search?q='+q)})
 }else if(x.format==='Game'){
  links.push({label:'RAWG',href:'https://rawg.io/'+(id?'games/'+id:'search?query='+q)})
 }
 return <div className="sources">{links.map(l=><a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}</div>
}
function original(src?:string){
 return src?.replace('image.tmdb.org/t/p/w1280/','image.tmdb.org/t/p/original/')
}
function Detail({x,region,show}:{x:Title;region:string;show:(id:number)=>void}){
  const versions=versionsOf(x)
  const extra=useArtwork(x,true,region); const [platforms, set] = useState(()=>regionalPlatforms(x,region));
  useEffect(() => {
    const control=new AbortController()
    provider.platforms(x,region,control.signal).then(v=>{if(!control.signal.aborted)set(v)})
    return()=>control.abort()
  }, [x,region]);
  const [choice,pick]=useState('')
  const parts=useParts(x,extra)
  const partKey=(p:typeof parts[number])=>String(p.ani||p.number||p.label)
  const index=parts.findIndex(p=>partKey(p)===choice)
  const part=parts[index]
  const whole=parts.length?summary(parts,x.year):undefined
  const [detail,loaded]=useState<{key:string;item?:Title}>()
  const seriesId=extra?.external||x.external
  const key=[x.id,region,seriesId,part?.ani,part?.number].join(':')
  const season=part&&detail?.key===key?detail.item:undefined
  useEffect(()=>{
   if(!part||location.protocol==='file:'||(!part.ani&&!(part.number&&seriesId)))return
   const controller=new AbortController()
   const params=new URLSearchParams({region,format:x.format,id:String(part.ani||seriesId)})
   if(part.number)params.set('season',String(part.number))
   catalogPage(params,controller.signal).then(r=>{
    if(!controller.signal.aborted)loaded({key,item:r.items?.[0]})
   }).catch(()=>undefined)
   return()=>controller.abort()
  },[part,seriesId,region,key,x.format])
  const poster=season?.poster||part?.poster
  const span=part?(season?.year&&season.year!=='—'?season.year:part.year):whole?.span||x.year
  const length=part?(season?.length&&season.length!=='—'?season.length:part.episodes?part.episodes+' episodes':''):whole?.length||(extra?.length&&extra.length!=='—'?extra.length:x.length)
  return <>
  <div data-mood={x.mood[0]} className={'cover'+(poster?' seasonPoster':'')}><Picture x={x} banner={poster||extra?.backdrop||x.backdrop||extra?.poster} eager/></div>
  <h2>{x.title}</h2>
  {!!parts.length&&<section className="seasons"><h3>Seasons &amp; Parts</h3>
   <div role="group" aria-label="Seasons and parts">{['Overview',...parts.map(p=>p.label)].map((label,i)=><button key={i} aria-pressed={index===i-1} onClick={()=>pick(i?partKey(parts[i-1]):'')}>{label}</button>)}</div>
  </section>}
  <div key={index} aria-live="polite" className="seasonCopy">
  <small>{[x.format,span,length,season?.status||part?.status].filter(Boolean).join(' · ')}</small>
  {part?season?.sourceRating?<Ratings x={season}/>:part.score?<div className="sourceScore">★ {part.score.toFixed(1)}/10</div>:null:whole?.average?<div className="sourceScore">★ {whole.average.toFixed(1)}/10 · Season average</div>:<Ratings x={x} extra={extra}/>}
  <Sources x={x} extra={extra}/>
  {!part&&(extra?.status||x.status)&&<small>{extra?.status||x.status}</small>}
  <p>{season?.story||part?.story||extra?.story||x.story||[x.creator,...x.genre,...x.topic].filter(Boolean).join(' · ')||'No synopsis published for this edition.'}</p></div>{(extra?.creator||x.creator)&&<p>{extra?.creator||x.creator}</p>}{!!(extra?.cast?.length||x.cast?.length)&&<p>Starring {(extra?.cast?.length?extra.cast:x.cast)?.join(' · ')}</p>}<div className="wrap">{Array.from(new Set([...x.genre,...extra?.genre||[],...x.mood,...x.topic,...extra?.topic||[],...x.edition||[]])).map(t => <span key={t}>{t}</span>)}</div><h3>Where to find it</h3>{(extra?.platform?.length?extra.platform:platforms).join(' · ')||'Availability unknown'}<p>{extra?.platform?.length||x.remote?'Provider listings':'Local snapshot · availability may have changed'} · {region}</p>
  {!!versions.length&&<section className="versions"><h3>Adaptations &amp; Related Versions</h3>
   <div role="group" aria-label="Related versions">{versions.map(t=><button key={t.id} data-item={t.id} onClick={()=>show(t.id)}>
    <Picture x={t}/><small>{t.editionLabel||t.format} · {t.year}</small>{t.title}
   </button>)}</div>
  </section>}<Reviews x={x} extra={season?.community?.length?season:extra}/></>;
}
export default function Home() {
  const [refreshing,refresh]=useState(false)
  const [changing,transition]=useTransition()
  const [completed,markComplete]=useState(hasCompleted)
  const [retake,revisit]=useState(false)
  const [wild,goWild]=useState(false)
  const tuning=useRef(false)
  const drawn=useRef<number[]>([])
  const rollSerial=useRef(0)
  const canSave=useRef(true)
  const [p, set] = useState(initial),
    [ready, hydrate] = useState(false),
    [panel, open] = useState(''),
    [id, select] = useState(0),
    [q, query] = useState(''),
    [toast, message] = useState(''),
    [rail, collapse] = useState(false),
    [sort, order] = useState('Best match'),
    [deck, deal] = useState<number[]>([]),
    [spin, turn] = useState(0);
  // A completed visit can enter the quiz only through the explicit profile action.
  const quiz=ready&&(retake||!completed)
  const [auto,setAuto]=useState(false)
  const sentinel=useRef<HTMLButtonElement>(null)
  const [expanded,expandLounge]=useState(false)
  const [compare,pair]=useState<number[]>([]),[live,connect]=useState(false),[spot,rotate]=useState(0)
  const focus=picks[spot]??picks[0]
  const spotlight=useArtwork(focus,expanded,p.region)
  const change=(id:number)=>compare.length===3&&!compare.includes(id)?tell('Compare up to three titles'):pair(toggle(compare,id))
  const timer = useRef(0),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>()=>{clearTimeout(timer.current);rollSerial.current++},[])
  function tell(s: string) {
    message(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => message(''), 2300);
  }
  // Restore IDs before paint. The worker only supplies metadata, never profile state.
  const [labelsById,setLabels]=useState<Record<number,string>>({})
  function loadTitles(profile:Profile){
    const ids=[...profileIds(profile)].filter(i=>i<size&&!catalog[i])
    if(!ids.length)return
    try{
      const labels=JSON.parse(sessionStorage.getItem('nocturnal.labels.v1')||'{}')
      if(labels&&typeof labels==='object')setLabels(Object.fromEntries(ids.filter(i=>typeof labels[i]==='string').map(i=>[i,labels[i]])))
    }catch{/* Optional display cache. */}
    void request({kind:'rows',ids}).then(()=>{
      setLabels({})
      cacheLabels(profile)
    }).catch(()=>tell('Some title details are unavailable. Your profile is saved.'))
  }
  function cacheLabels(profile:Profile){
    try{
      const ids=[...profileIds(profile)].filter(i=>i<size)
      if(ids.every(i=>catalog[i]))sessionStorage.setItem('nocturnal.labels.v1',JSON.stringify(Object.fromEntries(ids.map(i=>[i,catalog[i].title]))))
    }catch{/* Optional display cache. */}
  }
  useLayoutEffect(()=>{
    try{
      if(hasCompleted()){complete();markComplete(true)}
      const raw=readProfile()
      if(raw){
        const profile=parse(raw)
        set(profile)
        loadTitles(profile)
      }
    }catch{canSave.current=false;tell('Could not restore profile. Saving paused.')}
    hydrate(true)
  },[])
  useEffect(()=>{
    void request({kind:'rows',ids:[]}).catch(()=>undefined)
    if(location.protocol!=='file:')connect(true)
    rotate(Math.floor(Date.now()/86400000)%picks.length)
  }, []);
  useEffect(() => {
    if (ready&&canSave.current) try {
      cacheLabels(p)
      if(!writeProfile(serialize(p)))tell('Storage unavailable')
    } catch {
      tell('Storage unavailable');
    }
  }, [p, ready]);
  const pageTop=useRef<HTMLDivElement>(null)
  const [limit,more]=useState(32),[searchLimit,expand]=useState(40);
  const f=p.filters, feed=useDiscovery(f,p.region,live),x=catalog[id]
  const [view,update]=useState<ReturnType<typeof runQuery>>({offset:0,results:first,alternatives:[],sample:first.map(x=>x.id),total:size,rows:[]})
  const {results,alternatives,sample,total}=useMemo(()=>{
    const excluded=new Set([...p.liked,...p.hidden,...p.seen,...f.seeds])
    if(!excluded.size)return view
    return {...view,results:view.results.filter(t=>!excluded.has(t.id)),alternatives:view.alternatives.filter(t=>!excluded.has(t.id)),sample:view.sample.filter(i=>!excluded.has(i))}
  },[view,p.liked,p.hidden,p.seen,f.seeds])
  const offset=view.offset??0
  function movePage(n:number){
    more(n)
    pageTop.current?.scrollIntoView({block:'start'})
  }
  useEffect(()=>{
    const el=sentinel.current
    if(!auto||limit%96===0||!el||feed.busy||typeof IntersectionObserver==='undefined')return
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){observer.disconnect();el.click()}
    },{rootMargin:'180px'})
    observer.observe(el)
    return()=>observer.disconnect()
  },[auto,feed.busy,feed.hasMore,view,limit])
  const [mix,shuffle]=useState(0)
  const lastPreview=useRef('')
  const ranking=useRef(false)
  const queued=useRef<(()=>void)|null>(null)
  const latest=useRef(view)
  useLayoutEffect(()=>{latest.current=view},[view])
  const liveIds=live&&feed.resolved&&feed.ids.length?feed.ids:undefined
  useLayoutEffect(()=>{
    if(!ready||quiz||limit!==32||sort!=='Best match')return
    const key=signature(p)
    if(lastPreview.current===key)return
    const startup=!lastPreview.current
    lastPreview.current=key
    const cached=startup?restoreHome(p):undefined
    if(cached){update(cached);return}
    if(startup&&!p.liked.length&&!hasTaste(p.taste)&&JSON.stringify(f)===JSON.stringify(defaults))return
    const immediate=previewHome(p,latest.current)
    if(!immediate){
      update({offset:0,results:[],alternatives:[],sample:[],total:0,rows:latest.current.rows})
    }else{
      update(immediate)
      // Keep the new mix even when the tab closes before the worker replies.
      if(!startup)rememberHome(p,immediate)
    }
  },[ready,quiz,p.region,p.taste,f,p.liked,p.hidden,p.seen,limit,sort])
  useEffect(()=>{
    if(!ready||quiz)return
    let valid=true
    refresh(true)
    // Allow one full scan and keep only the newest pending query.
    const run=()=>{
      if(!valid)return
      ranking.current=true
      request<ReturnType<typeof runQuery>>({kind:'rank',query:{taste:p.taste,region:p.region,f,liked:p.liked,hidden:p.hidden,seen:p.seen,ids:liveIds||[],sort,limit}})
       .then(value=>{
         if(!valid)return
         refresh(false);update(value)
         if(tuning.current){
          tuning.current=false
          tell('Your lounge is tuned · '+value.total.toLocaleString('en-US')+' eligible picks')
         }
         if(limit===32&&sort==='Best match')rememberHome(p,value)
       }).catch(()=>{if(valid){refresh(false);tuning.current=false;tell('Catalog unavailable. Please refresh.')}})
       .finally(()=>{
         ranking.current=false
         const next=queued.current
         queued.current=null
         next?.()
       })
    }
    if(ranking.current)queued.current=run
    else run()
    return()=>{valid=false;if(queued.current===run)queued.current=null}
  },[ready,quiz,p.region,p.taste,f,p.liked,p.hidden,p.seen,liveIds,sort,limit])
    useEffect(() => {
    if(quiz||!ready)return
    const el=dialog.current
    if(panel){
      if(el&&!el.open)el.showModal()
      el?.scrollTo(0,0)
      if(panel==='Search'||panel==='Because you loved')el?.querySelector('input')?.focus()
      else el?.querySelector<HTMLButtonElement>('button[aria-label="Close"]')?.focus({preventScroll:true})
    }else if(el?.open)el.close()
  },[panel,quiz,ready,id])
  useEffect(()=>{
    if(quiz||!ready)return
    function key(e: KeyboardEvent) {
      if(e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||(e.target as HTMLElement)?.isContentEditable||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLSelectElement)return
      if(e.key.toLowerCase()==='r'&&!panel){e.preventDefault();roll()}
      if(e.key.toLowerCase()==='w'){
        const target=panel==='Details'?id:(e.target as HTMLElement)?.closest?.('[data-item]')?.getAttribute('data-item')
        if(target!=null){e.preventDefault();mark('saved',+target)}
      }
      if (e.key === '/' && !panel) {
        e.preventDefault();
        open('Search');
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [ready,quiz,wild,panel,p,id,feed.ids,view,mix]);

  const suggestions=useMemo(()=>{
    if(!alternatives.length)return []
    const start=mix*24%alternatives.length
    return [...alternatives.slice(start),...alternatives.slice(0,start)]
  },[mix,alternatives])
  useEffect(()=>{rollSerial.current++},[panel,quiz,f,p.taste,p.hidden,p.seen,p.liked])
  const [term,debounce]=useState('')
  useEffect(()=>{const timer=setTimeout(()=>debounce(q.trim().toLowerCase()),200);return()=>clearTimeout(timer)},[q])
  const [searchResult,setSearchResult]=useState({rows:picks,total:size})
  const found=useMemo(()=>searchResult.rows.filter(t=>catalog[t.id]),[searchResult])
  useEffect(()=>{
    if((panel!=='Search'&&panel!=='Because you loved')||term!==q.trim().toLowerCase())return
    const controller=new AbortController()
    const {signal}=controller
    let timer=0
    const find=()=>request<ReturnType<typeof findTitles>>({kind:'find',term,limit:searchLimit})
    find().then(result=>{
      if(signal.aborted)return
      setSearchResult(result)
      if(!live||term.length<4||searchLimit>40)return
      // A book can already be indexed while its film or TV adaptation is new.
      const missing=['Movie','TV Show'].filter(format=>!result.rows.some(x=>x.format===format&&x.title.toLowerCase()===term))
      if(!missing.length)return
      timer=window.setTimeout(async()=>{
        const matches=await Promise.all(missing.map(format=>
          catalogPage(new URLSearchParams({region:p.region,format,title:term}),signal)
            .then(page=>page.items?.[0]).catch(()=>undefined)))
        if(signal.aborted)return
        const titles=matches.filter((t):t is Title=>!!t?.remote&&t.title.toLowerCase()===term)
        if(!titles.length)return
        titles.forEach(register)
        find().then(next=>{if(!signal.aborted)setSearchResult(next)}).catch(()=>undefined)
      },0)
    }).catch(()=>{if(!signal.aborted)tell('Search unavailable')})
    return()=>{controller.abort();clearTimeout(timer)}
  },[q,term,feed.ids,panel,searchLimit,live,p.region])
  const filter = (patch: Partial<Filters>) => {patch={...patch}
    if(patch.format&&!patch.format.some(k=>['Book','Manga','Manhwa','Manhua','Light Novel'].includes(k))){patch.commitment=[];patch.edition=[]}
    transition(()=>{
      more(32);shuffle(0)
      set(current=>({...current,filters:{...current.filters,...patch}}))
    })
  }
  function mark(k: List, i: number) {
    if(k==='liked')more(32)
    const added = !p[k].includes(i);
    set(current=>({...current,
      [k]: toggle(current[k], i),
      ...(added && k === 'liked' ? {
        hidden: current.hidden.filter(n => n !== i)
      } : added && k === 'hidden' ? {
        liked: current.liked.filter(n => n !== i)
      } : {})
    }));
    tell((added ? 'Added to ' : 'Removed from ') + labels[k]);
  }
  function show(i: number) {
    dialog.current?.scrollTo(0,0);
    select(i);
    open('Details');
    set({
      ...p,
      history: [i, ...p.history.filter(n => n !== i)].slice(0, 15)
    });
  }
  function finish(a?:Answers){
    if(tuning.current&&!retake)return
    if(retake&&!a){revisit(false);return}
    let next=p
    if(a){
     const {seeds,exclude,...taste}=a
     next={...p,taste,filters:{...defaults,seeds,exclude}}
     tuning.current=true
     more(32);order('Best match');shuffle(0);goWild(false);drawn.current=[]
    }
    if(canSave.current&&!writeProfile(serialize(next)))tell('Preferences will last for this visit')
    if(!complete())tell('Enable browser storage to remember this visit')
    set(next);markComplete(true);revisit(false);window.scrollTo(0,0)
  }
  async function roll(random=wild){
    const serial=++rollSerial.current
    let pool=sample
    try{
      if(random||!ranking.current||!pool.length){
      const r=await request<{rows:Title[]}>({kind:random?'wild':'draw',query:{f,hidden:p.hidden,liked:p.liked,seen:p.seen}})
      if(r.rows.length||random)pool=r.rows.map(t=>t.id)
      }
    }catch{if(random)return tell('Could not load a random pick')}
    if(serial!==rollSerial.current)return
    const recent=new Set(drawn.current)
    const cards:number[]=[]
    const names=new Set<string>()
    const blocked=new Set([...p.seen,...p.hidden,...p.liked,...f.seeds])
    for(const source of [pool.filter(i=>!recent.has(i)),pool,random?[]:suggestions.map(m=>m.id)]){
      const options=[...source]
      while(options.length&&cards.length<3){
        const [i]=options.splice(Math.floor(Math.random()*options.length),1)
        const t=catalog[i]
        if(!t||blocked.has(i)||names.has(t.title.toLowerCase()))continue
        names.add(t.title.toLowerCase());cards.push(i)
      }
    }
    if(!cards.length)return tell('No new picks available. Try changing your filters.')
    drawn.current=[...drawn.current,...cards].slice(-30)
    deal(cards);turn(v=>v+1);open("Tonight’s Pick")
  }
  const action = (k: List, i: number, n: Icon, label: string) => <button aria-label={label} title={label} aria-pressed={p[k].includes(i)} onClick={() => mark(k, i)}><I n={n} /></button>;
  const row = (i: number, k?: List) => <div className="row" data-item={i} key={i}><button disabled={!catalog[i]} onClick={() => {
      if (panel === 'Because you loved') {
        filter({
          seeds: toggle(f.seeds, i)
        });
      } else show(i);
    }}> {catalog[i]?<><b><Picture x={catalog[i]}/></b>{catalog[i].title} · {catalog[i].format} {catalog[i].year}</>:labelsById[i]||'Loading title…'}{panel === 'Because you loved' && f.seeds.includes(i) && <I n="check" />}</button>{k && action(k, i, 'x', 'Remove from ' + labels[k])}</div>;
  const filters=<Rail taste={p.taste} adjust={taste=>{more(32);set({...p,taste})}} region={p.region} changeRegion={region=>{
    more(32)
    const services=region==='US'?usa:channels
    set({...p,region,filters:{...f,platform:f.platform.filter(v=>!(v in usa||v in channels)||v in services)}})
  }} f={f} filter={filter} total={total} close={alternatives.length} live={live} connect={connect} status={feed.busy?'Checking '+p.region+'…':feed.message||(live&&feed.resolved?'Live + local catalog':'Local catalog · availability may change')} open={s=>{query('');open(s)}}>
 <button onClick={() => {
      const name = prompt('Preset name')?.trim();
      if (name) set({
        ...p,
        presets: [...p.presets, {
          name,
          f
        }]
      });
    }}>＋ Save preset</button>
 {p.presets.map(({
      name,
      f
    }, i) => <div className="line" key={i}><button onClick={() => filter(f)}>{name}</button><button aria-label="Delete preset" onClick={() => set({
        ...p,
        presets: p.presets.filter((_, j) => j !== i)
      } )}>×</button></div>)}</Rail>;
  const why = panel==="Details"?results.find(y=>y.id===id)??alternatives.find(y=>y.id===id):undefined
  const gridProps={saved:p.saved,compare,platform:f.platform,act:(k:'show'|'compare'|List,i:number)=>k==='show'?show(i):k==='compare'?change(i):mark(k,i)}
  const intro=quiz&&<Welcome initial={{...p.taste,seeds:f.seeds.slice(0,3),exclude:f.exclude}} retake={retake} finish={finish}/>
  if(quiz)return intro
  return <><div inert={!ready}><header><nav><strong>NOCTURNAL</strong><button className="search" aria-label="Search" onClick={() => open('Search')}><I n="search" /><em>Search titles...</em><kbd>/</kbd></button><button aria-label="Watchlist" onClick={() => open('Watchlist')}><I n="save" /><em>Watchlist</em><small>{ready?p.saved.length:'…'}</small></button><button className="primary" aria-label="Surprise Me" onClick={()=>roll()}><I n="dice" /><em>Surprise Me</em></button><button className="avatar" aria-label="Taste profile" onClick={() => open('Taste profile')}><I n="user" /></button></nav></header>
 <main data-mode={p.mode}><section className="hero" style={{backgroundImage:"linear-gradient(90deg,#110e10 0%,#120f11e6 28%,#130f1133 80%),linear-gradient(0deg,#110d10aa,transparent 50%),url("+original(picks[0].backdrop)+"),url("+picks[0].backdrop+")"}}><div className="over">✦ &nbsp; THE EVENING EDIT</div><h1>Find your next <i>obsession.</i></h1><p>{hasTaste(p.taste)?'Picked for your taste. Adjust your preferences in the filters anytime.':'Start with something you love, or explore tonight’s picks.'}</p>
 <div className="wrap seeds">{f.seeds.map(i => <button key={i} onClick={() => filter({
            seeds: toggle(f.seeds, i)
          })}>{catalog[i]&&<b><Picture x={catalog[i]}/></b>}{catalog[i]?.title||labelsById[i]||'Favourite'}<I n="x" /></button>)}<button className="primary" onClick={() => {
            query('');
            open('Because you loved');
          }}><I n="plus" />Add a title</button><button onClick={() => open('Tune taste')}><I n="filter" />Tune taste</button></div><button className="heroCredit" onClick={()=>show(0)}><I n="film"/>Blade Runner 2049 · 2017</button></section>
 <section className="loungeBar">
 <button aria-expanded={expanded} aria-controls="extras" onClick={()=>expandLounge(v=>!v)}><I n="star"/>Spotlight & collections<I n="down"/></button>
  <div className="tools"><button onClick={()=>open('Compare')}>Compare {compare.length||""}</button><select title="Mood mixer" aria-label="Mood mixer" value={p.mode} onChange={e=>set({...p,mode:+e.target.value})}>{modes.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></div>
 </section>
 <div id="extras" hidden={!expanded}>{expanded&&<><section aria-label="Daily spotlight" className="spot" data-item={focus.id}><button onClick={()=>show(focus.id)}><Picture key={focus.id} x={focus} banner={original(spotlight?.backdrop||focus.backdrop)} eager/><span><small>DAILY SPOTLIGHT · {focus.format}</small><h3>{focus.title}</h3>{focus.story}<i>“{focus.reviews?.[0]}”</i></span></button>{action('saved',focus.id,'save','Toggle spotlight bookmark')}<button aria-label="Next spotlight" onClick={()=>rotate((spot+1)%picks.length)}>→</button></section>
 <Shelves show={show}/>
</>}</div>
 <section className="formats" role="group" aria-label="Media formats">{['All', ...formats].map((v, i) => <button key={v} aria-pressed={i ? f.format.includes(v) : !f.format.length} onClick={() => filter({
          format: i ? toggle(f.format, v) : []
        })}><I n={icons[i]} />{['All', 'Movies', 'TV Shows', 'Anime', 'Manga', 'Manhwa', 'Light Novels', 'Games', 'Documentaries','Books','Manhua'][i]}</button>)}</section>
 <section className={rail?"body collapsed":"body"}>{!rail && <aside aria-label="Filters">{filters}</aside>}<article aria-busy={changing||refreshing}><Active f={f} filter={filter}/><div ref={pageTop} className="line heading"><button className="desktop" aria-expanded={!rail} title="Toggle filters" aria-label="Toggle filters" onClick={() => collapse(!rail)}><I n="filter" /></button><button className="mobile" onClick={() => open('Filters')}><I n="filter" /> Filters</button><h2>{!results.length&&suggestions.length?'Close picks':'For you'}</h2><small>{refreshing?'Updating matches…':results.length?total.toLocaleString('en-US')+' exact':suggestions.length?'Based on your filters':'Checking your preferences'}</small><select aria-label="Sort recommendations" value={sort} onChange={e => {const value=e.target.value;transition(()=>{more(32);order(value)})}}><option>Best match</option><option>Newest</option><option>Title</option></select></div>
 {offset>0&&<button className="gold previous" onClick={()=>movePage(offset)}>← Previous 96 · Showing {offset+1}–{Math.min(total,limit)}</button>}
 {results.length>0&&<Grid {...gridProps} results={results} limit={Math.max(32,limit-offset)}/>}
 {(total>limit||feed.hasMore)&&<div className="paging"><button ref={sentinel} disabled={feed.busy} className="more" onClick={()=>{if(limit%96===0&&total>limit)movePage(limit+32);else if(total>limit)more(limit+32);if(feed.hasMore&&(total<=limit+32||limit+32>=feed.ids.length))feed.load()}}>{feed.busy?'Loading…':limit%96===0&&total>limit?'Next page':'Load More'}</button><label><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/> Auto-load</label></div>}
 {suggestions.length>0&&<section className="nearby">
 <div className="line">{results.length>0?<h2>Keep exploring</h2>:<h3>Closest to your picks</h3>}
 {suggestions.length>24&&<button className="gold" onClick={()=>shuffle(mix+1)}><I n="dice"/>Another mix</button>}</div>
 <p>{results.length?'More suggestions beyond your exact matches.':'No exact matches yet. Here are the closest options.'} {f.platform.length?'Your services come first. ':''}Your exclusions still apply.</p>
 <Grid {...gridProps} results={suggestions} limit={24}/>
 {suggestions.length>24&&<button className="more" onClick={e=>{shuffle(mix+1);e.currentTarget.closest('section')?.scrollIntoView({block:'start'})}}>Another mix</button>}</section>}
 {!results.length&&!suggestions.length&&!refreshing&&!feed.busy&&<p>Your exclusions or watch history rule out the remaining picks. <button className="gold" onClick={()=>open('Taste profile')}>Review history</button><button className="gold" onClick={()=>filter(defaults)}>Reset filters</button></p>}
 <footer>{p.region} · JustWatch via TMDB · AniList · <a target="_blank" rel="noopener noreferrer" href="https://openlibrary.org">Open Library</a> · <a target="_blank" rel="noopener noreferrer" href="https://rawg.io">RAWG</a> · <a target="_blank" rel="noopener noreferrer" href="https://github.com/dakoop/tmdb-tv-shows">TV snapshot</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.netflix.com/ca/browse/genre/34399">Netflix Canada movies</a></footer></article></section></main>
 {compare.length>0&&<button className="comparebar primary" onClick={()=>open('Compare')}>Compare ({compare.length})</button>}<dialog aria-labelledby="drawer-title" className={panel==="Compare"?"wide":panel==="Filters"?"filterSheet":""} ref={dialog} onCancel={() => open('')} onClick={e => {
      if (e.target === dialog.current) open('');
    }}><section key={panel}><div className="line"><h2 id="drawer-title">{panel}</h2><button aria-label="Close" onClick={() => open('')}><I n="x" /></button></div>
 {panel === 'Filters' && <>{filters}<button className="primary" onClick={() => open('')}>Show {total} titles</button></>}
 {['Search', 'Because you loved'].includes(panel) && <><input aria-label="Search titles, genres or topics" placeholder="Search titles, genres or topics" value={q} onChange={e => {query(e.target.value);expand(40)}} />{panel !== 'Search' && <button className="primary" onClick={() => open('')}>Done · {f.seeds.length} selected</button>}<p>{searchResult.total.toLocaleString("en-US")} results</p>{found.slice(0,searchLimit).map(t=>row(t.id))}{searchResult.total>searchLimit&&<button className="more" onClick={()=>expand(searchLimit+40)}>Show more</button>}</>}
 {panel === 'Tune taste' && <>{['Tone & pacing', 'Plot & twists', 'Visuals & score', 'Wildcard → Exact match'].map((s, i) => <label key={s}>{s} · {f.weights[i]}<input type="range" value={f.weights[i]} onChange={e => filter({
              weights: f.weights.map((v, j) => i === j ? +e.target.value : v)
            })} /></label>)}<button className="primary" onClick={() => open('')}>See matches</button></>}
 {panel === 'Watchlist' && (p.saved.length ? p.saved.map(i => row(i, 'saved')) : <p>Bookmark a title to save it here.</p>)}
 {panel==='Compare'&&<Comparison region={p.region} ids={compare} remove={change} show={show}/>}
 {panel === 'Taste profile' && <><details className="editTaste" open><summary>Edit preferences</summary>
 {(['format','genre','vibe','exclude'] as const).map((k,i)=>{
 const values=k==='exclude'?f.exclude:p.taste[k]
 const choices=[formats,options[1],vibes,[...new Set([...avoid,...f.exclude])]][i]
 return <section key={k}><h3>{['Favourite formats','Genres','Moods','Not in the mood for'][i]}</h3>
 <div className="wrap">{choices.map(v=><button key={v} aria-pressed={values.includes(v)} onClick={()=>{
 more(32)
 if(k==='exclude')filter({exclude:toggle(values,v)})
 else set({...p,taste:{...p.taste,[k]:toggle(values,v)}})
 }}>{v}</button>)}</div></section>
 })}
 {(['speed','weight'] as const).map(k=><label key={k}>{k==='speed'?'Slow burn ↔ Fast-paced':'Light ↔ Intense'}<input type="range" step="5" value={p.taste[k]} onChange={e=>{more(32);set({...p,taste:{...p.taste,[k]:+e.target.value}})}}/></label>)}
 <h3>Because you loved</h3>{f.seeds.map(i=><button key={i} onClick={()=>filter({seeds:toggle(f.seeds,i)})}>{catalog[i]?.title||labelsById[i]||'Favourite'} ×</button>)}
 <button className="gold" onClick={()=>{query('');open('Because you loved')}}>+ Add favourites</button>
 </details><button className="gold" onClick={()=>{open('');revisit(true)}}>Retake Taste Quiz</button><Stats seen={p.seen} liked={p.liked} notes={p.notes}/>{Object.keys(p.notes).map(i=>row(+i))}<div className="wrap"><a download="nocturnal.json" href={'data:application/json,' + encodeURIComponent(serialize(p))}>Export JSON</a><label>Import JSON<input hidden type="file" accept=".json" onChange={async e => {
                try {
                  const file = e.target.files?.[0];
                  if (file) {
                    const imported=parse(await file.text());set(imported);loadTitles(imported);canSave.current=true;
                    tell('Profile restored');
                  }
                } catch {
                  tell('Invalid profile');
                }
              }} /></label></div>{(Object.keys(labels) as List[]).map(k => <section key={k}><h3>{labels[k]} · {p[k].length}</h3>{p[k].map(i => row(i, k))}</section>)}<h3>Recently viewed</h3>{p.history.map(i => row(i))}</>}
 {panel === 'Details' && <><Detail show={show} key={id} x={x} region={p.region} />{why && <p>✦ {why.score?why.score+'% match':'Close pick'} · {why.reason}</p>}<div className="wrap"><button className="primary" onClick={() => mark('saved', id)}>{p.saved.includes(id) ? 'Remove bookmark' : 'Save to watchlist'}</button>{action('liked', id, 'heart', 'Like')}{action('seen', id, 'eye', 'Mark watched or read')}{action('hidden', id, 'hide', 'Dislike and hide')}</div><button className="gold addCompare" onClick={()=>change(id)}>{compare.includes(id)?'Remove from comparison':'Add to comparison'}</button><Editorial key={"review-"+id} x={x} notes={p.notes} save={notes=>set({...p,notes})} show={show}/></>}
 {panel === "Tonight’s Pick" && <section key={spin}><label className="switch">Go Wild<input type="checkbox" checked={wild} onChange={e=>{goWild(e.target.checked);void roll(e.target.checked)}}/></label>{deck.map(i => <div className="finalist" key={i} data-item={i}><Picture x={catalog[i]}/><button onClick={() => show(i)}>{catalog[i].title}{alternatives.some(m=>m.id===i)&&<small>Close pick · {regionalPlatforms(catalog[i],p.region)[0]||'Availability unknown'}</small>}</button><button className="primary" onClick={() => {
              if (!p.saved.includes(i)) mark('saved', i);
              tell('Locked in · ' + catalog[i].title);
              open('');
            }}>Lock in</button></div>)}<button onClick={()=>roll()}><I n="dice" />Reroll</button></section>}
 </section>{toast && <output>{toast}</output>}</dialog>{!panel && toast && <output>{toast}</output>}</div></>;
}
