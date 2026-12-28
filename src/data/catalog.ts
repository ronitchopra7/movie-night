import type {Review,Rating} from '../lib/api/metadata'
export const split = (s: string) => s.split(',');
export const formats = split('Movie,TV Show,Anime,Manga,Manhwa,Light Novel,Game,Documentary,Book,Manhua');
const curated = `Blade Runner 2049|0|2017|2h 44m|Sci-Fi,Noir|Existential,Cyberpunk,Slow Burn|Cerebral,Melancholic|Max/HBO,Prime Video|Neon|7|A replicant hunter uncovers a birth that could unravel the order of his city.
Frieren|2|2023|28 ep · S1|Fantasy,Slice of Life|Found Family,Cozy Healing|Dreamy,Cozy|Crunchyroll|Pastoral|10|An immortal elf retraces a journey to understand the friends she outlived.
True Detective|1|2014|8 ep · S1|Mystery,Thriller,Noir|Slow Burn,Existential|Cerebral,Melancholic|Max/HBO|Earthy|4|Two Louisiana detectives revisit a ritual murder across seventeen years.
Cyberpunk: Edgerunners|2|2022|10 ep|Sci-Fi,Action|Cyberpunk,Found Family|Adrenaline,Cathartic|Netflix|Neon|0|A student buys his way into a mercenary crew with a stolen implant.
Monster|2|2004|74 ep|Psychological,Thriller|Slow Burn,Revenge|Cerebral|Netflix|Earthy|2|A surgeon hunts the boy whose life he once saved.
Succession|1|2018|4 seasons|Drama,Comedy|Slow Burn,Heist|Cerebral|Max/HBO|Earthy|16|A media dynasty tears itself apart over a throne that refuses to empty.
Chainsaw Man|3|2018|Serial|Action,Fantasy|Found Family,Revenge|Adrenaline|MangaPlus,Viz|Ink|3|A broke devil hunter merges with his chainsaw companion.
Arrival|0|2016|1h 56m|Sci-Fi,Drama|Existential,Slow Burn|Cerebral,Melancholic|Prime Video,Library|Cosmic|9|A linguist tries to decode an alien language before diplomacy collapses.
Dune|0|2021|2h 35m|Sci-Fi,Fantasy|Survival,Revenge|Dreamy|Max/HBO|Earthy|0|An heir crosses a desert where dreams and political prophecy collide.
Interstellar|0|2014|2h 49m|Sci-Fi,Drama|Survival,Existential|Cathartic|Prime Video|Cosmic|7|A father leaves a dying Earth in search of a future for his children.
Mushishi|2|2005|26 ep · S1|Slice of Life,Fantasy|Slow Burn,Cozy Healing|Dreamy,Cozy|Crunchyroll|Pastoral|1|A wandering healer mediates encounters with unseen life.
Solo Leveling|4|2018|Completed|Action,Fantasy|Survival,Revenge|Adrenaline|Tapas|Neon|6|A powerless dungeon hunter gains a private path to strength.
Free Solo|7|2018|1h 40m|Action|Survival|Adrenaline|Disney+|Earthy|25|Alex Honnold prepares to climb El Capitan without a rope.
Secrets of the Whales|7|2021|4 ep|Nature|Found Family|Dreamy|Disney+|Ocean|26|Follow whale families and the traditions they pass between generations.
Your Name|5|2016|1 volume|Romance,Fantasy|Time Loops|Dreamy,Cathartic|Library|Pastoral|1|Two teens swap lives and try to bridge the distance between their towns.
Disco Elysium|6|2019|25h|Noir,Psychological|Unreliable Narrator,Existential|Cerebral|Steam|Ink|2|Rebuild a detective from the voices in his head while solving a murder.
Severance|1|2022|9 ep · S1|Sci-Fi,Psychological|Slow Burn,Unreliable Narrator|Cerebral|Apple TV+|Cold|5|Office workers split their memories at the elevator doors.
The Matrix|0|1999|2h 16m|Sci-Fi,Action|Cyberpunk,Existential|Adrenaline|Max/HBO|Neon|0|A programmer follows a stranger beyond the limits of his reality.
Money Heist|1|2017|5 parts|Thriller,Action|Heist,Survival|Adrenaline|Netflix|Neon|5|A masked crew takes over the Spanish mint to print its escape.
Cowboy Bebop|2|1998|26 ep|Noir,Sci-Fi|Found Family,Revenge|Melancholic|Hulu,Crunchyroll|Neon|3|A crew of bounty hunters races through space ahead of old debts.
Berserk|3|1989|Serial|Fantasy,Action|Revenge,Grimdark nihilism|Cathartic|Library|Ink|6|A swordsman wages war against the forces behind a devastating betrayal.
Slam Dunk|3|1990|Completed|Comedy,Drama|Found Family,Love triangles|Cathartic|Viz|Ink|25|A delinquent joins a basketball team to impress a classmate.
The Remarried Empress|4|2019|Serial|Romance,Drama|Revenge,Love triangles|Cathartic|Webtoon|Pastoral|5|A calculating empress responds to divorce with a diplomatic surprise.
The Apothecary Diaries|5|2014|Series|Mystery,Drama|Slow Burn|Cerebral,Cozy|Library|Pastoral|10|An apothecary tests poisons and court secrets in an imperial palace.
Outer Wilds|6|2019|16h|Sci-Fi,Mystery|Time Loops,Existential|Cerebral,Dreamy|Steam|Cosmic|9|Explore a solar system stuck in its final minutes.
Celeste|6|2018|8h|Action|Survival,Cozy Healing|Cathartic|Steam|Neon|12|Climb a mountain that gives physical shape to self-doubt.
My Octopus Teacher|7|2020|1h 25m|Nature|Cozy Healing|Cozy|Netflix|Ocean|13|Daily dives in a kelp forest turn into a remarkable friendship.
Fire of Love|7|2022|1h 33m|Romance|Survival|Melancholic|Disney+|Earthy|12|Two volcanologists film their shared obsession at the rim of disaster.
WALL·E|0|2008|1h 38m|Romance,Sci-Fi|Cozy Healing|Cozy|Disney+|Cosmic|9|A solitary robot follows a visitor into space.
In the Mood for Love|0|2000|1h 38m|Drama,Romance|Slow Burn|Melancholic|Max/HBO,Library|Neon|0|Two neighbors in Hong Kong quietly reconstruct their spouses’ affair.
The Hobbit|0|2012|2h 49m|Fantasy|Found Family|Dreamy|Max/HBO|Pastoral|1|A reluctant burglar joins a company bound for a dragon’s mountain.
The Lighthouse|0|2019|1h 49m|Psychological,Thriller|Unreliable Narrator,Survival|Cerebral|Shudder|Ink|2|Two keepers lose track of time on a stormbound island.
Naruto|2|2002|220 ep|Action,Fantasy|Found Family,Filler arcs|Adrenaline|Crunchyroll|Ink|6|An isolated young ninja sets his sights on leading his village.
Friends|1|1994|10 seasons|Comedy,Romance|Laugh tracks,Found Family|Cozy|Max/HBO|Pastoral|21|Six friends stumble through early adulthood in Manhattan.
Bao|0|2018|8 min|Fantasy,Drama|Cozy Healing|Cathartic|Disney+|Pastoral|28|A dumpling springs to life in a Toronto kitchen.
La Jetée|0|1962|28 min|Sci-Fi,Romance|Time Loops,Existential|Melancholic|Library|Cold|7|A prisoner is sent back through time to find a memory from childhood.`.split('\n').map((line, id) => {
  const [title, f, year, length, g, t, m, p, style, link, story] = line.split('|');
  const duration = length.endsWith(" min") ? "Short film" : [3, 13, 19].includes(id) ? 'One season' : length === 'Completed' ? 'Completed manga' : length.startsWith('1h') ? 'Under two hours' : length === '1 volume' ? 'One volume' : 'Longer journeys';
  return {
    id,
    title,
    format: formats[+f],
    year,
    length,
    genre: split(g),
    topic: split(t),
    mood: split(m),
    platform: split(p),
    style,
    link: +link,
    story,
    duration
  };
});
export type Title = typeof curated[number] & {parts?:import("../lib/series").Part[];relations?:number[];poster?:string; community?:Review[]; sourceRating?:Rating; imdbId?:string; versions?:number[]; editionLabel?:string; work?:string; cast?:string[]; region?:string; usPlatform?:string[]; backdrop?:string; edition?:string[]; commitment?:string[]; remote?:string; feature?:number; creator?:string; status?:string; rating?:number; reviews?:string[]; scores?:number[]; pacing?:string; external?:number; tv?:boolean; altCover?:string; isbn?:string; alias?:string; imdb?:string; systems?:string[]};

