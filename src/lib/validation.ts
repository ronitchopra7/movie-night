import type {Title} from '../data/catalog'
// Validate persisted data before exposing it to rendering, search or the worker.
export function validStoredTitle(t:Title){
 const strings=(v:unknown)=>Array.isArray(v)&&v.every(s=>typeof s==='string')
 if(!t||!Number.isSafeInteger(t.id)||t.id<0||typeof t.format!=='string')return false
 if(![t.title,t.year,t.length].every(s=>typeof s==='string')||
    ![t.genre,t.mood,t.topic,t.platform].every(strings))return false
 if([t.usPlatform,t.reviews,t.cast,t.edition,t.commitment,t.systems].some(v=>v!=null&&!strings(v)))return false
 if([t.remote,t.creator,t.story,t.status,t.pacing,t.style,t.imdb,t.imdbId,t.work,t.isbn,t.alias,t.editionLabel].some(v=>v!=null&&typeof v!=='string'))return false
 if([t.versions,t.relations,t.scores].some(v=>v!=null&&(!Array.isArray(v)||!v.every(Number.isFinite))))return false
 if([t.rating,t.external,t.feature].some(v=>v!=null&&!Number.isFinite(v)))return false
 if(t.sourceRating&&(!Number.isFinite(t.sourceRating.score)||!Number.isFinite(t.sourceRating.scale)||typeof t.sourceRating.source!=='string'||(t.sourceRating.count!=null&&!Number.isFinite(t.sourceRating.count))))return false
 if(t.community&&(!Array.isArray(t.community)||!t.community.every(r=>r&&[r.author,r.source,r.text].every(v=>typeof v==='string')&&(r.date==null||typeof r.date==='string')&&typeof r.scale==='number'&&(r.rating==null||Number.isFinite(r.rating)))))return false
 if(t.parts&&(!Array.isArray(t.parts)||!t.parts.every(p=>p&&typeof p.label==='string'&&typeof p.year==='string'&&[p.score,p.episodes,p.ani,p.number].every(v=>v==null||Number.isFinite(v))&&[p.poster,p.story,p.status].every(v=>v==null||typeof v==='string'))))return false
 return [t.poster,t.altCover,t.backdrop].every(url=>url==null||typeof url==='string'&&/^(https:\/\/|\/[^/\\])/.test(url))
}
