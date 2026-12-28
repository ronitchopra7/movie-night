import {discoverCanada} from '../../../lib/streaming.ts'


import {channels,usa} from '../../../lib/canada.ts'
import {books,games} from '../../../lib/api/library.ts'
import {aniList} from '../../../lib/api/anilist.ts'
import {screens,tmdbKey} from '../../../lib/api/tmdb.ts'
export async function GET(req:Request){
 const p=new URL(req.url).searchParams, format=p.get('format')||'Movie', page=Math.max(1,Math.min(500,Number(p.get('page'))||1))
 const region=p.get('region')==='US'?'US':'CA',services=region==='CA'?channels:usa, title=p.get('title')?.slice(0,180),id=Number(p.get('id'))||undefined
 const requested=p.getAll('provider').filter(k=>Object.hasOwn(services,k))
 const filters=p.getAll('genre'),ani=['Anime','Manga','Manhwa','Manhua','Light Novel'].includes(format)
 try{
 if(format==='Book')return await books(p,page,filters,title,req.signal)
 if(format==='Game')return await games(p,page,filters,title,req.signal)
 if(ani)return await aniList(p,format,page,title,id,filters,req.signal)
 if(!tmdbKey()){
 if(title||id||region==='US')return Response.json({message:'TMDB key missing · local catalog'})
 return Response.json(await discoverCanada(format,Math.max(1,Math.min(500,Number(p.get('sequence'))||page)),requested,filters,req.signal))
 }
 return await screens(p,format,page,title,id,filters,requested,region,services,req.signal)
 }catch{
 return Response.json({message:'Live listings unavailable · local catalog'})
 }
}