import archive from './archive.json' with {type:'json'}
export const catalog:Title[]=[...curated]
export const featured=curated.length
const known=new Set(curated.map(x=>x.format+x.title.toLowerCase()))
const keys=new Set<string>()
const genres:Record<string,string>={
 'Science Fiction':'Sci-Fi','Slice of life':'Slice of Life','Film Noir':'Noir','Film noir':'Noir',
 'Sci-Fi & Fantasy':'Sci-Fi','Comedies':'Comedy','Dramas':'Drama','Mysteries':'Mystery',
 'Action & Adventure':'Action','Thrillers':'Thriller','Romantic':'Romance','Role-Playing':'RPG'
}
const associations:Record<string,string[]>={
 'Time Loops':['Dark','Groundhog Day','Edge of Tomorrow','Palm Springs','Russian Doll','Re:Zero','Steins;Gate','Your Name','Deathloop'],
 'Found Family':['One Piece','Spy x Family','Guardians of the Galaxy','Delicious in Dungeon','The Mandalorian','The Last of Us','The Bear','Baldur’s Gate 3','The Office','Bleach','Naruto','Chainsaw Man'],
 'Revenge':['Oldboy','Vinland Saga','John Wick','The Last of Us Part II','Demon Slayer','Kill Bill: Volume 1','Gladiator','The Revenant','The Count of Monte Cristo','Sekiro: Shadows Die Twice'],
 'Slow Burn':['The Wire','Memories of Murder','The Handmaiden','Dark','Silo','Better Call Saul','Breaking Bad','The Sopranos','The Bear','The Brutalist','Monster','The Batman'],
 'Unreliable Narrator':['Mr. Robot','Fight Club','Shutter Island','Memento','Gone Girl','American Psycho','Joker','Black Swan'],
 'Cyberpunk':['Cyberpunk 2077','Ghost in the Shell','Akira','Blade Runner','Psycho-Pass','Altered Carbon','Deus Ex','The Matrix Reloaded','RoboCop'],
 'Cozy Healing':['Stardew Valley','My Neighbor Totoro','Animal Crossing','Spice and Wolf','Ascendance of a Bookworm','Violet Evergarden','Frieren'],
 'Heist':['Inception','Heat','The Italian Job','Inside Man','The Town','Baby Driver','Logan Lucky','The Sting','Now You See Me'],
 'Survival':['The Last of Us','The Walking Dead','The Hunger Games','The Martian','Gravity','Cast Away','Squid Game','Attack on Titan','Sweet Home','A Quiet Place','Minecraft','The Revenant'],
 'Existential':['NieR: Automata','Death Stranding','Blade Runner','The Truman Show','Everything Everywhere All at Once','Her','Black Mirror','Soul','2001: A Space Odyssey','The Good Place'],
 'Filler arcs':['One Piece','Bleach','Naruto'],
 'Laugh tracks':['The Big Bang Theory','Seinfeld','How I Met Your Mother','Full House'],
 'Grimdark nihilism':['Game of Thrones','Goblin Slayer'],
 'Love triangles':['Twilight','The Hunger Games','Toradora!']
}
const titleTopics=new Map<string,string[]>()
for(const [topic,names] of Object.entries(associations))for(const name of names)titleTopics.set(name,[...(titleTopics.get(name)||[]),topic])
for(const row of archive){
 const [name,formatIndex,release,tags,runtime,credit,image]=row as [string,number,string|number,string,string,string,string]
 const title=name.trim(),format=formats[formatIndex]
 const base=format+title.toLowerCase()
 const key=base.replace(/[^\p{L}\p{N}]/gu,'')+([0,7].includes(formatIndex)?release:'')
 if(known.has(base)||keys.has(key)||!title||!format)continue
 keys.add(key)
 const genre=[...new Set(tags.split(',').map(s=>genres[s]||s))]
 const mood=/Action|Horror|Thriller|Shooter|Racing|Sport/.test(tags)?'Adrenaline':
 /Psychological|Mystery|Sci-Fi|Strategy|Documentary|Puzzle/.test(tags)?'Cerebral':
 /Comedy|Slice of Life|Family|Kids/.test(tags)?'Cozy':/Fantasy|Romance|Adventure/.test(tags)?'Dreamy':
 /Drama|War|Noir/.test(tags)?'Melancholic':'Cathartic'
 const duration=runtime==='1 Season'?'One season':runtime.endsWith(' min')?(parseInt(runtime)<40?'Short film':parseInt(runtime)<120?'Under two hours':'Longer journeys'):'Unspecified'
 const poster=image&&/^wikipedia\/[\w/-]+\//.test(image)?'https://upload.wikimedia.org/'+image:undefined
 catalog.push({id:catalog.length,title,format,year:String(release||'—'),length:runtime||genre[0],
 genre,mood:[mood],topic:titleTopics.get(title)||[],platform:[],style:'',link:-1,poster,duration,
 story:[genre.join(' · '),credit&&(['Movie','Documentary','TV Show'].includes(format)?'Credits: ':'Publisher: ')+credit].filter(Boolean).join(' — ')})
}
import {additions,notes} from './editorial.ts'
import sources from './sources.json' with {type:'json'}
const lookup=new Map(catalog.map(x=>[x.format+x.title.toLowerCase(),x]))
export const picks=catalog.slice(0,featured)
for(const line of additions){
 const [title,index,year,size,g,t,m,p,related,story]=line.split('|')
 const format=formats[+index], key=format+title.toLowerCase()
 const old=lookup.get(key)
 const pages=Number(size)
 const x:Title={id:old?.id??catalog.length,title,format,year,length:pages?size+' pp':size,
 genre:split(g),topic:split(t),mood:split(m),platform:split(p),link:picks[+related].id,story,style:picks[+related].style,
 duration:size.startsWith('1h')?'Under two hours':pages&&pages<250?'One volume':'Longer journeys',poster:old?.poster}
 if(old)catalog[x.id]=x;else catalog.push(x)
 lookup.set(key,x);picks.push(x)
}
const providers=new Map(catalog.map(x=>[x.title.toLowerCase()+'|'+x.format+'|'+(x.format==='TV Show'?'':x.year),x]))
for(const row of sources){
 const [name,n,year,platform,length,tags]=row as [string,number,number,string,string,string]
 const format=formats[n],key=name.toLowerCase()+'|'+format+'|'+(n===1?'':year)
 let x=providers.get(key)
 if(!x){
 const genre=tags.split(',').map(s=>s.trim().replace(/^./,c=>c.toUpperCase())).filter(Boolean)
 const mood=/Action|Horror|Thriller/.test(tags)?'Adrenaline':/Comedy|Family/.test(tags)?'Cozy':/Drama/.test(tags)?'Melancholic':'Cerebral'
 x={id:catalog.length,title:name,format,year:String(year),length:length||'—',genre,mood:[mood],topic:titleTopics.get(name)||[],platform:[],duration:'Unspecified',style:'',link:-1,story:[name,year,genre.join(' · ')].filter(Boolean).join(' · ')}
 providers.set(key,x);catalog.push(x)
 }
 if(!x.platform.includes(platform))x.platform.push(platform)
}
const ongoing=[1,6,16,20,22,23,60,61,63,64,66,68,69,72,73,75]
const series=[36,37,39,41,42,47,49,50,72,73,74,75,23]
const tmdb:Record<number,number>={0:335984,2:46648,5:76331,7:329865,8:438631,9:157336,12:515042,13:106899,16:95396,17:603,18:71446,26:744656,27:913823,28:10681,29:843,30:49051,31:503919,33:1668,34:514754,35:662,52:153,53:11104,55:11423,56:62560,57:67070,58:70523,59:60059,76:567780,77:425931,78:14048,79:72721}
const ani:Record<number,number>={11:105398,22:113055,68:119257,69:85143,70:100954,71:86964,72:39115,74:96775,1:154587,3:120377,4:19,6:105778,10:457,19:1,20:30002,21:30051,32:20,54:512,60:98444,61:101348,62:21366,63:153518,64:30656,65:30021,66:30013,67:34632}
const isbns='9780441172719 9780441478125 9780593135204 9781250236210 9781635575637 9780547773742 9781250886088 9780307744432 9780380730407 9780525620785 9780063278677 9781335430991 9781400031702 9781984880963 9780374104092 9781720193869'.split(' ')
const steam:Record<number,number>={15:632470,24:753640,25:504230,80:383870,81:367520,82:972660,83:870780}
picks.forEach((x,i)=>{
 const [creator,pacing,a,b,c,d]=notes[i].split('|')
 x.feature=i;x.creator=creator;x.pacing=pacing;x.reviews=[a,b];x.scores=[+c/10,+d/10]
 x.status=ongoing.includes(i)?'Ongoing':/TV Show|Manga|Manhwa/.test(x.format)||x.length.includes('ep')||series.includes(i)?'Completed':'Standalone'
 x.external=tmdb[i]||ani[i]
 if(i===13)x.tv=true
 if(x.format==='Book'){
 x.isbn=isbns[i-36]
 x.poster='https://covers.openlibrary.org/b/isbn/'+isbns[i-36]+'-L.jpg?default=false'
 x.platform.push('Goodreads','Bookshop.org')
 }
 if(steam[i])x.poster='https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+steam[i]+'/library_600x900.jpg'
 if(i===0){x.backdrop='https://image.tmdb.org/t/p/w1280/ilRyazdMJwN05exqhwK4tMKBYZs.jpg';x.poster='https://image.tmdb.org/t/p/w780/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg'}
 if(i===1)x.poster='https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx154587-qQTzQnEJJ3oB.jpg'
 if(i===2)x.poster='https://image.tmdb.org/t/p/w780/yCw88GhkkV5UDDAQJOJ6kQSdvQY.jpg'
 if(i===7)x.poster='https://image.tmdb.org/t/p/w780/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg'
 if(i===9)x.poster='https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg'
 if(i===17)x.poster='https://image.tmdb.org/t/p/w780/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg'
})
for(const x of catalog)if(['Book','Manga','Manhwa','Light Novel'].includes(x.format)){
 const pages=x.length.endsWith(' pp')?parseInt(x.length):0
 const f=x.feature??-1
 x.commitment=[...(pages?[pages<250?'Novella (<250 pages)':pages<=450?'Standard Novel (250–450 pages)':pages>=500?'Epic (500+ pages)':'451–499 pages']:[]),...(f<0?[]:[x.status==='Standalone'?'Standalone':'Trilogy / Series'])]
 x.edition=[...(['Manga','Manhwa'].includes(x.format)?['Graphic Novel']:[]),...(x.format!=='Book'||[46,47].includes(f)?['Translated']:[]),...(x.format==='Book'||x.platform.includes('Audible')?['Audiobook Ready']:[]),...(f===51?['Indie Press']:[])]
}

