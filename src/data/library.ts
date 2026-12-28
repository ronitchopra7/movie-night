import preview from './preview.json'
import type {Title} from './catalog'
export type {Title}
export const picks=preview.picks as Title[]
export const formats=preview.formats
export const catalog:Title[]=new Array(preview.size)
export function receive(rows:Title[]){
 if(!Array.isArray(rows))return
 for(const x of rows)if(x&&Number.isInteger(x.id)&&x.id>=0&&x.id<preview.size&&typeof x.title==='string'&&Array.isArray(x.genre)&&Array.isArray(x.mood)&&Array.isArray(x.topic)&&Array.isArray(x.platform))catalog[x.id]=x
}
receive(picks)
export const first=preview.first
export const size=preview.size
export const revision=preview.revision

const editions=(preview.editions??[]) as Title[]
receive(editions)
export function versionsOf(x:Title){
 const match=x.versions?x:editions.find(t=>t.format===x.format&&(
  (x.external&&t.external===x.external)||(x.imdbId&&x.imdbId===t.imdbId)||
  (x.title.toLowerCase()===t.title.toLowerCase()&&(x.year===t.year||x.format==='Book'))
 ))
 return match?.versions?.map(id=>catalog[id]).filter(Boolean)??[]
}

export {validStoredTitle} from '../lib/validation'
