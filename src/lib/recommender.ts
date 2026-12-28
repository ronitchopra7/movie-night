import { catalog, type Title } from '../data/catalog.ts';
import {values,type Taste,type Filters} from './preferences.ts'
export * from './preferences.ts'
import {scorePool,identity,included,matchesStatus} from './scoring.ts'
export function rank(f: Filters, liked: number[], hidden: number[], seen: number[], pool:Title[]=catalog,taste?:Taste) {
 return scorePool(catalog,f,liked,hidden,seen,pool,taste)
}

type Match=ReturnType<typeof rank>[number]
const reading=new Set(['Book','Manga','Light Novel','Manhwa','Manhua'])
export function nearby(f:Filters,exact:Match[],liked:number[],hidden:number[],seen:number[],pool:Title[]=catalog){
 const blocked=new Set([...exact.map(x=>x.id),...liked,...hidden,...seen,...f.seeds].map(i=>identity(catalog[i])))
 const books=f.format.some(v=>reading.has(v))||!!(f.edition.length||f.commitment.length)
 const games=f.format.includes('Game')
 const preferred=new Set(f.format.length?f.format:books?Array.from(reading):['Movie','TV Show','Anime','Documentary'])
 const refs=[...new Set([...f.seeds,...liked])].map(id=>catalog[id])
 const taste=new Set(refs.flatMap(x=>[...x.mood,...x.genre,...x.topic]))
 const candidates:{x:Title;points:number;why:string;missing:number}[]=[]
 for(const x of pool){
  if(!matchesStatus(x,f.status))continue
  const same=preferred.has(x.format)
  if(!same&&!(books&&reading.has(x.format))&&!(games&&x.format==='Game')&&
    !((!books&&!games||f.format.some(v=>!reading.has(v)&&v!=='Game'))&&['Movie','TV Show','Anime','Documentary'].includes(x.format)))continue
  const platforms=f.free?x.platform.filter(v=>included.has(v)):x.platform
  if(f.free&&!platforms.length)continue
  if(f.exclude.length&&values(x,'exclude').some(v=>f.exclude.includes(v)))continue
  if(blocked.has(identity(x)))continue
  const service=x.platform.find(v=>f.platform.includes(v)&&(!f.free||included.has(v)))
  const onService=!f.platform.length||!!service
  const missing:string[]=[]
  let points=(onService?140:x.platform.length?25:0)+(same?70:0)
  for(const k of ['genre','topic','mood','duration','commitment','edition'] as const){
    if(!f[k].length)continue
    if(values(x,k).some(v=>f[k].includes(v)))points+=k==='genre'?12:8
    else missing.push(({topic:'topic',duration:'length',commitment:'length',genre:'genre',mood:'mood',edition:'edition'})[k])
  }
  if(f.since&&!(+x.year>=f.since))missing.push('year')
  if(f.pace||f.intensity)points+=x.mood.some(v=>f.pace==='Fast'||f.intensity==='Intense'?['Adrenaline','Cathartic'].includes(v):['Cozy','Dreamy'].includes(v))?5:0
  if(f.pace==='Slow Burn'&&x.topic.includes('Slow Burn'))points+=6
  if(taste.size)points+=Math.min(18,values(x,'exclude').filter(v=>taste.has(v)).length*5)
  points+=(x.poster?4:0)+(x.imdb?2:0)+(x.rating||0)+((x.id*31)%17)/17
  const why=!onService?(platforms.length?'Other service · '+platforms[0]:'Availability unknown'):!same?(service?'Also on '+service:'Different format')+' · '+x.format:missing.length?'Flexible '+missing.slice(0,2).join(' & '):'More like this'
  candidates.push({x,points,why,missing:missing.length+Number(!same)+Number(!onService)})
 }
 candidates.sort((a,b)=>b.points-a.points)
 const best:Match[]=[]
 for(const {x,why,points} of candidates){
  const key=identity(x)
  if(blocked.has(key))continue
  blocked.add(key)
  best.push({id:x.id,format:x.format,title:x.title,year:x.year,platform:f.free?x.platform.filter(v=>included.has(v)):x.platform,score:0,raw:points,reason:why})
  if(best.length===1600)break
 }
 return best
}
