import assert from 'node:assert/strict'
process.env.TMDB_API_KEY='fixture'
const {GET}=await import('../src/app/api/catalog/route.ts')
const query=async args=>(await GET(new Request('http://localhost/api/catalog?'+args))).json()
let calls=[]
global.fetch=async(url,options)=>{
 const link=new URL(url)
 calls.push(link)
 if(link.hostname==='graphql.anilist.co'){
   const {variables}=JSON.parse(options.body)
   assert.equal(variables.type,'MANGA')
   assert.equal(variables.kind,'NOVEL')
   assert.equal(variables.page,3)
   return Response.json({data:{Page:{pageInfo:{hasNextPage:true},media:[{id:1,title:{english:'Novel'},startDate:{year:2020},genres:['Drama'],coverImage:{large:'cover'},externalLinks:[]}]}}})
 }
 if(link.pathname.endsWith('/watch/providers'))return Response.json({results:{CA:{flatrate:[{provider_id:8}]}}})
 return Response.json({total_pages:9,results:[{id:123,name:'Fixture',overview:'Hook',first_air_date:'2019',genre_ids:[18],backdrop_path:'/frame.jpg',poster_path:'/poster.jpg',vote_average:8}]})
}
let data=await query('format=TV+Show&genre=Drama&region=CA&page=2&provider=Netflix')
assert.equal(calls[0].pathname,'/3/discover/tv')
assert.equal(calls[0].searchParams.get('watch_region'),'CA')
assert.equal(calls[0].searchParams.get('with_watch_providers'),'8')
assert.equal(calls[0].searchParams.get('page'),'2')
assert.equal(calls[0].searchParams.get('with_genres'),'18')
assert(data.more&&data.items[0].backdrop.includes('/w1280/')&&data.items[0].poster.includes('/w780/'))
assert.deepEqual(data.items[0].platform,['Netflix'])
data=await query('format=Movie&region=US')
assert.equal(calls[1].searchParams.get('watch_region'),'US')
assert.equal(calls[1].pathname,'/3/discover/movie')
assert.deepEqual(data.items[0].platform,[])
data=await query('format=Light+Novel&page=3')
assert.equal(data.items[0].title,'Novel')
global.fetch=async()=>{throw Error('offline')}
assert((await query('format=Movie')).message)
console.log('Mocked TMDB and AniList pagination, watch regions and fallback passed.')
let prime
global.fetch=async url=>{
 prime=new URL(url)
 return Response.json({results:[],total_pages:1})
}
await query('provider=Prime+Video&region=US')
assert.equal(prime.searchParams.get('watch_region'),'US')
assert.equal(prime.searchParams.get('with_watch_providers'),'9')
await query('provider=Prime+Video&region=CA')
assert.equal(prime.searchParams.get('with_watch_providers'),'119')
delete process.env.TMDB_API_KEY
delete process.env.VITE_TMDB_API_KEY
const noKey=await import('../src/app/api/catalog/route.ts?without-key')
global.fetch=async (url,init)=>{
 const {query,variables}=JSON.parse(init.body)
 assert.equal(url,'https://apis.justwatch.com/graphql')
 assert(query.includes('country:CA'))
 if(query.includes('CanadaProviders'))return Response.json({data:{packages:[{packageId:8,shortName:'nfx'}]}})
 assert.deepEqual(variables.filter.packages,['nfx'])
 assert.deepEqual(variables.filter.objectTypes,['MOVIE'])
 assert.equal(variables.offset,40)
 return Response.json({data:{popularTitles:{edges:[{node:{id:'movie1',content:{title:'Example',originalReleaseYear:2021,posterUrl:'/poster/123/{profile}/example.jpg',genres:[{shortName:'sfc',translation:'Science Fiction'}]}}}],pageInfo:{hasNextPage:true}}}})
}
const response=await noKey.GET(new Request('http://localhost/api/catalog?format=Movie&provider=Netflix&genre=Sci-Fi&page=2'))
const listing=await response.json()
assert.equal(listing.items[0].platform[0],'Netflix')
assert.equal(listing.items[0].genre[0],'Sci-Fi')
assert(listing.more)
console.log('Keyless Canadian provider fallback passed with simulated data.')
process.env.NEXT_PUBLIC_TMDB_API_KEY='fixture'
global.fetch=async u=>{
 const url=new URL(u)
 if(url.pathname==='/3/movie/5'){
  assert(url.searchParams.get('append_to_response').includes('credits'))
  return Response.json({id:5,title:'Fixture',runtime:130,overview:'A true story',genres:[{id:99}],credits:{cast:[{name:'Lead'}],crew:[{job:'Director',name:'Director'}]},'watch/providers':{results:{US:{flatrate:[{provider_id:1899}]}}}})
 }
 assert.equal(url.searchParams.get('with_genres'),'99')
 assert.equal(url.searchParams.get('with_watch_providers'),'1899|15')
 return Response.json({results:[],total_pages:1})
}
assert.deepEqual((await query('format=Documentary&region=US&provider=Max%2FHBO&provider=Hulu')).items,[])
const film=(await query('region=US&format=Documentary&id=5&title=Fixture')).items[0]
assert.equal(film.length,'130 min')
assert.equal(film.creator,'Director')
assert.deepEqual(film.cast,['Lead'])
assert.deepEqual(film.platform,['Max/HBO'])
for(const [format,country] of [['Manhua','CN'],['Manhwa','KR'],['Manga','JP'],['Anime',undefined]]){
 global.fetch=async(_,init)=>{
  const {query,variables}=JSON.parse(init.body)
  assert.equal(variables.country,country)
  assert(query.includes('perPage:50'))
  return Response.json({data:{Page:{pageInfo:{hasNextPage:true},media:[{id:2,title:{romaji:'Example'},genres:['Action'],startDate:{year:2024},description:'A story',tags:[{name:'Survival',rank:90}],coverImage:{extraLarge:'hd'},bannerImage:'banner'}]}}})
 }
 const row=(await query('format='+format)).items[0]
 assert.equal(row.poster,'hd')
 assert.deepEqual(row.topic,['Survival'])
}
global.fetch=async url=>{
 const u=new URL(url)
 if(u.pathname==='/works/OL42W.json')return Response.json({description:{value:'Work synopsis'}})
 if(u.pathname==='/search.json')return Response.json({numFound:100,docs:[{key:'/works/OL42W',title:'Example',cover_i:22,subject:['Fantasy']}]})
 if(u.pathname==='/api/games/99')return Response.json({id:99,name:'Quest',background_image:'hd',genres:[],description_raw:'Quest synopsis'})
 assert.equal(u.searchParams.get('page'),'2')
 return Response.json({results:[{id:99,name:'Quest',background_image:'hd',genres:[]}],next:'next'})
}
const book=await query('format=Book&genre=Fantasy&page=2')
assert(book.more&&book.items[0].poster.includes('/22-L.jpg'))
assert.equal((await query('format=Book&work=/works/OL42W&title=Example')).items[0].story,'Work synopsis')
delete process.env.VITE_RAWG_API_KEY
assert((await query('format=Game')).message)
process.env.VITE_RAWG_API_KEY='sample'
assert((await query('format=Game&page=2')).more)
assert.equal((await query('format=Game&id=99&title=Quest')).items[0].story,'Quest synopsis')
console.log('Regional credits, AniList countries, Open Library and RAWG passed with fixtures.')
global.fetch=async(url,options)=>{
 const u=new URL(url)
 if(u.hostname==='graphql.anilist.co'){
  const {query}=JSON.parse(options.body)
  assert(query.includes('reviews(sort:RATING_DESC,perPage:3)'))
  return Response.json({data:{Page:{pageInfo:{hasNextPage:false},media:[{id:10,title:{english:'Test'},description:'<i>Clean</i> &amp; safe ~!spoiler!~',coverImage:{extraLarge:'HD'},genres:[],startDate:{year:2000},averageScore:92,reviews:{nodes:[{user:{name:'Fan'},body:'<b>Great</b>',score:88,createdAt:1609459200}]}}]}}})
 }
 if(u.hostname==='openlibrary.org'){
  if(u.pathname.endsWith('ratings.json'))return Response.json({summary:{average:4.3,count:67}})
  if(u.pathname==='/search.json')return Response.json({docs:[{key:'/works/OL1W',title:'Test'}]})
  return Response.json({description:'A <i>book</i>.',subjects:['Fantasy']})
 }
 assert(u.searchParams.get('append_to_response').includes('external_ids,reviews'))
 return Response.json({id:123,name:'Test',overview:'<i>Example</i>',vote_average:8.7,vote_count:900,external_ids:{imdb_id:'tt1234567'},reviews:{results:[{author:'Viewer',content:'<i>Fine</i>',author_details:{rating:9},created_at:'2024-10-01T00:00:00Z'}]},'watch/providers':{results:{}}})
}
const tv=(await query('format=TV+Show&title=Test&id=123')).items[0]
assert.equal(tv.sourceRating.count,900)
assert.equal(tv.imdbId,'tt1234567')
assert.equal(tv.community[0].text,'Fine')
const anime=(await query('format=Anime&title=Test&id=10')).items[0]
assert.equal(anime.story,'Clean & safe')
assert.equal(anime.community[0].author,'Fan')
assert.equal(anime.sourceRating.scale,100)
const work=(await query('format=Book&title=Test')).items[0]
assert.equal(work.sourceRating.count,67)
assert.equal(work.story,'A book.')
assert(work.genre.includes('Fantasy'))
const {catalogPage}=await import('../src/lib/api/client.ts')
let signals=[]
global.fetch=(_,opts)=>new Promise((_,reject)=>{
 signals.push(opts.signal)
 opts.signal.addEventListener('abort',()=>reject(opts.signal.reason))
})
const left=new AbortController(),right=new AbortController()
const pair=[left,right].map(c=>catalogPage(new URLSearchParams({title:'test'}),c.signal).catch(e=>e.name))
left.abort()
assert.equal(signals.length,1)
assert(!signals[0].aborted)
right.abort()
assert(signals[0].aborted)
assert.deepEqual(await Promise.all(pair),['AbortError','AbortError'])
console.log('Reviews, IDs, ratings, HTML cleanup and shared cancellation passed.')
for(const [lane,expected] of [['rated','SCORE_DESC'],['trending','TRENDING_DESC'],['popular','POPULARITY_DESC']]){
 global.fetch=async(_,opts)=>{
  const {query,variables}=JSON.parse(opts.body)
  assert(query.includes('sort:['+expected+']'))
  assert.equal(variables.country,'CN')
  return Response.json({data:{Page:{pageInfo:{hasNextPage:true},media:[]}}})
 }
 assert((await query('format=Manhua&lane='+lane)).more)
}
global.fetch=async url=>{
 const u=new URL(url)
 if(u.pathname.endsWith('week'))assert.equal(u.pathname,'/3/trending/movie/week')
 else assert.equal(u.searchParams.get('sort_by'),'vote_average.desc')
 return Response.json({results:[],total_pages:10})
}
assert((await query('format=Movie&lane=trending')).more)
assert((await query('format=TV+Show&lane=rated')).more)
console.log('Mixed TMDB and AniList feeds passed.')
process.env.TMDB_API_KEY='fixture'
global.fetch=async (url,options)=>{
 const u=new URL(url)
 if(u.hostname==='graphql.anilist.co'){
  assert(JSON.parse(options.body).query.includes('relations{edges'))
  return Response.json({data:{Page:{pageInfo:{hasNextPage:false},media:[{id:11,title:{english:'Series'},startDate:{year:2014},coverImage:{},genres:[],relations:{edges:[
   {relationType:'SEQUEL',node:{format:'TV',id:12}},{relationType:'ADAPTATION',node:{format:'MANGA',id:13}},{relationType:'SEQUEL',node:{format:'MOVIE',id:14}}
  ]}}]}}})
 }
 if(u.pathname==='/3/tv/20/season/2')return Response.json({name:'Season 2',episodes:[{air_date:'2022-01-01'}],overview:'An unexpected visitor.',poster_path:'/s2.jpg',vote_average:8.8})
 assert.equal(u.pathname,'/3/tv/20')
 return Response.json({id:20,name:'Series',status:'Ended','watch/providers':{results:{}},seasons:[0,1,2].map(n=>({season_number:n,episode_count:1,air_date:'202'+n+'-01-01'}))})
}
assert.deepEqual((await query('format=Anime&id=11')).items[0].relations,[12])
assert.deepEqual((await query('format=TV+Show&id=20')).items[0].parts.map(p=>p.number),[1,2])
const part=(await query('format=TV+Show&id=20&season=2')).items[0]
assert.equal(part.status,'Completed')
assert.equal(part.story,'An unexpected visitor.')
assert.equal(part.sourceRating.score,8.8)
assert(part.poster.endsWith('/w780/s2.jpg'))
console.log('TMDB season list, season details and AniList relation filtering passed.')
for(const format of ['Movie','TV Show','Documentary']){
 global.fetch=async url=>{
  const params=new URL(url).searchParams
  const field=format==='TV Show'?'first_air_date':'primary_release_date'
  const end=params.get(field+'.lte')
  assert.equal(end,new Date().toISOString().slice(0,10))
  assert.equal(Date.parse(end)-Date.parse(params.get(field+'.gte')),180*86400000)
  assert.equal(params.get('watch_region'),'CA')
  assert.equal(params.get('with_watch_providers'),'119')
  return Response.json({results:[],total_pages:2})
 }
 assert((await query('lane=recent&format='+encodeURIComponent(format)+'&provider=Prime+Video')).more)
}
console.log('Rolling release windows and Canadian provider filters passed.')
