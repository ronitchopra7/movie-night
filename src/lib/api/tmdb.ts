import {fetchJson,deadline} from './coordinator.ts'
import {plain,rating} from './metadata.ts'
import type {Title} from '../../data/catalog'
const genres:Record<string,number>={Action:28,Adventure:12,Animation:16,Comedy:35,Crime:80,Documentary:99,Drama:18,Family:10751,Fantasy:14,History:36,Horror:27,Music:10402,Mystery:9648,Romance:10749,'Sci-Fi':878,Thriller:53,War:10752,Western:37}
export const tmdbKey=()=>process.env.TMDB_API_KEY||process.env.VITE_TMDB_API_KEY||process.env.NEXT_PUBLIC_TMDB_API_KEY
const image=(path:string,size:string)=>path?'https://image.tmdb.org/t/p/'+size+path:undefined
type Film={status?:string;seasons?:{name:string;season_number:number;episode_count:number;air_date:string;poster_path:string;overview:string;vote_average:number}[];vote_count?:number;reviews?:{results:{content:string;author:string;created_at:string;author_details?:{rating?:number}}[]};external_ids?:{imdb_id?:string};runtime?:number;episode_run_time?:number[];number_of_episodes?:number;genres?:{id:number}[];credits?:{cast:{name:string}[];crew:{name:string;job:string}[]};created_by?:{name:string}[];'watch/providers'?:{results:Record<string,{flatrate?:{provider_id:number}[];free?:{provider_id:number}[];ads?:{provider_id:number}[]}>};id:number;title?:string;name?:string;release_date?:string;first_air_date?:string;overview:string;genre_ids?:number[];poster_path:string;backdrop_path:string;vote_average:number}
const mood=(g:string[])=>[/Action|Horror|Thriller/.test(g.join())?'Adrenaline':/Comedy|Family/.test(g.join())?'Cozy':/Drama/.test(g.join())?'Melancholic':'Cerebral']
async function screenRequest(path:string,signal?:AbortSignal,params:Record<string,string>={}){
 const key=tmdbKey()
 const url=new URL('https://api.themoviedb.org/3/'+path)
 url.search=new URLSearchParams(params).toString()
 const headers:Record<string,string>={}
 if(key?.includes('.'))headers.Authorization='Bearer '+key
 else url.searchParams.set('api_key',key||'')
 return fetchJson(url,{headers,signal:deadline(signal,8000)})
}
export async function screens(p:URLSearchParams,format:string,page:number,title:string|undefined,id:number|undefined,filters:string[],requested:string[],region:string,services:Record<string,number>,signal?:AbortSignal){
 const tmdb=(path:string,params?:Record<string,string>)=>screenRequest(path,signal,params)
 const base={id:0,format,style:'',link:-1,topic:[],duration:'Unspecified'}
 const kind=format==='TV Show'||p.get('tv')==='1'?'tv':'movie'
 const codes:Record<string,number>={...genres,...kind==='tv'?{Action:10759,Adventure:10759,Fantasy:10765,'Sci-Fi':10765}:{}}
 const genreIds=filters.map(g=>codes[g as keyof typeof codes]).filter(Boolean)
 const params:Record<string,string>={page:String(page),watch_region:region,include_adult:'false'}
 if(requested.length){params.with_watch_providers=requested.map(k=>services[k]).join('|');params.with_watch_monetization_types='flatrate|free|ads'}
 if(genreIds.length)params.with_genres=genreIds.join('|')
 if(format==='Documentary')params.with_genres='99'
 else params.without_genres='99'
 const lane=p.get('lane')
 if(lane==='recent'){
  const now=new Date()
  const field=kind==='tv'?'first_air_date':'primary_release_date'
  params[field+'.lte']=now.toISOString().slice(0,10)
  now.setUTCDate(now.getUTCDate()-180)
  params[field+'.gte']=now.toISOString().slice(0,10)
  params.sort_by='popularity.desc'
 }
 if(lane==='rated'){params.sort_by='vote_average.desc';params['vote_count.gte']=format==='Documentary'?'25':'150'}
 const trending=lane==='trending'&&!requested.length&&!filters.length&&format!=='Documentary'
 if(lane==='trending'&&!trending)params.sort_by=kind==='tv'?'first_air_date.desc':'primary_release_date.desc'
 if(lane==='trending'&&!trending)params['vote_count.gte']='20'
 const year=p.get('year')
 const detail=(n:number)=>tmdb(kind+'/'+n,{append_to_response:'external_ids,reviews,credits,watch/providers'})
 const season=Number(p.get('season'))
 if(id&&kind==='tv'&&Number.isInteger(season)&&season>0&&season<=1000){
  const part=await tmdb('tv/'+id+'/season/'+season)
  const today=new Date().toISOString().slice(0,10)
  const episodes=part.episodes||[]
  const dates=episodes.map((e:{air_date:string})=>e.air_date)
  const status=dates.length&&dates.every((d:string)=>d&&d<=today)?'Completed':dates.some((d:string)=>d&&d<=today)?'Airing':'Upcoming'
  return Response.json({items:[{...base,title:part.name||'Season '+season,year:part.air_date?.slice(0,4)||'—',poster:image(part.poster_path,'w780'),story:plain(part.overview),length:episodes.length?episodes.length+' ep':'—',status,sourceRating:rating('TMDB',part.vote_average,10),genre:[],mood:[],platform:[]}]})
 }
 const data=id?{results:[await detail(id)]}:title?await tmdb('search/'+kind,{query:title,...year&&/^\d{4}$/.test(year)?{[kind==='movie'?'year':'first_air_date_year']:year}:{}}):trending?await tmdb('trending/'+kind+'/week',{page:String(page)}):await tmdb('discover/'+kind,params)
 const rows:Film[]=title?data.results.filter((a:Film)=>id||(a.title||a.name||'').toLowerCase()===title.toLowerCase()).slice(0,1):data.results.filter((a:Film)=>!trending||!a.genre_ids?.includes(99))
 const items=await Promise.all(rows.map(async(a):Promise<Title>=>{
 if(title&&!id)a=await detail(a.id)
 const minutes=a.runtime||a.episode_run_time?.[0]
 const crew=a.created_by?.map(c=>c.name)||a.credits?.crew?.filter(c=>c.job==='Director').map(c=>c.name)
 const cast=a.credits?.cast?.slice(0,6).map(c=>c.name)
 const idsForGenres=a.genre_ids||a.genres?.map(g=>g.id)
 const g=Object.keys(codes).filter(k=>idsForGenres?.includes(codes[k as keyof typeof codes]))
 let platform=requested.length===1&&!title?requested:[]
 if(!platform.length&&(title||id||requested.length>1))try{
 const offers=(a['watch/providers']||await tmdb(kind+'/'+a.id+'/watch/providers')).results?.[region]
 const ids=[...offers?.flatrate||[],...offers?.free||[],...offers?.ads||[]].map(o=>o.provider_id)
 platform=Object.keys(services).filter(k=>ids.includes(services[k]))
 }catch{/* Metadata still works without an offer. */}
 const community=(a.reviews?.results||[]).map(r=>({author:r.author||'TMDB member',text:plain(r.content).slice(0,5000),date:r.created_at?.slice(0,10),rating:r.author_details?.rating,scale:10,source:'TMDB'})).filter(r=>r.text).slice(0,3)
 const regular=a.seasons?.filter(s=>s.season_number>0)
 const parts=regular?.map((s,i)=>({number:s.season_number,label:s.name||'Season '+s.season_number,episodes:s.episode_count,year:s.air_date?.slice(0,4)||'—',poster:image(s.poster_path,'w780'),story:plain(s.overview),score:s.vote_average||undefined,status:!s.air_date||s.air_date>new Date().toISOString()?'Upcoming':i<regular.length-1||['Ended','Canceled'].includes(a.status||'')?'Completed':undefined}))
 return {...base,status:a.status,parts,community,sourceRating:rating('TMDB',a.vote_average,10,a.vote_count),imdbId:a.external_ids?.imdb_id||undefined,tv:kind==='tv',region,creator:crew?.join(', '),cast,remote:region+'-'+kind+'-'+a.id,external:a.id,title:a.title||a.name||'',year:String(a.release_date||a.first_air_date||'—').slice(0,4),poster:image(a.poster_path,'w780'),backdrop:image(a.backdrop_path,'w1280'),story:plain(a.overview),genre:g,mood:mood(g),length:minutes?minutes+' min':a.number_of_episodes?a.number_of_episodes+' ep':'—',duration:minutes?(minutes<40?'Short film':minutes<120?'Under two hours':'Longer journeys'):'Unspecified',rating:a.vote_average/2,platform}
 }))
 return Response.json({items,more:page<Math.min(data.total_pages,500)})
}
