import type {Title} from '../data/catalog'
export type Part={label:string;year:string;episodes?:number;poster?:string;story?:string;score?:number;status?:string;ani?:number;number?:number;season?:number}
const suffix=/[\s:–—-]+(?:\(?((?:the )?final season|(?:season|part|cour|series|s)\s*(?:\d+|[ivx]{1,5})|(?:\d+(?:st|nd|rd|th)|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) (?:season|cour)|II|III|IV|VI|VII|VIII|IX|V|X)\)?)\s*$/i
const ordinals=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth']
const roman=['i','ii','iii','iv','v','vi','vii','viii','ix','x']
function ordinal(value:string){
 const token=value.toLowerCase()
 return parseInt(token)||roman.indexOf(token)+1||ordinals.indexOf(token)+1||undefined
}
export function seasonLabel(title:string){
 const labels:string[]=[]
 let current=title.trim(),season:number|undefined
 let m=current.match(suffix)
 while(m){
  const text=m[1].toLowerCase()
  const kind=text.includes('cour')?'Cour':text.includes('part')?'Part':'Season'
  const token=text.replace(/(season|cour|part|series|^s(?=\d))/g,'').trim()
  const n=ordinal(token)
  if(kind==='Season'&&n)season=n
  labels.unshift(n?kind+' '+n:'Final Season')
  current=current.slice(0,m.index).trim()
  m=current.match(suffix)
 }
 return {label:labels.join(' · '),season}
}
const aliases:Record<string,string>={'haikyuu!!':'Haikyu!!','haikyuu!!: karasuno koukou vs shiratorizawa gakuen koukou':'Haikyu!!','shingeki no kyojin':'Attack on Titan','boku no hero academia':'My Hero Academia','kimetsu no yaiba':'Demon Slayer','demon slayer: kimetsu no yaiba':'Demon Slayer'}
export function baseName(name:string){
 let s=name.trim()
 while(suffix.test(s))s=s.replace(suffix,'').trim()
 return Object.hasOwn(aliases,s.toLowerCase())?aliases[s.toLowerCase()]:s
}
export function summary(parts:Part[],year:string){
 const years=parts.map(p=>p.year).filter(y=>/^\d{4}$/.test(y)).sort()
 const count=new Set(parts.map(p=>p.season||p.label)).size
 const eps=parts.every(p=>p.episodes)?parts.reduce((a,p)=>a+p.episodes!,0):0
 const scores=parts.flatMap(p=>p.score?[p.score]:[])
 return {span:years.length&&years[0]!==years.at(-1)?years[0]+'–'+years.at(-1):years[0]||year,
 length:count+(count===1?' Season':' Seasons')+(eps?' · '+eps+' eps':''),
 average:scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:undefined}
}
function preset(x:Title):Part[]|undefined{
 if(x.format==='Anime'&&x.title==='Haikyu!!'){
 return [25,25,10,13,12].map((episodes,i)=>({episodes,label:['Season 1','Season 2','Season 3','Season 4','Season 4 · Part 2'][i],year:String([2014,2015,2016,2020,2020][i]),ani:[20464,20992,21698,106625,113538][i],season:[1,2,3,4,4][i],status:'Completed'}))
 }
 if(x.format==='Anime'&&x.title==='My Hero Academia'){
 return [13,25,25,25,25,25,21,11].map((episodes,i)=>({episodes,label:'Season '+(i+1),year:String([2016,2017,2018,2019,2021,2022,2024,2025][i]),ani:[21459,21856,100166,104276,117193,139630,163139,182896][i],status:'Completed'}))
 }
 if(x.format==='Anime'&&x.title==='Demon Slayer'){
 return [26,7,11,11,8].map((episodes,i)=>({episodes,label:['Season 1','Mugen Train','Entertainment District','Swordsmith Village','Hashira Training'][i],season:[1,2,2,3,4][i],year:String([2019,2021,2021,2023,2024][i]),ani:[101922,129874,142329,145139,166240][i],status:'Completed'}))
 }
 if(x.format==='Anime'&&x.title==='Attack on Titan'){
 const stories=['A breach in the walls changes the future of three childhood friends.','The Scouts race to locate a new breach inside their territory.','The Scouts face pressure from within the walls.','The regiment returns to Shiganshina in search of answers.','Across the sea, young recruits train for a war they inherited.','Competing visions of freedom divide old allies.','The remaining fighters face a final choice about the future of their world.']
 return [16498,20958,99147,104578,110277,131681,146984].map((ani,i)=>({
 ani,season:[1,2,3,3,4,4,4][i],label:['Season 1','Season 2','Season 3','Season 3 · Part 2','Final Season','Final Season · Part 2','Final Chapters'][i],
 year:['2013','2017','2018','2019','2020','2022','2023'][i],episodes:[25,12,12,10,16,12,2][i],story:stories[i],status:'Completed'}))
 }
 const data=x.format==='TV Show'&&x.external===60059?[[2015,2016,2017,2018,2020,2022],[10,10,10,10,10,13]]:
 x.format==='TV Show'&&x.external===66732?[[2016,2017,2019,2022,2025],[8,9,8,9,8]]:undefined
 return data?.[0].map((year,i)=>({label:'Season '+(i+1),year:String(year),number:i+1,episodes:data[1][i],status:'Completed'}))
}
// Only index serial formats. Provider identifiers and explicit continuation edges
// take precedence over suffixes. Keep same-name remakes in separate year buckets.
export function seriesIndex(rows:Title[]){
 const groups=new Map<number,Title[]>(),root=new Map<number,number>()
 const keys=new Map<string,number>(),names=new Map<string,number[]>()
 const original=new Map<number,Title>()
 function add(x:Title){
 if(!['Anime','TV Show'].includes(x.format))return
 if(original.has(x.id)){
 const id=root.get(x.id)!
 const prior=original.get(x.id)!
 prior.platform=x.platform
 return id
 }
 original.set(x.id,x)
 const prefix=x.format+'|',name=baseName(x.title),key=prefix+name.toLowerCase()
 const keysFor=[x.external&&prefix+'ext'+x.external,x.imdb&&prefix+x.imdb,x.imdbId&&prefix+x.imdbId,...(x.relations||[]).map(n=>prefix+'ext'+n)].filter((k):k is string=>!!k)
 if(x.format==='Anime'){
 const known=preset({...x,title:name})
 for(const p of known||[])if(p.ani)keysFor.push(prefix+'ext'+p.ani)
 }
 const related=keysFor.flatMap(k=>keys.has(k)?[keys.get(k)!]:[])
 const same=names.get(key)||[]
 const explicit=suffix.test(x.title)
 for(const i of same){
 const t=original.get(i)!
 if(!explicit&&!suffix.test(t.title)&&x.external&&t.external&&x.external!==t.external)continue
 if(t.year===x.year||explicit||suffix.test(t.title)||t.year==='—'||x.year==='—')related.push(i)
 }
 const ids=new Set(related.map(i=>root.get(i)!))
 const members=[x,...Array.from(ids).flatMap(i=>groups.get(i)!)]
 for(const i of ids)groups.delete(i)
 members.sort((a,b)=>Number(suffix.test(a.title))-Number(suffix.test(b.title))||Number(!!a.remote)-Number(!!b.remote)||(+a.year||9999)-(+b.year||9999)||a.id-b.id)
 const id=members[0].id
 groups.set(id,members)
 for(const t of members)root.set(t.id,id)
 for(const k of keysFor)keys.set(k,x.id)
 same.push(x.id);names.set(key,same)
 return id
 }
 function materialize(id:number){
 const members=groups.get(id)!
 const first=members[0],title=baseName(first.title)
 const result={...first,title}
 const parts=preset(result)||[]
 const known=parts.length>0
 const seasons=new Set<string>()
 for(const t of members){
 if(t.poster&&(!result.poster||result.poster.includes('images.metahub.space')&&t.poster.includes('anilist.co'))){
  if(result.poster&&!result.altCover)result.altCover=result.poster
  result.poster=t.poster
 }
 if(!result.backdrop&&t.backdrop)result.backdrop=t.backdrop
 if(t.story&&(!result.story||t.remote&&t.story.length>result.story.length&&baseName(t.title)===title&&!suffix.test(t.title)))result.story=t.story
 if(!result.creator&&t.creator)result.creator=t.creator
 if(!result.status&&t.status&&t.format==='TV Show')result.status=t.status
 if(!result.external&&baseName(t.title)===title&&!suffix.test(t.title))result.external=t.external
 if(!result.rating&&t.rating)result.rating=t.rating
 if(!result.imdb&&t.imdb)result.imdb=t.imdb
 if(known){
  const p=parts.find(p=>p.ani&&p.ani===t.external)
  if(p){p.poster=t.poster;p.score=t.rating?t.rating*2:undefined}
  continue
 }
 if(members.length===1)continue
 const meta=seasonLabel(t.title)
 const label=meta.label||(baseName(t.title)===title?'Season 1':t.title)
 const token=label.toLowerCase()
 if(seasons.has(token))continue
 seasons.add(token)
 parts.push({label,season:meta.season||(label==='Season 1'?1:undefined),year:t.year,ani:t.format==='Anime'?t.external:undefined,episodes:Number(t.length.match(/^(\d+) ep/)?.[1])||undefined,score:t.rating?t.rating*2:undefined,poster:t.poster,story:t.story,status:t.status})
 }
 if(known||parts.length>1){
 if(known&&parts[0].ani)result.external=parts[0].ani
 if(known)result.year=parts[0].year
 if(!result.status&&parts.some(p=>p.status==='Airing'))result.status='Airing'
 result.parts=parts.sort((a,b)=>(+a.year||9999)-(+b.year||9999)||(a.season||99)-(b.season||99))
 if(title==='Attack on Titan'&&result.format==='Anime'){result.external=16498;result.imdb='tt2560140';result.poster??='https://images.metahub.space/poster/medium/tt2560140/img'}
 }
 if(members.length>1){
 result.platform=[...new Set(members.flatMap(t=>t.platform))]
 result.genre=[...new Set(members.flatMap(t=>t.genre))]
 const links=[...new Set(members.flatMap(t=>t.versions||[]).map(i=>root.get(i)??i).filter(i=>i!==id))]
 if(links.length)result.versions=links
 else delete result.versions
 }
 if(result.versions)result.versions=[...new Set(result.versions.map(i=>root.get(i)??i).filter(i=>i!==id))]
 rows[id]=result
 }
 for(const x of rows)add(x)
 for(const x of rows)if(x.versions)x.versions=[...new Set(x.versions.map(i=>root.get(i)??i).filter(i=>i!==(root.get(x.id)??x.id)))]
 for(const [id,m] of groups)if(m.length>1||preset(m[0])||Object.hasOwn(aliases,m[0].title.toLowerCase()))materialize(id)
 return {canonical:(id:number)=>root.get(id)??id,extend(items:Title[]){
 const touched=new Set<number>()
 for(const x of items){const id=add(x);if(id!==undefined)touched.add(id)}
 for(const id of touched)if(groups.has(id))materialize(id)
 }}
}
