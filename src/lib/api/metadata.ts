export type Review={author:string;text:string;date?:string;rating?:number|null;scale:number;source:string}
export type Rating={source:string;score:number;scale:number;count?:number}
const entities:Record<string,string>={amp:'&',quot:'"',apos:"'",nbsp:' ',lt:'<',gt:'>',hellip:'…',mdash:'—',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”'}
export function plain(raw?:string|null){
 if(typeof raw!=='string')return ''
 return raw.replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(v,k:string)=>{
  if(!k.startsWith('#'))return Object.hasOwn(entities,k)?entities[k]:v
  const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1))
  return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):''
 }).replace(/~![\s\S]*?(?:!~|$)|>![\s\S]*?(?:!<|$)/g,'').replace(/<[^>]*>/g,' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\s+/g,' ').replace(/ +([.,!?])/g,'$1').trim()
}
export function rating(source:string,score:number|undefined,scale:number,count?:number):Rating|undefined{
 if(!score||!Number.isFinite(score)||score>scale||score<0)return
 return {source,score,scale,count:count!==undefined&&Number.isSafeInteger(count)&&count>=0?count:undefined}
}
