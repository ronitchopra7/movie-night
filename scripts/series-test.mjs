import assert from 'node:assert/strict'
import {seriesIndex,summary,baseName,seasonLabel} from '../src/lib/series.ts'
import {matchesStatus} from '../src/lib/scoring.ts'
global.self={postMessage(){}}
const {findTitles}=await import('../src/lib/engine.ts')
const {catalog}=await import('../src/data/catalog.ts')
assert.equal(baseName('Aurora Second Season'),'Aurora')
assert.equal(baseName('Aurora Season III'),'Aurora')
assert.deepEqual(seasonLabel('Aurora Season 2 Part 3'),{label:'Season 2 · Part 3',season:2})
assert(matchesStatus({status:'Ongoing'},'Airing'))
assert(matchesStatus({status:'NOT YET RELEASED'},'Upcoming'))
assert(!matchesStatus({status:'Ongoing'},'Completed'))
const rows=['Aurora','Aurora Second Season','Aurora S2','Aurora Season III','Aurora'].map((title,id)=>({...catalog[31921],id,title,format:id===4?'Manga':'Anime',year:'—',external:undefined,imdb:undefined,imdbId:undefined,versions:undefined}))
const series=seriesIndex(rows)
assert.equal(series.canonical(3),0)
assert.equal(series.canonical(4),4)
assert.equal(rows[0].parts.length,3)
for(const [q,id,count] of [['Attack on Titan Season 3',29582,4],['my hero academia final season',32020,8],['haikyuu!! second season',31388,4],['Demon Slayer Cour 2',55904,4]]){
 const result=findTitles(q,30).rows.find(x=>x.format==='Anime'&&x.id===id)
 assert(result,q)
 assert(summary(result.parts,result.year).length.startsWith(count+' Seasons'),q)
 assert(result.versions.some(id=>catalog[id].format==='Manga'),q)
}
console.log('Season aliases, status filters, cross-format print links and episode deduplication passed.')
