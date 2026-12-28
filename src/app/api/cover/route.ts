import {fetchJson,deadline} from '../../../lib/api/coordinator.ts'
// Artwork only. These services are never used to infer Canadian subscriptions.
const normalize=(s:string)=>s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'')


export async function GET(req:Request){
 const get=(url:string)=>fetchJson(url,{signal:deadline(req.signal,4500)})
 const p=new URL(req.url).searchParams, title=p.get('title')?.slice(0,200),year=p.get('year')||'',format=p.get('format')
 const urls:string[]=[]
 if(!title||!normalize(title))return Response.json({urls})
 const name=encodeURIComponent(title)
 const matches=(s:string)=>typeof s==='string'&&normalize(s)===normalize(title)
 const jobs:Promise<void>[]=[]
 // A failed provider must never suppress an independent fallback.
 if(format==='Game'){
  jobs.push(get('https://store.steampowered.com/api/storesearch/?cc=CA&l=en&term='+name).then(data=>{
   for(const item of data.items)if(matches(item.name)&&item.type==='app'){
    urls.push('https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+Number(item.id)+'/library_600x900.jpg',item.tiny_image)
    break
   }
  }))
 }else if(format==='Book'){
  const author=encodeURIComponent(p.get('author')?.slice(0,120).split(',')[0]||'')
  jobs.push(get('https://openlibrary.org/search.json?fields=title,cover_i,first_publish_year&limit=8&title='+name+'&author='+author).then(data=>{
   for(const x of data.docs)if(x.cover_i&&matches(x.title)&&(author||String(x.first_publish_year)===year)){
    urls.push('https://covers.openlibrary.org/b/id/'+x.cover_i+'-L.jpg?default=false')
   }
  }))
 }else if(['Anime','Manga','Light Novel','Manhwa','Manhua'].includes(format||'')){
  const anime=format==='Anime'
  const type=anime?'':format==='Light Novel'?'&type=lightnovel':format==='Manhwa'?'&type=manhwa':format==='Manhua'?'&type=manhua':'&type=manga'
  jobs.push(get('https://api.jikan.moe/v4/'+(anime?'anime':'manga')+'?sfw=true&limit=8&q='+name+type).then(data=>{
   for(const x of data.data){
    const start=(anime?x.aired:x.published)?.from
    if(/^\d{4}$/.test(year)&&!start?.startsWith(year))continue
    if([x.title,x.title_english,x.title_japanese].some(matches)){
     urls.push(x.images?.jpg?.large_image_url,x.images?.jpg?.image_url)
     break
    }
   }
  }))
 }
 if((format==='TV Show'||format==='Documentary')&&/^\d{4}$/.test(year)){
  jobs.push(get('https://api.tvmaze.com/search/shows?q='+name).then(data=>{
   for(const {show} of data)if(show.image&&matches(show.name)&&show.premiered?.startsWith(year)){
    urls.push(show.image.original,show.image.medium)
    break
   }
  }))
 }
 if((format==='Movie'||format==='Documentary')&&/^\d{4}$/.test(year)){
  jobs.push(get('https://itunes.apple.com/search?country=CA&media=movie&entity=movie&limit=10&term='+name).then(data=>{
   for(const film of data.results)if(matches(film.trackName)&&film.releaseDate?.startsWith(year)&&film.artworkUrl100){
    urls.push(film.artworkUrl100.replace('100x100bb','600x900bb'))
    break
   }
  }))
 }
 if(format==='Game'||((format==='Movie'||format==='Documentary')&&/^\d{4}$/.test(year))){
  const topic=format==='Game'?'video game':year+' film'
  jobs.push(get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&prop=pageimages&piprop=original&pilicense=any&titles='+encodeURIComponent(title+' ('+topic+')')).then(data=>{
   const url=data.query.pages[0]?.original?.source
   if(url?.startsWith('https://upload.wikimedia.org/'))urls.push(url)
  }))
 }
 await Promise.allSettled(jobs)
 const valid=[...new Set(urls.filter(url=>url?.startsWith('https://')))].slice(0,5)
 return Response.json({urls:valid},{headers:{'Cache-Control':valid.length?'public, max-age=21600':'no-store'}})
}
