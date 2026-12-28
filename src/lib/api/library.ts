import {fetchJson,deadline} from './coordinator.ts'
import {plain,rating} from './metadata.ts'
import type {Title} from '../../data/catalog'
type Work={key:string;title:string;cover_i?:number;author_name?:string[];first_publish_year?:number;number_of_pages_median?:number;ratings_average?:number;ratings_count?:number;subject?:string[]}
type Game={developers?:{name:string}[];id:number;name:string;background_image:string;released?:string;rating:number;ratings_count?:number;genres:{name:string}[];description_raw?:string;playtime?:number;stores?:{store:{name:string}}[]}
function get<T>(url:URL|string,signal?:AbortSignal):Promise<T>{
 return fetchJson<T>(url,{signal:deadline(signal,8500)})
}
const base={id:0,style:'',link:-1,duration:'Unspecified',topic:[]}
const mood=(g:string[])=>[/Action|Thriller|Horror/.test(g.join())?'Adrenaline':/Comedy|Family/.test(g.join())?'Cozy':'Cerebral']
const subjects=['Fantasy','Mystery','Romance','Sci-Fi','Thriller','Horror','Drama','History','Adventure']
const subject=(s:string)=>s==='Sci-Fi'?'science fiction':s.toLowerCase()
export async function books(p:URLSearchParams,page:number,filters:string[],title?:string,signal?:AbortSignal){
 const url=new URL('https://openlibrary.org/search.json')
 const work=p.get('work')
 const q=work&&/^\/works\/OL\d+W$/.test(work)?'key:'+work:title?'title:"'+title.replaceAll('"','')+'"':filters.length?'subject:('+filters.map(g=>'"'+subject(g).replaceAll('"','')+'"').join(' OR ')+')':'subject:fiction'
 url.search=new URLSearchParams({q,...title&&!work&&p.get('author')?{author:p.get('author')!}:{},fields:'key,title,author_name,first_publish_year,number_of_pages_median,cover_i,subject,ratings_average,ratings_count',page:String(page),limit:title?'1':'48',...title?{}:{sort:'readinglog'}}).toString()
 const data=await get<{docs:Work[];numFound:number}>(url,signal)
 const items=await Promise.all(data.docs.filter(b=>/^\/works\/OL\d+W$/.test(b.key)).map(async(row):Promise<Title>=>{
 const b={...row}
 let story=''
 if(title){
 const root='https://openlibrary.org'+b.key
 const [details,ratings]=await Promise.allSettled([
  get<{description?:string|{value:string};subjects?:string[]}>(root+'.json',signal),
  get<{summary?:{average?:number;count?:number}}>(root+'/ratings.json',signal)
 ])
 if(details.status==='fulfilled'){
  const {description,subjects}=details.value
  story=plain(typeof description==='string'?description:description?.value)
  if(subjects?.length)b.subject=subjects
 }
 if(ratings.status==='fulfilled'&&ratings.value.summary){
  b.ratings_average=ratings.value.summary.average??b.ratings_average
  b.ratings_count=ratings.value.summary.count??b.ratings_count
 }
 }
 const pages=b.number_of_pages_median
 const tags=(b.subject||[]).map(s=>s.toLowerCase())
 const genre=subjects.filter(g=>tags.includes(subject(g)))
 return {...base,format:'Book',sourceRating:rating('Open Library',b.ratings_average,5,b.ratings_count),topic:b.subject?.slice(0,5)||[],remote:'ol'+b.key,work:b.key,title:b.title,year:String(b.first_publish_year||'—'),creator:b.author_name?.join(', '),length:pages?pages+' pp':'—',commitment:pages?[pages<250?'Novella (<250 pages)':pages<=450?'Standard Novel (250–450 pages)':pages>=500?'Epic (500+ pages)':'451–499 pages']:[],rating:b.ratings_average,genre,mood:mood(genre),story:story||(!title?[b.author_name?.join(', '),...genre].filter(Boolean).join(' · '):''),platform:['Library'],poster:b.cover_i?'https://covers.openlibrary.org/b/id/'+b.cover_i+'-L.jpg?default=false':undefined}
 }))
 return Response.json({items,more:!title&&page*48<data.numFound})
}
export async function games(p:URLSearchParams,page:number,filters:string[],title?:string,signal?:AbortSignal){
 const key=process.env.VITE_RAWG_API_KEY
 if(!key)return Response.json({message:'Games · local catalog'})
 const url=new URL('https://api.rawg.io/api/games')
 const id=Number(p.get('id'))
 const genres=filters.map(g=>g.toLowerCase()).filter(g=>['action','adventure','strategy','rpg','puzzle','racing','shooter'].includes(g))
 url.search=new URLSearchParams({key,page:String(page),page_size:'40',ordering:p.get('lane')==='rated'?'-metacritic':p.get('lane')==='trending'?'-added':'-rating',...title?{search:title,search_exact:'true'}:{},...genres.length?{genres:genres.join(',')}:{}}).toString()
 const data=title&&id?{results:[] as Game[],next:null}:await get<{results:Game[];next:string|null}>(url,signal)
 const match=id||data.results.find(g=>g.name.toLowerCase()===title?.toLowerCase())?.id
 const games=title?match?[await get<Game>('https://api.rawg.io/api/games/'+match+'?key='+encodeURIComponent(key),signal)]:[]:data.results
 const items=games.map((g):Title=>{
 const genre=g.genres.map(v=>v.name)
 return {...base,format:'Game',creator:g.developers?.map(d=>d.name).join(', '),sourceRating:rating('RAWG',g.rating,5,g.ratings_count),remote:'rawg-'+g.id,external:g.id,title:g.name,year:g.released?.slice(0,4)||'—',genre,mood:mood(genre),story:plain(g.description_raw)||genre.join(' · '),length:g.playtime?g.playtime+' h':'—',rating:g.rating,platform:g.stores?.map(s=>s.store.name)||[],poster:g.background_image,backdrop:g.background_image}
 })
 return Response.json({items,more:!title&&!!data.next})
}
