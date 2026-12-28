import type {Title} from '../../data/catalog'
import {validStoredTitle} from '../validation.ts'
import {deadline,fetchJson} from './coordinator.ts'
export type Page={items?:Title[];more?:boolean;message?:string}

function validPage(data:unknown):data is Page{
 const page=data as Page
 return !!page&&(!page.message||typeof page.message==='string')&&
   (page.more===undefined||typeof page.more==='boolean')&&
   (typeof page.message==='string'&&!page.items||Array.isArray(page.items)&&page.items.every(validStoredTitle))
}
export function catalogPage(p:URLSearchParams,signal?:AbortSignal){
 return fetchJson<Page>('/api/catalog?'+p,{signal:deadline(signal,18000),validate:validPage})
}