// Provider IDs supplement existing records without changing saved positions.
import films from './films.json' with {type:'json'}
import anime from './ani.json' with {type:'json'}
const filmIndex=new Map(films.map(r=>[String(r[0]).toLowerCase()+r[1],r]))
const animeIndex=new Map(anime.map(r=>[String(r[0]).toLowerCase(),Number(r[1])]))
for(const x of catalog){
 if(x.format==='Anime')x.external??=animeIndex.get(x.title.toLowerCase())
 if(!['Movie','Documentary'].includes(x.format))continue
 const film=filmIndex.get(x.title.toLowerCase()+x.year)
 if(!film||x.external&&x.external!==film[2])continue
 x.external=Number(film[2])
 x.poster='https://image.tmdb.org/t/p/w780'+film[3]
 const minutes=Number(film[4])
 if(x.feature===undefined&&minutes>0){
 x.length=minutes+' min'
 x.duration=minutes<40?'Short film':minutes<120?'Under two hours':'Longer journeys'
 }
}

import supplement from './supplement.json' with {type:'json'}
import {channels,retired,canadian} from '../lib/canada.ts'
const normalize=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function extend(){
 const existing=new Map<string,Title>(),animations=new Map<number,Title>()
 for(const x of catalog){
  // Historical files establish stable IDs, never Canadian streaming availability.
  if(x.platform.some(v=>canadian(v)||retired.includes(v)))x.usPlatform=x.platform.filter(v=>!['Crave','CTV','CBC Gem'].includes(v))
  x.platform=x.platform.filter(s=>!canadian(s)&&!retired.includes(s))
  if(x.external&&x.format==='Anime')animations.set(x.external,x)
  const key=x.format+normalize(x.title)
  if(!existing.has(key))existing.set(key,x)
 }
 function add(format:string,title:string){
  const k=format+normalize(title),old=existing.get(k)
  if(old)return old
  const x:Title={id:catalog.length,format,title,year:'—',genre:[],mood:[],length:'—',duration:'Unspecified',platform:[],topic:[],style:'',link:-1,story:''}
  existing.set(k,x);catalog.push(x)
  return x
 }
 for(const row of supplement.books){
  const [title,author,year,isbn,backup,score,pages,series]=row as [string,string,number,string,string,number,number,boolean]
  const x=add('Book',title)
  x.altCover=backup||undefined
  if(x.feature!==undefined)continue
  x.isbn=isbn;x.poster='https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false'
  x.creator=author;x.year=String(year);x.rating=score
  x.story='By '+author;x.length=pages?pages+' pp':'Print';x.platform=['Goodreads']
  x.commitment=[...(pages?[pages<250?'Novella (<250 pages)':pages<=450?'Standard Novel (250–450 pages)':pages>=500?'Epic (500+ pages)':'451–499 pages']:[]),...series?['Trilogy / Series']:[]]
 }
 const ids=new Map(Object.entries(channels).map(([name,n])=>[n,name]))
 for(const row of supplement.tv){
  const [external,title,year,tags,count,rating,offers,ani]=row as [number,string,string,string,number,number,number[],number]
  const doc=tags.split(',').includes('Documentary')
  const format=doc?'Documentary':'TV Show'
  const x=animations.get(ani)??existing.get('Anime'+normalize(title))??add(format,title)
  if(x.format!=='Anime'&&x.external&&x.external!==external)continue
  if(x.year!=='—'&&x.year!==year&&!x.external)continue
  x.platform=[...new Set([...x.platform,...offers.map(k=>ids.get(k)).filter((s):s is string=>!!s)])]
  if(x.format==='Anime')continue
  x.external=external;x.tv=true
  if(x.feature!==undefined)continue
  x.year=year;x.length=count+' ep';x.rating=rating/2
  x.genre=tags?tags.split(',').map(g=>genres[g]||g):[]
  x.story=[x.genre.join(' · '),count+' episodes'].filter(Boolean).join(' — ')
  if(!x.mood.length)x.mood=[/Crime|Mystery|Documentary/.test(tags)?'Cerebral':/Comedy|Family/.test(tags)?'Cozy':/Action/.test(tags)?'Adrenaline':'Melancholic']
 }
 const assigned=new Set(catalog.filter(x=>x.external&&['Manga','Manhwa','Light Novel'].includes(x.format)).map(x=>x.external))
 for(const row of supplement.series){
  const [id,n,title,roman,native]=row as [number,number,string,string,string]
  if(assigned.has(id))continue
  const format=formats[n]
  const x=roman&&existing.get(format+normalize(roman))||add(format,title)
  if(x.external)continue
  assigned.add(id);x.external=id;x.alias=[roman,native].join(' ')
  if(x.feature!==undefined)continue
  x.edition=n===5?['Translated']:['Graphic Novel','Translated']
  x.story=native+(roman&&roman!==title?' · '+roman:'')
 }
}
extend()
import media from './media-map.json' with {type:'json'}
for(const [index,data] of media as [string,(string|number)[]][]){
 const x=catalog[Number(index)]
 if(x.format==='Game')x.systems=data.map(String)
 else{
 x.imdb=String(data[0]);if(+data[2])x.rating=+data[2]
 if(!x.genre.length)x.genre=String(data[1]).split(';')
 }
}

