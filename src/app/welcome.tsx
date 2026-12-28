import {useEffect,useRef,useState} from 'react'
import {formats,picks,catalog,type Title} from '../data/library'
import {avoid,vibes,type Taste} from '../lib/preferences'
import {Picture} from './lounge'
import {I,type Icon} from './icons'

export type Answers=Taste & {exclude:string[];seeds:number[]}
const labels=['Movies','TV Shows','Anime','Manga','Manhwa','Light Novels','Games','Documentaries','Books','Manhua']
const icons:Icon[]=['film','tv','star','book','book','book','game','camera','book','book']
const genres=['Sci-Fi','Thriller','Mystery','Fantasy','Psychological','Romance','Slice of Life','Drama','Noir','Action','Horror','Comedy','Adventure','Crime','History','Animation','Family','Music','Sports','Strategy','RPG']
const headings=['Welcome to Nocturnal.','What do you reach for?','Which genres pull you in?','Set the mood.','What stayed with you?']
const copy=['Tell us what pulls you in, and we’ll curate tonight’s pick.','Choose as many as you like. You can still browse everything.','Pick your favourites, or leave it open.','Set a pace and a tone. The middle keeps both open.','Choose up to three favourites, or skip this step.']
function flip<T>(arr:T[],value:T){return arr.includes(value)?arr.filter(x=>x!==value):[...arr,value]}
export function Welcome({initial,retake,finish}:{initial:Answers;retake:boolean;finish:(a?:Answers)=>void}){
 const [a,set]=useState(initial)
 const [step,go]=useState(retake?1:0)
 const [leaving,leave]=useState(false)

 const top=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{top.current?.focus({preventScroll:true});window.scrollTo(0,0)},[step])
 function choices(key:'format'|'genre'|'vibe'|'exclude',options:string[]){
  return <div className={'answers '+key}>{options.map((v,i)=><button key={v} aria-pressed={a[key].includes(v)} onClick={()=>set({...a,[key]:flip(a[key],v)})}>
   {key==='format'?<><I n={icons[i]}/>{labels[i]}</>:v}
   {a[key].includes(v)&&<I n="check"/>}
  </button>)}</div>
 }
 const favourites=[...initial.seeds.map(id=>catalog[id]),...[0,1,2,6,11,14,15,36,12,8,33,66,58,81,65,42,3,5].map(i=>picks[i]),catalog[156270]]
  .filter((x,i,all):x is Title=>!!x&&all.findIndex(y=>y?.id===x.id)===i)
  .sort((x,y)=>Number(a.format.includes(y.format))-Number(a.format.includes(x.format)))
 return <main className={'welcome'+(step?' steps':'')+(leaving?' exiting':'')} style={{backgroundImage:'linear-gradient(90deg,#0c0a0ef7,#100c0fc9 50%,#140e1166),linear-gradient(0deg,#0c0a0f,transparent 65%),url('+picks[0].backdrop?.replace('/w1280/','/original/')+')'}}>
 <nav><strong>NOCTURNAL</strong><button onClick={()=>finish()}>{retake?'Cancel':'Skip for now'}</button></nav>
 <section key={step}>
 {step>0&&<div className="track"><span>YOUR TASTE &nbsp; / &nbsp; 0{step} OF 04</span><progress aria-label="Taste quiz progress" max={4} value={step}/></div>}
 {!step&&<div className="over">✦ &nbsp; YOUR PRIVATE CINEMA & LIBRARY</div>}
 <h1 tabIndex={-1} ref={top}>{step?headings[step]:<>Welcome to <i>Nocturnal.</i></>}</h1>
 <p>{copy[step]}</p>
 {step===1&&choices('format',formats)}
 {step===2&&choices('genre',genres)}
 {step===3&&<>
 {choices('vibe',vibes)}
 <div className="scales">{(['speed','weight'] as const).map((k,i)=><label key={k}><span>{i?'Light':'Slow burn'}<span>{i?'Heavy / intense':'Fast-paced'}</span></span>
 <input type="range" min="0" max="100" step="5" value={a[k]} onChange={e=>set({...a,[k]:+e.target.value})}/></label>)}</div>
 <h2>Not in the mood for</h2>{choices('exclude',avoid)}</>}
 {step===4&&<div className="favourites">{favourites.map(x=><button key={x.id} aria-pressed={a.seeds.includes(x.id)} disabled={a.seeds.length>=3&&!a.seeds.includes(x.id)} onClick={()=>set({...a,seeds:flip(a.seeds,x.id)})}><Picture x={x}/><span>{x.title}</span><small>{x.format}</small>{a.seeds.includes(x.id)&&<I n="check"/>}</button>)}</div>}
 <div className="quizActions">{step>0&&<button onClick={()=>go(step-1)}>← Back</button>}
 <button className="primary" disabled={leaving} onClick={()=>{if(step===4){leave(true);finish(a)}else go(step+1)}}>{leaving?'Tuning your lounge…':step===0?'Start':step===4?'Enter Nocturnal':'Continue'} <span aria-hidden="true">→</span></button></div>
 </section></main>
}
