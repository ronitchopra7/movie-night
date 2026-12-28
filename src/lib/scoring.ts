import type {Title} from '../data/catalog'
import {groups,values,hasTaste,fitsVibe,type Taste,type Filters} from './preferences.ts'
export const identity=(x:Title)=>[x.format,x.title.trim().toLowerCase(),x.year].join('|')
export const included=new Set(['Tubi TV','CBC Gem','CTV','Hoopla','Plex','Webtoon','Libby / Library','Library','MangaPlus'])
// This loop runs once per candidate/reference pair, often millions of times.
function overlap(a:string[],b:string[]){
 for(let i=0;i<a.length;i++)if(b.includes(a[i]))return true
 return false
}
export function matchesStatus(x:Title,status:string){
 if(!status)return true
 if(status==='Upcoming')return x.status==='Upcoming'||x.status==='NOT YET RELEASED'
 if(status==='Airing'||status==='Ongoing')return x.status==='Ongoing'||x.status==='Airing'||!!x.parts?.some(p=>p.status==='Airing')
 if(status==='Standalone')return x.status==='Standalone'||!!x.commitment?.includes('Standalone')
 return x.status===status
}
export function scorePool(catalog:Title[],f: Filters, liked: number[], hidden: number[], seen: number[], pool:Title[],taste?:Taste) {
  const refs = [...new Set([...f.seeds, ...liked])].map(i => catalog[i]).filter(Boolean);
  const profile=hasTaste(taste)?taste:undefined
  // Numeric IDs are sufficient unless a candidate shares a name with a
  // blocked edition. Avoid normalizing every title on every profile change.
  const blockedRows=[...hidden,...seen,...f.seeds,...liked].map(i=>catalog[i]).filter(Boolean)
  const blocked=new Set(blockedRows.map(identity))
  const blockedTitles=new Set(blockedRows.map(x=>x.title.trim().toLowerCase()))
  const [tone, plot, look, exact] = f.weights;
  const possible=profile?31*Number(!!profile.format.length)+13*Number(!!profile.genre.length)+12*Number(!!profile.vibe.length):0
  const skip=new Set([...hidden,...seen,...f.seeds,...liked]);
  const active=groups.filter(k=>f[k].length);
  const out: {id:number;title:string;year:string;format:string;feature?:number;platform:string[];score:number;raw:number;reason:string}[]=[]
  for(const x of pool){
    if (skip.has(x.id)||!matchesStatus(x,f.status))continue
    if(blocked.size&&blockedTitles.has(x.title.trim().toLowerCase())&&blocked.has(identity(x)))continue
    if(f.since&&!(+x.year>=f.since))continue
    if(f.intensity&&!(f.intensity==='Cozy'?x.mood.some(m=>m==='Cozy'||m==='Dreamy'):x.mood.some(m=>m==='Adrenaline'||m==='Cathartic')))continue
    if(f.pace&&!(f.pace==='Slow Burn'?x.topic.includes('Slow Burn')||/slow|patient|measured/i.test(x.pacing||''):x.mood.includes('Adrenaline')||/fast|brisk/i.test(x.pacing||'')))continue
    let hits=0,pass=true
    for(const k of active){
      let n=0
      for(const v of values(x,k))if(f[k].includes(v))n++
      if(k==='exclude'?n>0:!n){pass=false;break}
      hits+=n
    }
    if(!pass)continue
    if (f.free && !x.platform.some(p => (!f.platform.length || f.platform.includes(p)) && included.has(p))) continue;
    let best=0,sum=0,reference=''
    for(const y of refs){
      const sameLength=x.duration!=='Unspecified'&&x.duration===y.duration
      const points=tone*(Number(overlap(x.mood,y.mood))+.25*Number(sameLength))
        +plot*(Number(overlap(x.topic,y.topic))+.6*Number(overlap(x.genre,y.genre)))
        +look*Number(!!x.style&&x.style===y.style)+40*Number(x.link===y.id||y.link===x.id)
        +12*Number(x.format===y.format)
      sum+=points
      if(points>best){best=points;reference=y.title}
    }
    const fit=refs.length?Math.min(1,(best*.7+sum*.3/refs.length)/(55+tone*.8+plot*.8+look*.55)):0
    const boost = hits * 1.2;
    const wildcard = (x.id * 37 + 17) % 101 / 100;
    let raw = refs.length ? 51 + 45 * (fit * exact + wildcard * (100 - exact)) / 100 : (x.feature!==undefined ? 98-x.feature*.29 : 48 + wildcard*12 + Math.max(0,(Number(x.year)||0)-2000)*.08 + (x.rating||0)*2.3 + (x.poster?3:0) + (x.remote?4:0)) + (75 - exact) * wildcard * .25;
    let reason=best>=30?'Because you loved '+reference:undefined
    if(profile){
      const genre=profile.genre.find(g=>x.genre.includes(g))
      const mood=profile.vibe.find(v=>fitsVibe(x,v))
      const format=profile.format.includes(x.format)
      const speed=profile.speed===50?0:x.topic.includes('Slow Burn')||/slow|patient/i.test(x.pacing||'')?-1:fitsVibe(x,'High-Adrenaline')?1:x.mood.includes('Cozy')?-0.6:0
      const weight=profile.weight===50?0:fitsVibe(x,'Dark & Gritty')||x.mood.includes('Adrenaline')?1:x.mood.includes('Cozy')||x.genre.includes('Comedy')?-1:0
      const delta=(profile.speed-50)*speed/10+(profile.weight-50)*weight/10
      const affinity=(format?31:0)+(genre?13:0)+(mood?12:0)
      const baseScore=x.feature!==undefined&&!refs.length?Math.min(82,raw):raw
      const quality=refs.length?Math.min(4,((x.rating||3.5)-3.5)*3)+(x.feature!==undefined?2:0):0
      raw=45+(baseScore-48)*.42+(possible?39*affinity/possible:20)+delta+quality
      if(!reason)
       reason=genre?'Because you like '+genre:mood?'Your '+mood.toLowerCase()+' mood':format?'A favourite format · '+x.format:delta>0?'Matches your preferred pace':'A change of pace'
    }
    if(f.score&&Math.round(raw+boost)<f.score)continue
    const first=x.mood[0],second=x.topic[0]||x.genre[0]
    out.push({id:x.id,title:x.title,format:x.format,year:x.year,platform:f.free?x.platform.filter(v=>included.has(v)):x.platform,feature:x.feature,
      score: Math.min(99, Math.round(raw + boost)),
      reason: reason ?? (first?(second?first+' · '+second:first):x.creator||x.format),
      raw: raw + boost
    })
  }
  return out.sort((a, b) => b.raw - a.raw);
}