// Verified title identifiers for direct artwork when the live APIs are unavailable.
// Use the first volume for serialized reads and keep the edition ID as a backup.
const volumes:Record<number,string>={
 6:'9781974709939',11:'9781975319441',14:'9780316471862',20:'9781593070205',
 21:'9781421506791',22:'9798400900051',23:'9781646092727',64:'9781421520544',
 65:'9781421501680',66:'9781569319017',67:'9781421586205',68:'9798400901065',
 69:'9781990259760',70:'9791190630269',71:'9798893733860',72:'9780759531048',
 73:'9781975303129',74:'9781718356009',75:'9781718360785'
}
const screenIds:Record<number,string>={
 3:'tt12590266',4:'tt0434706',10:'tt0807832',13:'tt12824750',19:'tt0213338',
 30:'tt0903624',32:'tt0409591',34:'tt8075496',35:'tt0056119',54:'tt0097814',
 60:'tt7742120',61:'tt10233448',62:'tt6074794',63:'tt21621494'
}
picks[30].poster='https://image.tmdb.org/t/p/w780/yHA9Fc37VmpUA5UncTxxo3rTGVA.jpg'
picks[78].poster='https://image.tmdb.org/t/p/w780/86kXY7u0HWSIK27RqRnu4r0cADz.jpg'
picks.forEach((x,i)=>{
 if(screenIds[i])x.imdb=screenIds[i]
 if(x.imdb)x.poster??='https://images.metahub.space/poster/medium/'+x.imdb+'/img'
 if(volumes[i]){
  x.isbn=volumes[i]
  x.poster='https://covers.openlibrary.org/b/isbn/'+x.isbn+'-L.jpg?default=false'
 }
})

