export const channels:Record<string,number>={Netflix:8,'Prime Video':119,Crave:230,'Disney+':337,'Apple TV+':350,Crunchyroll:283,'CBC Gem':314,CTV:326,Shudder:99,'Paramount+':531,'Tubi TV':73,Hoopla:212,Plex:538,'Rakuten Viki':464}
export const retired=['Hulu','Max/HBO']
export const canadian=(s:string)=>Object.hasOwn(channels,s)
export const providerName=(s:string)=>canadian(s)?s+' Canada':s
export const usa:Record<string,number>={Netflix:8,'Prime Video':9,'Max/HBO':1899,Hulu:15,'Disney+':337,'Apple TV+':350,Crunchyroll:283,Shudder:99,'Paramount+':531,'Tubi TV':73,Plex:538}

import type {Title} from '../data/catalog'
export function regionalPlatforms(x:Title,region:string){
 if(x.remote)return (x.region||'CA')!==region&&['Movie','TV Show','Documentary'].includes(x.format)?[]:x.platform
 if(region==='CA')return x.platform
 return x.usPlatform??x.platform.filter(v=>!canadian(v))
}
