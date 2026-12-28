import type {Title} from '../data/catalog.ts'
export const groups = ['format', 'genre', 'topic', 'mood', 'duration', 'platform', 'exclude','commitment','edition'] as const;
export type Group = typeof groups[number];
export const defaults = {
  format: [] as string[],
  genre: [] as string[],
  topic: [] as string[],
  mood: [] as string[],
  duration: [] as string[],
  platform: [] as string[],
  exclude: [] as string[],
  commitment: [] as string[], edition: [] as string[],
  seeds: [] as number[],
  status:'', free:false, since:0, score:0, intensity:'', pace:'',
  weights: [65, 60, 50, 75]
};
export type Filters = typeof defaults;
export function values(x: Title, k: Group) {
  if (k === 'exclude'){
    const tags=[...x.genre,...x.topic,...x.mood]
    if(tags.includes('Gore')||/^(Berserk|Chainsaw Man|The Boys|Saw|Terrifier|Tokyo Ghoul|Invincible|Hellsing Ultimate)$/i.test(x.title))tags.push('Heavy gore')
    if(/^(Severance|Dark|Lost|Stranger Things|The OA|1899|The Walking Dead|Attack on Titan)$/i.test(x.title))tags.push('Cliffhangers')
    if(x.format==='Anime'&&/^(One Piece|Bleach|Naruto|Naruto: Shippuden)$/i.test(x.title))tags.push('Filler arcs')
    if(tags.includes('Love Triangle'))tags.push('Love triangles')
    return tags
  }
  return k === 'format' || k === 'duration' ? [x[k]] : x[k]??[];
}

export const vibes=['Cozy','Dark & Gritty','Mind-Bending','Emotional','High-Adrenaline','Dreamy','Funny']
export const avoid=['Cliffhangers','Heavy gore','Love triangles','Filler arcs']
export const blankTaste={format:[] as string[],genre:[] as string[],vibe:[] as string[],speed:50,weight:50}
export type Taste=typeof blankTaste
export function hasTaste(t?:Taste){
 return !!t&&!!(t.format.length||t.genre.length||t.vibe.length||t.speed!==50||t.weight!==50)
}
export function fitsVibe(x:Title,v:string){
 switch(v){
 case 'Dark & Gritty':return x.genre.some(g=>['Horror','Crime','Noir','Psychological'].includes(g))
 case 'Funny':return x.genre.includes('Comedy')
 case 'Mind-Bending':return x.mood.includes('Cerebral')||x.topic.includes('Time Loops')
 case 'High-Adrenaline':return x.mood.includes('Adrenaline')||x.genre.includes('Action')
 case 'Emotional':return x.mood.some(m=>m==='Cathartic'||m==='Melancholic')||x.genre.includes('Drama')
 default:return x.mood.includes(v)
 }
}
