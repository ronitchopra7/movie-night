import {memo,useEffect,useMemo,useRef,useState} from 'react'
import {catalog,versionsOf} from '../data/library'
import {picture,readyArt,rejectArt,restoredArt,rememberArt,retryArt} from '../lib/artwork'
import type {rank} from '../lib/recommender'
import {useTvSummary} from './parts'
import {summary} from '../lib/series'
import {I} from './icons'
type Match=ReturnType<typeof rank>[number]
type EventKind='saved'|'seen'|'hidden'|'show'|'compare'
type Props={results:Match[];limit:number;saved:number[];compare:number[];platform:string[];act:(key:EventKind,id:number)=>void}

export function Artwork({id,poster,banner,eager,onUnavailable}:{onUnavailable?:(id:number)=>void;id:number;banner?:string;eager?:boolean;poster?:boolean}){
 const x=catalog[id]
 const element=useRef<HTMLSpanElement>(null)
 const [src,set]=useState(()=>banner||readyArt(id)||x.poster||x.backdrop||'')
 const [bad,fail]=useState(false)
 const tries=useRef(0)
 const image=useRef<HTMLImageElement>(null)
 const [loaded,show]=useState('')
 // A cached failure can occur before React attaches the image listeners.
 useEffect(()=>{
  const img=image.current
  if(!img||!src)return
  let settled=false
  function finish(){
   if(!img||settled)return
   settled=true
   if(img.complete&&img.naturalWidth>=110&&img.naturalHeight>=110){
    clearTimeout(deadline)
    show(src)
    if(src!==banner)rememberArt(x,src)
   }else{
    if(img.complete&&img.hasAttribute?.('srcset')&&img.currentSrc&&img.currentSrc!==src&&!tries.current){
     tries.current++
     img.removeAttribute('srcset')
     img.src=src
     settled=false
     return
    }
    rejectArt(id,src)
    if(++tries.current>=4){fail(true);}
    set('')
   }
  }
  img.addEventListener('load',finish)
  img.addEventListener('error',finish)
  // Start the deadline only near the viewport, never while lazy loading offscreen.
  let deadline=0
  const watch=()=>{if(!settled&&!deadline)deadline=window.setTimeout(finish,15000)}
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){observer?.disconnect();watch()}
  },{rootMargin:'440px'})
  if(img.complete)finish()
  if(!settled){
   if(observer)observer.observe(img)
   else watch()
  }
  return()=>{
   clearTimeout(deadline);observer?.disconnect()
   img.removeEventListener('load',finish)
   img.removeEventListener('error',finish)
  }
 },[id,src,banner,x])
 useEffect(()=>{
  if(bad)return
  const cached=restoredArt(x)
  if(!banner&&cached&&cached!==src&&!tries.current){set(cached);return}
  if(src)return
  const control=new AbortController()
  const load=()=>picture(x,control.signal).then(url=>{if(control.signal.aborted)return;if(url)set(url);else{fail(true);}})
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){observer?.disconnect();void load()}
  },{rootMargin:'440px'})
  if(observer&&element.current)observer.observe(element.current)
  else void load()
  return()=>{control.abort();observer?.disconnect()}
 },[x,src,bad,id,banner])
 useEffect(()=>{if(bad)onUnavailable?.(id)},[bad,id,onUnavailable])
 if(bad)return <span hidden className="missingArt"/>
 const visible=!!src&&loaded===src
 const responsive=src.startsWith('https://image.tmdb.org/t/p/w780/')&&!tries.current
 return <span ref={element} className={(poster?'artwork':'picture')+(visible?'':' pending')}>
   {src&&<img key={src} ref={image} className={visible?'lit':''} src={src} srcSet={responsive?src+' 780w, '+src.replace('/w780/','/original/')+' 1560w':undefined} sizes={responsive?'(max-width:600px) 45vw, 280px':undefined} alt=""  referrerPolicy="no-referrer" loading={eager?'eager':'lazy'} decoding="async" fetchPriority={eager?'high':'auto'}/>}
 </span>
}
const Tile=memo(function Tile({eager,id,reason,score,saved,compared,platform,act,brief,onUnavailable}:{brief:boolean;onUnavailable:(id:number)=>void;eager:boolean;id:number;reason:string;score:number;saved:boolean;compared:boolean;platform:string;act:Props['act']}){
 const x=catalog[id]
 const versions=[...new Set(versionsOf(x).filter(t=>t.format!==x.format).map(t=>t.editionLabel||t.format))]
 const element=useRef<HTMLElement>(null)
 const tv=useTvSummary(x,element)
 const parts=tv?.parts||x.parts
 const series=parts?.length?summary(parts,x.year):undefined
 const score10=tv?.rating?tv.rating*2:series?.average||(x.rating?x.rating*2:undefined)
 const genres=x.genre.slice(0,2).join(' · ')
 const feel=[...new Set([...x.mood.slice(0,1),...x.topic.slice(0,1),x.pacing].filter(Boolean))].join(' · ')
 function shine(event:React.PointerEvent<HTMLButtonElement>){
  if(event.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const target=event.currentTarget
  const {left,top,width,height}=target.getBoundingClientRect()
  target.style.setProperty('--shine-x',((event.clientX-left)/width*100).toFixed(1)+'%')
  target.style.setProperty('--shine-y',((event.clientY-top)/height*100).toFixed(1)+'%')
 }
 const inspect=()=>act('show',id)
 return <section ref={element} data-item={id} data-mood={x.mood[0]} className={brief?"card brief":"card"}>
 <button className="poster" onPointerMove={shine} aria-label={x.title+' · '+x.format+' · '+(score?score+'% match':'Close pick')} onClick={inspect}>{brief?<span className="tasteNote">
  <I n={x.format==='Movie'?'film':x.format==='TV Show'?'tv':x.format==='Game'?'game':x.format==='Documentary'?'camera':x.format==='Anime'?'star':'book'}/>
  <span>{genres||x.creator||x.format}</span>
  <span>{feel||reason||[x.year,x.length].filter(v=>v&&v!=='—').join(' · ')}</span>
 </span>:<Artwork onUnavailable={onUnavailable} eager={eager} id={id} poster/>}
 <small>✦ {score?score+'% match':'Close pick'}</small><em>{x.format==='TV Show'?'TV':x.format}</em>
 {!!versions.length&&<span className="also" title={versions.join(' · ')}>Also in {versions.slice(0,2).join(' · ')}{versions.length>2?' +'+(versions.length-2):''}</span>}</button>
 <button aria-label={'Save '+x.title} aria-pressed={saved} onClick={()=>act('saved',id)}><I n="save"/></button>
 <div className="info"><button title={x.title} onClick={inspect}>{x.title}</button><small>{series?[series.span,score10?'★ '+score10.toFixed(1)+'/10':''].filter(Boolean).join(' · '):[x.year,x.length].filter(v=>v!=='—').join(' · ')||x.format}</small>{series&&<small className="seasonCount">{series.length}</small>}
 <p className="hook">{(x.story||(brief&&x.creator)||x.genre.join(' · ')||x.creator||x.format).slice(0,220)}</p><p>{reason}</p>
 <button className="addCompare" aria-pressed={compared} onClick={()=>act('compare',id)}>{compared?'✓ Comparing':'+ Compare'}</button>
 <div className="line">{platform&&<span title={platform}>{platform}</span>}
 <button title="Mark watched or read" aria-label={'Mark '+x.title+' watched or read'} onClick={()=>act('seen',id)}><I n="eye"/></button>
 <button title="Hide" aria-label={'Hide '+x.title} onClick={()=>act('hidden',id)}><I n="hide"/></button></div></div></section>
})
export function Grid({results,limit,saved,compare,platform,act}:Props){
 const actions=useRef(act)
 useEffect(()=>{actions.current=act},[act])
 const dispatch=useMemo<Props['act']>(()=>(k,id)=>actions.current(k,id),[])
 const [missing,mark]=useState<Set<number>>(()=>new Set())
 const onUnavailable=useMemo(()=>(id:number)=>mark(prev=>{
  if(prev.has(id))return prev
  const next=new Set(prev)
  if(next.size>=500)next.delete(next.values().next().value!)
  return next.add(id)
 }),[])
 const retry=useMemo(()=>()=>{retryArt();mark(new Set())},[])
 useEffect(()=>{
  window.addEventListener('online',retry)
  return ()=>window.removeEventListener('online',retry)
 },[retry])
 const visible=useMemo(()=>results.slice(0,limit).filter(m=>catalog[m.id]),[results,limit])
 return <>

 <div className="grid">{visible.map((m,index)=>
  <Tile brief={missing.has(m.id)} onUnavailable={onUnavailable} eager={index<4} key={m.id} id={m.id} score={m.score} reason={m.reason}
   saved={saved.includes(m.id)} compared={compare.includes(m.id)}
   platform={m.platform.find(v=>platform.includes(v))||m.platform[0]} act={dispatch}/>
 )}</div>
 {visible.some(m=>missing.has(m.id))&&<div className="artRecovery">
  <button className="gold" onClick={retry}>Retry artwork</button>
 </div>}
 </>
}
