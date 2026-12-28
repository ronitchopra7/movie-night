import {fetchJson,deadline} from './api/coordinator.ts'
import {channels} from './canada.ts'
import type {Title} from '../data/catalog.ts'

// Canadian offer discovery for installations without a TMDB credential.
type Content={title:string;originalReleaseYear:number;posterUrl?:string;shortDescription?:string;runtime?:number;externalIds?:{imdbId?:string};genres:{shortName:string;translation:string}[]}
type Results={popularTitles:{edges:{node:{id:string;content:Content}}[];pageInfo:{hasNextPage:boolean}}}
type Providers={packages:{packageId:number;shortName:string}[]}
const genreNames:Record<string,string>={sfc:'Sci-Fi',fnt:'Fantasy',trl:'Thriller',act:'Action',cmy:'Comedy',crm:'Crime',drm:'Drama',doc:'Documentary',hrr:'Horror',rma:'Romance',ani:'Animation',fml:'Family',hst:'History',war:'War',wsn:'Western'}
async function request<T>(signal:AbortSignal|undefined,query:string,variables:Record<string,unknown>={}):Promise<T>{
 const result=await fetchJson<{data?:T}>('https://apis.justwatch.com/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables}),signal:deadline(signal,6500)})
 if(!result.data)throw Error('No regional data')
 return result.data
}
const fields='title originalReleaseYear posterUrl shortDescription runtime externalIds { imdbId } genres { shortName translation(language: en) }'
const query=`query Canada($filter:TitleFilter!,$offset:Int!){
 popularTitles(country:CA,first:40,offset:$offset,sortBy:POPULAR,filter:$filter){
 pageInfo{hasNextPage}
 edges{node{... on Movie{id content(country:CA,language:en){${fields}}}
 ... on Show{id content(country:CA,language:en){${fields}}}}}
 }}`
export async function discoverCanada(format:string,page:number,services:string[],genres:string[],signal?:AbortSignal){
 const media=format==='TV Show'?'SHOW':'MOVIE'
 const packages=services.length?await request<Providers>(signal,'query CanadaProviders { packages(country:CA,platform:WEB){packageId shortName} }'):undefined
 const selections=services.length?services.map(name=>({name,code:packages?.packages.find(o=>o.packageId===channels[name])?.shortName})).filter(s=>s.code):[{name:'',code:''}]
 if(!selections.length)throw Error('Unavailable service')
 const codes=Object.keys(genreNames).filter(k=>genres.includes(genreNames[k]))
 const pages=await Promise.all(selections.map(async({name,code})=>{
 const filter={objectTypes:[media],packages:code?[code]:undefined,monetizationTypes:['FLATRATE','ADS','FREE'],genres:format==='Documentary'?['doc']:codes.length?codes:undefined}
 const {popularTitles}=await request<Results>(signal,query,{filter,offset:(page-1)*40})
 const items:Title[]=[]
 for(const {node} of popularTitles.edges){
 const c=node.content
 if(!c?.title)continue
 const genre=c.genres.map(g=>genreNames[g.shortName]||g.translation).filter(Boolean)
 if(format==='Movie'&&genre.includes('Documentary'))continue
 const path=c.posterUrl?.match(/\/poster\/(\d+)/)?.[1]
 const minutes=c.runtime
 items.push({id:0,remote:'jw-'+node.id,title:c.title,format,year:String(c.originalReleaseYear||'—'),genre,topic:[],platform:name?[name]:[],imdb:c.externalIds?.imdbId,
 poster:path?'https://images.justwatch.com/poster/'+path+'/s592/'+encodeURIComponent(c.title.toLowerCase().replace(/\s+/g,'-'))+'.jpg':undefined,
 mood:[genre.some(g=>['Horror','Action','Thriller'].includes(g))?'Adrenaline':genre.includes('Comedy')?'Cozy':genre.includes('Drama')?'Melancholic':'Cerebral'],
 length:minutes?minutes+' min':'—',duration:minutes&&media==='MOVIE'?(minutes<40?'Short film':minutes<120?'Under two hours':'Longer journeys'):'Unspecified',
 story:c.shortDescription||genre.join(' · '),style:'',link:-1})
 }
 return {items,more:popularTitles.pageInfo.hasNextPage}
 }))
 const byId=new Map<string,Title>()
 for(const x of pages.flatMap(p=>p.items)){
 const old=byId.get(x.remote!)
 if(old)old.platform.push(...x.platform)
 else byId.set(x.remote!,x)
 }
 return {items:[...byId.values()],more:pages.some(p=>p.more)}
}