// Title matches to Canadian browse pages, separate from current live offers.
import netflix from './netflix-ca.json' with {type:'json'}
function netflixFilm(x:Title,genres:string[]){
 x.platform=[...new Set([...x.platform,'Netflix'])]
 x.genre=[...new Set([...x.genre,...genres])]
 if(!x.mood.length)x.mood=[x.genre.includes('Psychological')?'Cerebral':x.genre.some(g=>['Thriller','Action','Horror'].includes(g))?'Adrenaline':x.genre.includes('Comedy')?'Cozy':'Dreamy']
}
for(const [id,tags] of netflix.links as [number,string[],number[]][])netflixFilm(catalog[id],tags)
for(const [imdb,title,year,genre,rating,tags] of netflix.adds as [string,string,string,string[],number,string[],number[]][]){
 const x:Title={id:catalog.length,format:'Movie',title,year,imdb,rating,genre,length:'—',topic:titleTopics.get(title)||[],style:'',link:-1,story:genre.join(' · '),duration:'Unspecified',platform:[],mood:[]}
 netflixFilm(x,tags);catalog.push(x)
}
// Append new records so existing watchlist IDs remain stable.
const steamGames:Record<string,number>={
 'Hades':1145360,'Hades II':1145350,'Disco Elysium':632470,'Outer Wilds':753640,'Firewatch':383870,'Stardew Valley':413150,'Celeste':504230,'Hollow Knight':367520,'GRIS':683320,'Journey':638230,'Inscryption':1092790,'Stray':1332010,'Spiritfarer':972660,'Return of the Obra Dinn':653530,'Slay the Spire':646570,'Dave the Diver':1868140,'Undertale':391540,'Baldur’s Gate 3':1086940,'Portal 2':620,'Half-Life 2':220,'Elden Ring':1245620,'Cyberpunk 2077':1091500,'The Stanley Parable: Ultra Deluxe':1703340,'Tunic':553420,'Oxenfree':388880,'A Short Hike':1055540,'What Remains of Edith Finch':501300,'Dredge':1562430,'Sable':757310,'Night in the Woods':481510
}
const byName=new Map(catalog.map(x=>[x.format+normalize(x.title),x]))
function ensure(format:string,title:string,genre:string[],platform:string[]){
 const existing=byName.get(format+normalize(title))
 if(existing)return existing
 const x:Title={id:catalog.length,format,title,genre,platform,year:'—',mood:['Dreamy'],story:'',length:'—',style:'',duration:'Unspecified',link:-1,topic:[]}
 catalog.push(x)
 byName.set(format+normalize(title),x)
 return x
}
for(const [title,id] of Object.entries(steamGames)){
 const x=ensure('Game',title,[],['Steam'])
 x.poster='https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+id+'/library_600x900.jpg'
 if(!x.platform.includes('Steam'))x.platform.push('Steam')
}
for(const [name,year,genre,story] of [
 ['The Ravages of Time','2001','Action,History','A strategist and an assassin navigate the collapse of the Han dynasty.'],
 ['The Long Ballad','2011','History,Drama','A fugitive princess disguises herself to survive a palace coup.'],
 ['Feng Shen Ji','2010','Action,Fantasy','A fallen prince challenges the gods who rule humanity.'],
 ['19 Days','2013','Comedy,Slice of Life','Four school friends navigate growing up and growing closer.'],
 ['Here U Are','2017','Romance,Drama','A university volunteer meets a withdrawn new student.'],
 ['Their Story','2014','Romance,Comedy','A chance encounter at a bus stop becomes a schoolgirl crush.'],
 ['The King’s Avatar','2015','Action,Drama','A professional gamer returns to competition under a new identity.'],
 ['Tales of Demons and Gods','2015','Fantasy,Action','A warrior gets a second chance to save his city.'],
 ['Soul Land','2011','Fantasy,Action','An artisan is reborn in a world of martial spirits.'],
 ['Battle Through the Heavens','2012','Fantasy,Action','A former prodigy searches for the reason his powers vanished.'],
 ['Martial Peak','2017','Action,Fantasy','A lowly sect disciple finds a mysterious black book.'],
 ['Magic Emperor','2019','Fantasy,Action','A ruthless cultivator wakes up bound to a struggling household.'],
 ['The Outcast','2015','Action,Supernatural','A student discovers a secret society after a strange encounter in a graveyard.'],
 ['Song of the Sky Pacers','2018','Fantasy,Adventure','A runaway and a young monk travel through a world of spirits.'],
 ['BLADES OF THE GUARDIANS','2015','History,Action','A wandering bodyguard takes a perilous escort job.'],
 ['The Master of Diabolism','2017','Fantasy,Mystery','A feared cultivator returns to investigate a string of supernatural incidents.']
]){
 const x=ensure('Manhua',name,genre.split(','),[])
 x.story=story;x.year=year;x.edition=['Graphic Novel','Translated']
}
// First-volume artwork from publisher edition pages.
for(const [format,title,isbn,url] of [
 ["Manhwa","The Boxer","9798400900082","https://images.yenpress.com/imgs/9798400900082.jpg?h=612&s=17dc1a1a4337218bfa8c12bdf6144e87&type=books&w=408"],
 ["Manhwa","The World After the Fall","9798400900044","https://images.yenpress.com/imgs/9798400900044.jpg?h=612&s=bc4fee7dda4595923a76eb3668c435b0&type=books&w=408"],
 ["Manhwa","A Returner’s Magic Should Be Special","9781975341176","https://images.yenpress.com/imgs/9781975341176.jpg?h=612&s=12d4c400d838971d6279258e79ccf612&type=books&w=408"],
 ["Manhwa","Villains Are Destined to Die","9798400900006","https://images.yenpress.com/imgs/9798400900006.jpg?h=612&s=603734eb9ba5777966eb5fa969d35e70&type=books&w=408"],
 ["Manga","Delicious in Dungeon","9780316473064","https://images.yenpress.com/imgs/9780316473064.jpg?h=612&s=1c164a1bdaaa8de7fa7e3832315f159a&type=books&w=408"],
 ["Manga","Bocchi the Rock!","9781975378004","https://images.yenpress.com/imgs/9781975378004.jpg?h=612&s=f17751bee9f4509f78792229c88731b2&type=books&w=408"],
 ["Manga","Oshi no Ko","9781975363185","https://images.yenpress.com/imgs/9781975363185.jpg?h=612&s=871dec7a0497d1c874e5baa17fd063df&type=books&w=408"],
 ["Manga","Yotsuba&!","9780316217941","https://images.yenpress.com/imgs/9780316217941.jpg?h=612&s=170f293bf9139b58f46c37d0219e399d&type=books&w=408"],
 ["Manga","Bungo Stray Dogs","9780316468244","https://images.yenpress.com/imgs/9780316468244.jpg?h=612&s=95122b29e00c98da50bece21c7722e33&type=books&w=408"],
 ["Manhwa","The Beginning After the End","9781975345631","https://images.yenpress.com/imgs/9781975345631.jpg?h=612&s=3b81ddf21745b296fbf81938d5cd651e&type=books&w=408"],
 ["Manhua","The Master of Diabolism","9781638585237","https://sevenseasentertainment.com/wp-content/uploads/2022/05/GrandmasterMC1_coverFRONT.jpg"]
]){
 const x=ensure(format,title,[],[])
 x.isbn=isbn;x.poster=url;x.altCover='https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false'
 x.edition=['Graphic Novel','Translated']
}
// Independent sources for these editions when a CDN path expires.
picks[2].altCover='https://static.tvmaze.com/uploads/images/medium_portrait/490/1226764.jpg'
picks[2].poster='https://static.tvmaze.com/uploads/images/original_untouched/490/1226764.jpg'
picks[2].imdb='tt2356777'
picks[14].altCover=picks[14].poster
picks[14].poster='https://images.yenpress.com/imgs/9780316471862.jpg?h=612&s=c3dffb7a85d18fc854fb58d8fe737cc4&type=books&w=408'
// Append missing editions so persisted local IDs never shift.
function edition(format:string,title:string,year:string,genre:string[],story:string,meta:Partial<Title>){
 const x:Title={id:catalog.length,format,title,year,genre,story,platform:[],mood:['Cerebral'],topic:[],style:'',duration:'Unspecified',link:-1,length:'—',...meta}
 catalog.push(x)
 return x.id
}
const dune84=edition('Movie','Dune','1984',['Sci-Fi','Adventure'],'A young heir is drawn into a struggle over the desert world of Arrakis.',{external:841,imdb:'tt0087182',creator:'David Lynch',length:'2h 17m'})
const duneSeries=edition('TV Show','Frank Herbert’s Dune','2000',['Sci-Fi','Drama'],'The Atreides family takes control of the only source of spice.',{imdb:'tt0142032',length:'3 ep'})
const ace=edition('Light Novel','One Piece: Ace’s Story','2018',['Adventure','Fantasy'],'A shipwrecked Ace meets the first member of his pirate crew.',{isbn:'9781974713301',platform:['Viz'],length:'2 volumes'})
const lastComic=edition('Book','The Last of Us: American Dreams','2013',['Horror','Drama'],'Ellie and Riley slip beyond the walls of their military school.',{isbn:'9781616552121',edition:['Graphic Novel']})
const groupsOfWorks=[
 [55916,31921,69964,ace,44197,45072,45986],
 [55956,dune84,duneSeries,8,55892,69547,47566,72239],
 [1,55927,146485],[6,55902,140642],[4,55917],
 [71347,12418,3923,4147,4381,70685,44183,43060,43217,69350],
 [42997,55869,55943,lastComic],[14,55913],[30,71171,45597]
]
const patch=(id:number,fields:Partial<Title>)=>Object.assign(catalog[id],fields)
patch(69964,{external:111110,editionLabel:'Live-action',platform:['Netflix'],usPlatform:['Netflix'],story:'Luffy brings together a crew of unlikely allies in search of the ultimate pirate treasure.'})
patch(31921,{imdb:'tt0388629'})
patch(55902,{external:127230,imdb:'tt13616990'})
patch(55917,{external:30001,isbn:'9781421569062'})
patch(55927,{external:118586,isbn:'9781974725762'})
patch(55913,{external:21519,imdb:'tt5311514'})
patch(55892,{external:693134})
patch(1,{imdb:'tt22248376'})
patch(42997,{poster:'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/library_600x900.jpg'})
const franchises=['Death Note','Attack on Titan','Fullmetal Alchemist','Naruto','Tokyo Ghoul','Jujutsu Kaisen','Berserk','Spy x Family','Demon Slayer: Kimetsu no Yaiba','Solo Leveling','Vinland Saga','Cowboy Bebop','Neon Genesis Evangelion','Sword Art Online','The Apothecary Diaries','The Witcher','The Hunger Games','The Martian','The Shining','The Handmaid’s Tale','The Expanse','The Wheel of Time','The Queen’s Gambit','The Fault in Our Stars','The Girl with the Dragon Tattoo','Pride and Prejudice','The Great Gatsby','Jurassic Park','The Road','Fight Club','The Green Mile','The Princess Bride','The Godfather','The Name of the Rose','The Count of Monte Cristo','All Quiet on the Western Front','The Haunting of Hill House','The Da Vinci Code','The Hitchhiker’s Guide to the Galaxy','The Maze Runner','Howl’s Moving Castle','The Perks of Being a Wallflower','Harry Potter and the Philosopher’s Stone','Harry Potter and the Chamber of Secrets','Harry Potter and the Prisoner of Azkaban','Harry Potter and the Goblet of Fire','Harry Potter and the Order of the Phoenix','Harry Potter and the Half-Blood Prince','The Girl Who Leapt Through Time','Scott Pilgrim vs. the World','The Walking Dead','The Sandman','Good Omens','The Three-Body Problem']
const franchiseIds=new Map(franchises.map(name=>[normalize(name),[] as number[]]))
for(const x of catalog){
 if(x.imdb)x.imdbId=x.imdb
 if(x.isbn&&!x.poster)x.poster='https://covers.openlibrary.org/b/isbn/'+x.isbn+'-L.jpg?default=false'
 if(x.imdb&&!x.poster)x.poster='https://images.metahub.space/poster/medium/'+x.imdb+'/img'
 franchiseIds.get(normalize(x.title))?.push(x.id)
}
for(const ids of franchiseIds.values())if(new Set(ids.map(id=>catalog[id].format)).size>1)groupsOfWorks.push(ids)
for(const ids of groupsOfWorks){
 for(const id of ids)catalog[id].versions=ids.filter(i=>i!==id)
}
// Original editorial commentary for editions without provider reviews.
const editionNotes:[number,string,string,string][]=[
 [31921,'Luffy sets sail to find a legendary treasure, gathering a crew with dreams as unlikely as his own.','The long voyage gives even the smallest promises room to pay off.','The loose, stretchy animation suits a captain who refuses to take power seriously.'],
 [69964,'A young pirate with a rubber body searches for a crew and a map to the Grand Line.','The hand-built ships make the East Blue feel like a place you could visit.','The crew clicks early. The compressed detours leave less room for the odd little towns.'],
 [55927,'An elven mage retraces the journey she took with companions whose lives passed far faster than hers.','Small panels of empty landscapes make the passing years almost tangible.','The best jokes arrive in the space between a grand adventure and an ordinary errand.'],
 [55902,'A young devil hunter and his chainsaw companion find themselves working for an unsettling government agency.','The quiet routines carry as much weight as the fights.','The restrained camera makes the bursts of chaos hit especially hard.'],
 [55917,'A surgeon in Germany begins to question what happened to a child he once saved.','Urasawa gives a passing witness the presence of a lead character.','A slow investigation, built from faces you start to recognize before you remember their names.'],
 [42997,'A smuggler escorts a teenager across a fractured United States after a fungal pandemic.','Scavenging becomes a way of reading the lives of strangers.','The repeated fights can wear thin, but walking between them rarely does.'],
 [55869,'Joel accepts a dangerous escort job that takes him and Ellie beyond a fortified quarantine zone.','The series finds time for people who would otherwise pass in the background.','Watch the distance between the leads in the wide shots. It tells a story of its own.'],
 [55892,'Paul and his mother seek refuge with the Fremen as rival powers tighten their hold on Arrakis.','The scale is enormous, yet the most unsettling moments happen in close-up.','The sound of machinery crossing sand deserves the best speakers you can find.'],
 [71347,'A hobbit leaves the Shire carrying a ring that threatens every free people of Middle-earth.','The songs and detours give the landscape a memory.','Take the walking chapters slowly. They make the cost of leaving home feel real.'],
 [55913,'Two teenagers separated by distance wake up living each other’s lives.','A luminous sense of place holds the shifting chronology together.','The comedy of borrowed routines is worth revisiting once the rush subsides.']
]
for(const [id,story,a,b] of editionNotes){
 const x=catalog[id]
 x.story=story
 x.community=[a,b].map(text=>({text,source:'Editorial',author:'Nocturnal',scale:5}))
}
// Append the supplemental screen archive after existing IDs to keep saved profiles stable.
import reserve from './reserve.json' with {type:'json'}
for(const row of reserve){
 const [imdb,f,title,year,genreList,score,tv,external,path,minutes]=row as [string,number,string,string,string,number,number,number?,string?,number?]
 const genre=genreList.split(';')
 const mood=/Comedy|Family/.test(genreList)?'Cozy':/Horror|Action|Thriller/.test(genreList)?'Adrenaline':/Drama/.test(genreList)?'Melancholic':'Cerebral'
 const length=minutes?minutes+' min':'—'
 const format=['Movie','TV Show','Documentary'][f]
 edition(format,title,year,genre,[genre.join(' · '),year].join(' · '),{
  imdb,imdbId:imdb,external,tv:!!tv,rating:score/2,sourceRating:{source:'IMDb snapshot',score,scale:10},
  mood:[mood],length,duration:minutes?minutes<40?'Short film':minutes<120?'Under two hours':'Longer journeys':'Unspecified',
  topic:titleTopics.get(title)||[],poster:path?'https://image.tmdb.org/t/p/w780'+path:'https://images.metahub.space/poster/medium/'+imdb+'/img'
 })
}
// Editorial scores are Nocturnal selections, separate from provider votes.
const newEditions=new Map<string,Title>()
for(const x of catalog)newEditions.set(x.format+normalize(x.title),x)
function selectEdition(format:string,title:string,year:string,tags:string,story:string,score:number,poster:string,extras:Partial<Title>={}){
 const [genre,mood,topic]=tags.split('|')
 const existing=newEditions.get(format+normalize(title))
 const x=existing&&(existing.year===year||existing.year==='—'||!['Movie','TV Show','Documentary'].includes(format))?existing:catalog[edition(format,title,year,[],story,{})]
 if(x.feature!==undefined)return x
 Object.assign(x,{year,genre:genre.split(','),mood:mood.split(','),topic:topic.split(','),story,poster,rating:score,sourceRating:{source:'Nocturnal editorial',score,scale:5}},extras)
 newEditions.set(format+normalize(title),x)
 return x
}
function connectEditions(...works:Title[]){
 const linked=new Set(works.flatMap(x=>[x.id,...x.versions||[]]))
 for(const id of linked)catalog[id].versions=[...linked].filter(i=>i!==id)
}
for(const [format,title,year,imdb,tags,story,score] of [
 ['Movie','Perfect Days','2023','tt27503384','Drama,Slice of Life|Cozy,Melancholic|Slow Burn','A Tokyo cleaner finds music, trees and small rituals in the spaces between shifts.',4.8],
 ['Movie','The Wild Robot','2024','tt29623480','Animation,Sci-Fi|Cathartic|Found Family','A stranded service robot tries to raise a gosling on an island without humans.',4.6],
 ['Movie','The Substance','2024','tt17526714','Horror,Sci-Fi|Adrenaline|Heavy gore','A television star tries a treatment that promises a younger version of herself.',4.4],
 ['Movie','Flow','2024','tt4772188','Adventure,Animation|Dreamy|Survival','A cat shares a drifting boat with an unlikely group of animals after a flood.',4.7],
 ['Movie','Past Lives','2023','tt13238346','Drama,Romance|Melancholic|Slow Burn','Two childhood friends meet again in New York and consider the lives they might have shared.',4.7],
 ['Movie','The Holdovers','2023','tt14849194','Comedy,Drama|Cozy|Found Family','A teacher, a cook and a stranded student spend Christmas at a New England boarding school.',4.6],
 ['TV Show','Arcane','2021','tt11126994','Fantasy,Action|Cathartic|Found Family','Two sisters grow up on opposite sides of a city divided by invention and inequality.',4.8],
 ['TV Show','The Bear','2022','tt14452776','Drama,Comedy|Adrenaline|Found Family','A fine-dining chef inherits a Chicago sandwich shop and the debts that come with it.',4.6],
 ['TV Show','Blue Eye Samurai','2023','tt13309742','Action,Drama|Adrenaline|Revenge,Heavy gore','A disguised sword master follows a trail of foreign merchants through Edo-period Japan.',4.7],
 ['TV Show','Scavengers Reign','2023','tt21056886','Sci-Fi,Adventure|Dreamy|Survival','A scattered crew must learn the strange ecology of a planet where their ship has crashed.',4.8],
 ['TV Show','The Penguin','2024','tt15435876','Crime,Drama|Adrenaline|Revenge','A small-time gangster spots an opening in a city’s fractured criminal hierarchy.',4.4],
 ['Documentary','The Remarkable Life of Ibelin','2024','tt19811010','Documentary,Drama|Cathartic|Found Family','A Norwegian family meets the community their son built inside an online game.',4.7],
 ['Documentary','The Deepest Breath','2023','tt24132732','Documentary,Sports|Adrenaline|Survival','A freediver and a safety expert pursue a record beneath the surface of the sea.',4.5],
 ['Documentary','The Greatest Night in Pop','2024','tt30796448','Documentary,Music|Cozy|Collaboration','A roomful of pop stars tries to finish a charity single before dawn.',4.2],
 ['Documentary','The Rescue','2021','tt9098872','Documentary,Adventure|Adrenaline|Survival','Volunteer divers search a flooded Thai cave for a missing football team.',4.7],
 ['Documentary','All That Breathes','2022','tt16374896','Documentary,Nature|Melancholic|Slow Burn','Two brothers in Delhi nurse injured black kites in a basement clinic.',4.6],
 ['Anime','Pluto','2023','tt26737616','Sci-Fi,Mystery|Cerebral|Existential','A robot detective investigates a series of attacks against the world’s most powerful robots.',4.7],
 ['Anime','Dandadan','2024','tt30217403','Comedy,Action|Adrenaline|Supernatural','Two classmates try to settle a bet about aliens and ghosts and find both.',4.5],
 ['Anime','Look Back','2024','tt31711040','Drama,Slice of Life|Cathartic|Coming of Age','Two young cartoonists turn a rivalry in the school paper into a creative partnership.',4.8],
 ['Anime','The Boy and the Heron','2023','tt6587046','Fantasy,Adventure|Dreamy|Coming of Age','A grieving boy follows a talking heron into the grounds of an abandoned tower.',4.6],
 ['Anime','The Apothecary Diaries','2023','tt26743760','Mystery,Drama|Cerebral|Slow Burn','A palace servant with a talent for toxicology quietly investigates a string of illnesses.',4.7]
] as const){
 const x=selectEdition(format,title,year,tags,story,score,'https://images.metahub.space/poster/medium/'+imdb+'/img',{imdb,imdbId:imdb})
 if(title==='The Apothecary Diaries')connectEditions(x,picks[23])
}
for(const [name,year,app,tags,story,score] of [
 ['Balatro','2024',2379780,'Strategy,Puzzle|Cerebral|Card games','Build impossible poker hands by changing the rules with a deck of strange jokers.',4.8],
 ['Animal Well','2024',813230,'Puzzle,Adventure|Dreamy|Mystery','A tiny creature explores a subterranean maze with a handful of unusual toys.',4.7],
 ['Lorelei and the Laser Eyes','2024',2008920,'Puzzle,Mystery|Cerebral|Unreliable Narrator','A woman arrives at an old hotel full of locked doors, missing numbers and fragmented films.',4.6],
 ['Chants of Sennaar','2023',1931770,'Puzzle,Adventure|Cerebral|Language','Decipher the languages of a tower whose communities have stopped speaking to one another.',4.6],
 ['The Case of the Golden Idol','2022',1677770,'Puzzle,Mystery|Cerebral|Investigation','Reconstruct a chain of suspicious deaths from frozen moments in time.',4.7],
 ['DAVE THE DIVER','2023',1868140,'Adventure,Comedy|Cozy|Exploration','Spend daylight diving for fish and the evening serving them in a seaside sushi bar.',4.5],
 ['Crow Country','2024',1996010,'Horror,Mystery|Adrenaline|Survival','A young woman enters a shuttered theme park to find its missing owner.',4.4],
 ['Unpacking','2021',1135690,'Puzzle,Slice of Life|Cozy|Cozy Healing','Follow a life from one room to the next by finding a place for each possession.',4.6],
 ['Pentiment','2022',1205520,'Mystery,History|Cerebral|Investigation','An illustrator uncovers old grudges in a Bavarian town shaken by murder.',4.8],
 ['A Little to the Left','2022',1629520,'Puzzle,Slice of Life|Cozy|Cozy Healing','Sort household objects into pleasing arrangements while a cat interferes.',4.3]
] as const)selectEdition('Game',name,year,tags,story,score,'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+app+'/library_600x900.jpg',{platform:['Steam']})
for(const [name,year,author,isbn,tags,story,score] of [
 ['The Ministry of Time','2024','Kaliane Bradley','9781668045152','Sci-Fi,Romance|Dreamy|Time travel','A civil servant helps an Arctic explorer from the nineteenth century adjust to modern London.',4.4],
 ['The Tainted Cup','2024','Robert Jackson Bennett','9781984820709','Fantasy,Mystery|Cerebral|Investigation','An investigator and her apprentice examine a death involving a tree and an impossible crime scene.',4.7],
 ['The Will of the Many','2023','James Islington','9781982141189','Fantasy,Mystery|Adrenaline|Revenge','A fugitive enters an elite school where the powerful draw strength from those beneath them.',4.6],
 ['The Spear Cuts Through Water','2022','Simon Jimenez','9780593156612','Fantasy,Adventure|Dreamy|Found Family','Two warriors guide an escaped god across an empire ruled by her descendants.',4.8],
 ['The Book of Doors','2024','Gareth Brown','9781804992395','Fantasy,Adventure|Dreamy|Time travel','A bookseller inherits a volume that can turn any door into a passage somewhere else.',4.2],
 ['The Warm Hands of Ghosts','2024','Katherine Arden','9780593128275','History,Fantasy|Melancholic|Supernatural','A nurse returns to the Western Front to investigate her brother’s disappearance.',4.5],
 ['The Familiar','2024','Leigh Bardugo','9781250884251','History,Fantasy|Cerebral|Slow Burn','A kitchen maid in Madrid is forced to demonstrate the small miracles she once kept hidden.',4.4],
 ['The Bright Sword','2024','Lev Grossman','9781529939125','Fantasy,Adventure|Cathartic|Found Family','An aspiring knight reaches Camelot just as the age of King Arthur ends.',4.5]
] as const)selectEdition('Book',name,year,tags,story,score,'https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false',{creator:author,isbn,platform:['Library','Goodreads']})
const illustrated=[["Light Novel","The Saga of Tanya the Evil","2013","Fantasy,Action|Adrenaline|Reincarnation","A ruthless office worker is reborn as a child soldier in a world of aerial magic.","https://images.yenpress.com/imgs/9780316512459.jpg?h=612&s=a85f78f1d8740180162077bd2af89577&type=books&w=408","9780316512459"],["Light Novel","Baccano!","2003","Mystery,Fantasy|Cerebral|Heist","Gangsters and immortal alchemists cross paths in Prohibition-era America.","https://images.yenpress.com/imgs/9780316270366.jpg?h=612&s=a1368a6a52866e0f3b70939b7c0d31fc&type=books&w=408","9780316270366"],["Light Novel","The Angel Next Door Spoils Me Rotten","2019","Romance,Slice of Life|Cozy|Slow Burn","A borrowed umbrella starts an unexpected friendship between two neighbours.","https://images.yenpress.com/imgs/9781975319243.jpg?h=612&s=e5fc3d668ac8216e373ad1698c05a1ce&type=books&w=408","9781975319243"],["Light Novel","The Executioner and Her Way of Life","2019","Fantasy,Adventure|Cerebral|Time Loops","An executioner escorts a visitor from another world whose powers complicate her mission.","https://images.yenpress.com/imgs/9781975319694.jpg?h=612&s=886a08c503773a859e5c744cb3d16daf&type=books&w=408","9781975319694"],["Manga","Girls’ Last Tour","2014","Sci-Fi,Slice of Life|Melancholic|Survival","Two girls drive through an empty city in search of food, fuel and a little company.","https://images.yenpress.com/imgs/9780316470629.jpg?h=612&s=3932569bc29c2635483bb6c751468337&type=books&w=408","9780316470629"],["Manga","The Summer Hikaru Died","2021","Horror,Mystery|Melancholic|Supernatural","A teenager suspects that the friend who returned from the mountains is someone else.","https://images.yenpress.com/imgs/9781975360559.jpg?h=612&s=ed564c844e77285ce928a7a944ec67fa&type=books&w=408","9781975360559"],["Manga","Toilet-bound Hanako-kun","2014","Fantasy,Comedy|Dreamy|Supernatural","A student summons a school ghost in the hope of fixing her love life.","https://images.yenpress.com/imgs/9780316517126.jpg?h=612&s=5ec4893b547c0df5b5586330fea2cd92&type=books&w=408","9780316517126"],["Manhwa","The Horizon","2016","Drama,Psychological|Melancholic|Survival","Two children walk an empty road through the remains of a war.","https://images.yenpress.com/imgs/9798400900297.jpg?h=612&s=46777a33b7a2f4753d22da32bb7feb3f&type=books&w=408","9798400900297"],["Manhwa","My Gently Raised Beast","2020","Romance,Fantasy|Cozy|Found Family","A lonely princess makes a friend in a black cat with a startling secret.","https://images.yenpress.com/imgs/9798400900099.jpg?h=612&s=b6de06706307007177aae3668410ec22&type=books&w=408","9798400900099"]]
for(const [format,title,year,tags,story,art,isbn] of illustrated){
 const x=selectEdition(format,title,year,tags,story,4.4,art,{isbn,edition:['Translated',...format==='Light Novel'?[]:['Graphic Novel']]})
 const anime=newEditions.get('Anime'+normalize(title))
 if(anime)connectEditions(x,anime)
}
selectEdition('Manhua','Dinghai Fusheng Records','2020','Fantasy,Adventure|Dreamy|Supernatural','A young exorcist searches for a protector in a world where magic has gone silent.',4.5,'https://sevenseasentertainment.com/wp-content/uploads/2024/06/dinghaiFushengMC1_coverFRONT.jpg',{edition:['Graphic Novel','Translated']})
// Search AniList by country and title when a publisher does not provide a stable cover.
const chineseComics=`The One|2005|Romance,Drama|Coming of Age|A reluctant model follows a photograph into the world of high fashion.
The Legend of the Condor Heroes|1998|Adventure,Action|Martial arts|Two boys born into a broken alliance grow up on opposite sides of a conflict.
The Return of the Condor Heroes|1988|Romance,Action|Martial arts|An orphan finds an unlikely teacher in a secluded ancient tomb.
Chinese Hero: Tales of the Blood Sword|1980|Action,Fantasy|Revenge|A swordsman leaves China for America with a treasured blade and a violent past.
Oriental Heroes|1970|Action,Crime|Martial arts|Young martial artists fight neighbourhood gangs on the streets of Hong Kong.
Fung Wan|1989|Fantasy,Action|Martial arts|Two fighters discover that a powerful leader has been shaping their destinies.
The King of Blaze|1991|Fantasy,Romance|Reincarnation|A fire deity searches across lifetimes for a lost companion.
Please Take My Brother Away!|2014|Comedy,Slice of Life|Family|A long-suffering sister tries to survive school with her spectacularly annoying brother.
All Saints Street|2016|Comedy,Fantasy|Found Family|A gentle demon moves into a shared apartment full of supernatural roommates.
Nan Hao & Shang Feng|2019|Comedy,Slice of Life|Friendship|Two school friends turn ordinary errands into elaborate disasters.
I Ship My Rival x Me|2019|Romance,Comedy|Rivals|An actor discovers that fans are imagining a romance between him and his biggest rival.
Little Mushroom|2023|Sci-Fi,Drama|Survival|A mushroom takes human form to search for a lost spore in the last stronghold of humanity.
Heaven Official’s Blessing|2019|Fantasy,Romance|Supernatural|A disgraced god returns to the heavens and meets a mysterious stranger on his first assignment.
A Peach Offering for the Imperial Court|2022|History,Romance|Reincarnation|A man gets another chance to understand the person who stood by him in his first life.
The Last Human|2017|Horror,Action|Survival|A survivor wakes up just before a zombie outbreak with years of hard-won knowledge.
The Great Ruler|2014|Fantasy,Adventure|Martial arts|A young cultivator sets out to discover what lies beyond his academy.
Martial Universe|2013|Fantasy,Action|Martial arts|A boy from a fading clan finds a stone talisman with extraordinary properties.
Yuan Zun|2018|Fantasy,Action|Revenge|A prince searches for a way to reclaim the destiny stolen at his birth.
Apotheosis|2015|Fantasy,Action|Martial arts|A former noble discovers a way to forge his own body like a weapon.
Star Martial God Technique|2016|Fantasy,Adventure|Martial arts|A student from a poor family wins a rare place at a martial academy.
Versatile Mage|2018|Fantasy,Action|Parallel worlds|A student wakes to a familiar city where science classes have been replaced by magic.
The Ultimate of All Ages|2021|Fantasy,Action|Reincarnation|A legendary martial artist wakes in the body of an underestimated teenager.
Spare Me, Great Lord!|2018|Fantasy,Comedy|Supernatural|An orphan discovers a power that grows whenever he annoys someone.
Release That Witch|2018|Fantasy,Adventure|Parallel worlds|An engineer wakes as a prince and recruits witches to build a new kind of town.
My Wife Is From a Thousand Years Ago|2021|Romance,Slice of Life|Time travel|A swordswoman from the Tang dynasty appears at a modern young man’s door.
My Wife Is a Demon Queen|2018|Fantasy,Adventure|Parallel worlds|An aspiring artist is summoned to help a deposed demon queen recover her throne.
I’m Really Not the Demon God’s Lackey|2021|Fantasy,Mystery|Misunderstanding|A bookseller offers friendly advice to customers who mistake him for a terrifying occult power.
The Demon King Who Lost His Job|2019|Fantasy,Comedy|Rivals|An unemployed demon king crosses paths with a heroine facing the same predicament.
The Ghostly Doctor|2018|Fantasy,Romance|Reincarnation|A gifted doctor wakes in a stolen identity and sets out to reclaim her life.
The Journey of Flower|2015|Fantasy,Romance|Supernatural|A girl haunted by spirits seeks a master who can teach her to survive.
The Fox Spirit Matchmaker|2012|Fantasy,Romance|Reincarnation|A young fox spirit helps lovers separated by reincarnation find one another.
Soul Land II: The Peerless Tang Sect|2012|Fantasy,Adventure|Martial arts|A boy with unusual spiritual eyes joins an order that has fallen from its former glory.`
for(const line of chineseComics.split('\n')){
 const [title,year,genres,theme,story]=line.split('|')
 const genre=genres.split(',')
 const mood=genre.includes('Comedy')?'Cozy':genre.includes('Action')?'Adrenaline':genre.includes('Romance')?'Dreamy':'Cerebral'
 const id=edition('Manhua',title,year,genre,story,{topic:[theme],mood:[mood],edition:['Translated','Graphic Novel']})
 if(title.startsWith('Soul Land II'))connectEditions(catalog[id],catalog[156263])
}
// Enrich the existing records in place so saved IDs survive catalog refreshes.
const grace=catalog.find(x=>x.format==='Movie'&&x.imdb==='tt12042730')!
const weir=picks.find(x=>x.format==='Book'&&x.isbn==='9780593135204')!
weir.platform=[...new Set(weir.platform)]
Object.assign(grace,{
 external:687163,creator:'Phil Lord, Christopher Miller',cast:['Ryan Gosling','Sandra Hüller'],
 length:'2h 36m',duration:'Longer journeys',status:'Standalone',platform:['Prime Video'],
 genre:['Sci-Fi','Adventure','Drama'],mood:['Cerebral','Adrenaline'],topic:['Survival','Found Family'],
 story:'Science teacher Ryland Grace wakes up alone on a spacecraft. To save a fading Sun, he must reconstruct his mission and find a way to communicate with an unexpected ally.',
 link:weir.id
})
connectEditions(weir,grace)
for(const [name,years] of [['The Thursday Murder Club',['2025']],['Annihilation',['2018']],['Rebecca',['1940','2020']]] as const){
 const book=picks.find(x=>x.format==='Book'&&x.title===name)
 const films=catalog.filter(x=>x.format==='Movie'&&x.title===name&&years.some(y=>y===x.year))
 if(book&&films.length)connectEditions(book,...films)
}
// Link verified print originals to their screen adaptations without renumbering
// any existing watchlist records. The short editorial notes are house copy.
const heroManga=edition('Manga','My Hero Academia','2014',['Action','Comedy'],
 'Izuku keeps a notebook on every hero he admires, but his own chance to become one starts with a split-second decision.',
 {alias:'Boku no Hero Academia',creator:'Kōhei Horikoshi',external:85486,status:'Completed',length:'42 vols',edition:['Graphic Novel','Translated'],platform:['Viz'],topic:['Coming of Age'],mood:['Adrenaline']})
patch(32020,{alias:'Boku no Hero Academia',title:'My Hero Academia',year:'2016',creator:'Bones',genre:['Action','Comedy'],status:'Completed',length:'170 ep',
 story:'In a world where powers are commonplace, a powerless teenager gets a chance to train beside the next generation of heroes.'})
patch(55904,{external:101922,alias:'Kimetsu no Yaiba',creator:'ufotable',length:'63 ep',
 story:'Tanjiro sets out to find a cure for his sister after a demon attack changes their lives.'})
patch(55923,{external:87216,creator:'Koyoharu Gotouge',alias:'Kimetsu no Yaiba',length:'23 vols',status:'Completed',
 story:'A charcoal seller joins a hidden order of swordsmen to protect his sister and track the demon who attacked their family.'})
patch(29582,{external:16498,imdb:'tt2560140',imdbId:'tt2560140',creator:'Wit Studio, MAPPA',length:'89 ep',status:'Completed',genre:['Action','Drama','Fantasy'],topic:['Survival','Revenge'],
 story:'When giants break through the walls protecting his hometown, Eren joins the soldiers who venture beyond the last human settlements.'})
patch(55920,{creator:'Hajime Isayama',length:'34 vols',status:'Completed',story:'Three friends raised inside a walled city dream of seeing the ocean, but enormous creatures stand between them and the outside world.'})
patch(31388,{external:20464,alias:'Haikyuu!!',year:'2014',length:'85 ep',creator:'Production I.G',story:'A short but spectacular jumper joins his high school volleyball team and finds his fiercest rival on the same side of the net.'})
patch(128576,{creator:'Haruichi Furudate',length:'45 vols',year:'2012',status:'Completed',story:'Hinata brings a prodigious jump and very little experience to a volleyball club determined to regain its reputation.'})
for(const ids of [[heroManga,32020,88264],[55904,55923,88261],[31388,128576]]){
 connectEditions(...ids.map(i=>catalog[i]))
}
for(const [ids,a,b] of [
 [[32020,heroManga],'The training exercises double as tiny character studies.','A whole classroom gets room to grow, even if that sometimes slows the main story.'],
 [[55904,55923],'The family bond makes even a quiet pause between fights feel urgent.','Each new technique has its own rhythm and silhouette.'],
 [[29582,55920],'The walls make an entire world feel like a locked room.','Worth following closely. Small details gain weight as the horizon widens.'],
 [[31388,128576],'You can feel the changing momentum of a match in a single glance across the net.','The opposing teams have dreams just as vivid as the home side.']
] as const){
 for(const id of ids)catalog[id].community=[a,b].map(text=>({author:'Nocturnal',text,source:'Editorial',scale:5}))
}
for(const x of catalog){
 if(x.genre.includes(x.length))x.length='—'
}
export const searchIndex=catalog.map(x=>[x.title,x.format,x.creator,x.alias,...x.genre,...x.topic,...x.mood].join(' ').toLowerCase())
