// One coordinator per runtime. Only same-origin public catalog responses can
// reach sessionStorage. Credentials and raw provider responses stay server-side.
type Json = Awaited<ReturnType<Response['json']>>
type Options = {
  signal?: AbortSignal
  method?: 'GET' | 'POST'
  headers?: Record<string,string>
  body?: string
  ttl?: number
  validate?: (data:unknown)=>boolean
}
type Entry = {expires:number; value:unknown}
type Flight = {controller:AbortController; users:number; task:Promise<unknown>}
const sessionKey='nocturnal.requests.v1'
const maxSession=640000
const transient=new Set([429,500,502,503,504])

function validCoverList(value:unknown){
  const urls=(value as {urls?:unknown})?.urls
  return Array.isArray(urls)&&urls.length<=5&&urls.every(s=>typeof s==='string'&&s.length<=2048&&s.startsWith('https://'))
}

function delay(ms:number,signal:AbortSignal){
  return new Promise<void>((resolve,reject)=>{
    signal.throwIfAborted()
    const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms)
    function stop(){clearTimeout(timer);reject(signal.reason)}
    signal.addEventListener('abort',stop,{once:true})
  })
}

export class FetchCoordinator {
  private limit:number
  private capacity:number
  private active=0
  private queue=new Set<()=>void>()
  private memory=new Map<string,Entry>()
  private session=new Map<string,string>()
  private flights=new Map<string,Flight>()
  private restored=false
  private timer?:ReturnType<typeof setTimeout>
  constructor(limit=6,capacity=80){
    this.limit=Math.max(1,limit)
    this.capacity=Math.max(1,capacity)
  }

  private restore(){
    if(this.restored||typeof window==='undefined')return
    this.restored=true
    try{
      const saved=sessionStorage.getItem(sessionKey)
      if(!saved||saved.length>maxSession)return
      const rows=JSON.parse(saved)
      if(!Array.isArray(rows))return
      for(const pair of rows.slice(-24)){
        if(Array.isArray(pair)&&typeof pair[0]==='string'&&typeof pair[1]==='string')
          this.session.set(pair[0],pair[1])
      }
    }catch{/* Storage can be disabled or damaged. */}
  }

  private persist(key:string,entry:Entry){
    const text=JSON.stringify(entry)
    if(text.length>140000)return
    this.session.delete(key)
    this.session.set(key,text)
    while(this.session.size>24)this.session.delete(this.session.keys().next().value!)
    if(this.timer)return
    this.timer=setTimeout(()=>this.flush(),180)
  }

  flush(){
    clearTimeout(this.timer)
    this.timer=undefined
    if(typeof window==='undefined')return
    // Drop our oldest entries on quota pressure. Never clear profile data.
    while(this.session.size){
      const text=JSON.stringify([...this.session])
      if(text.length<=maxSession){
        try{sessionStorage.setItem(sessionKey,text);return}catch{/* Shrink and retry. */}
      }
      const remove=Math.max(1,Math.floor(this.session.size/3))
      for(let i=0;i<remove;i++)this.session.delete(this.session.keys().next().value!)
    }
    try{sessionStorage.removeItem(sessionKey)}catch{/* Memory only. */}
  }

  private touch(key:string,entry:Entry){
    this.memory.delete(key)
    this.memory.set(key,entry)
    if(this.memory.size>this.capacity)this.memory.delete(this.memory.keys().next().value!)
  }

  private async attempt(url:string|URL,options:Options,signal:AbortSignal){
    if(this.active>=this.limit){
      await new Promise<void>((resolve,reject)=>{
        const begin=()=>{signal.removeEventListener('abort',stop);resolve()}
        const stop=()=>{this.queue.delete(begin);reject(signal.reason)}
        this.queue.add(begin)
        signal.addEventListener('abort',stop,{once:true})
      })
    }else this.active++
    try{
      signal.throwIfAborted()
      const {method,headers,body}=options
      const response=await fetch(url,{method,headers,body,signal,cache:'no-store'})
      if(response.ok)return {value:await response.json()}
      await response.body?.cancel().catch(()=>undefined)
      if(!transient.has(response.status))throw Error('Provider status '+response.status)
      const retry=response.headers.get('Retry-After')
      const wait=retry?(Number.isFinite(+retry)?+retry*1000:Date.parse(retry)-Date.now()):0
      if(wait>5000)throw Error('Provider rate limit')
      return {wait:Math.max(0,wait||0)}
    }finally{
      const next=this.queue.values().next().value
      if(next){this.queue.delete(next);next()}
      else this.active--
    }
  }

  private async run(url:string|URL,options:Options,signal:AbortSignal){
    for(let i=0;i<=2;i++){
      const result=await this.attempt(url,options,signal)
      signal.throwIfAborted()
      if(result.wait===undefined)return result.value
      if(i<2)await delay(Math.max(result.wait,200*2**i)+Math.random()*160,signal)
    }
    throw Error('Provider temporarily unavailable')
  }

  async json<T=Json>(url:string|URL,options:Options={}):Promise<T>{
    const {signal,method='GET',headers,body,ttl=1800000}=options
    const validate=options.validate??(String(url).startsWith('/api/cover?')?validCoverList:undefined)
    signal?.throwIfAborted()
    const key=JSON.stringify([method,String(url),headers,body])
    const local=typeof window!=='undefined'&&method==='GET'&&!headers&&!body&&/^\/api\/(catalog|cover)\?/.test(String(url))
    let cached=this.memory.get(key)
    if(local){
      this.restore()
      const text=this.session.get(key)
      if(text){
        this.session.delete(key)
        try{
          cached??=JSON.parse(text)
          if(cached&&cached.expires>Date.now())this.session.set(key,text)
        }catch{/* Ignore invalid session data. */}
      }
    }
    if(cached&&Number.isFinite(cached.expires)&&cached.expires>Date.now()&&cached.expires<=Date.now()+ttl&&(!validate||validate(cached.value))){
      this.touch(key,cached)
      return cached.value as T
    }
    let flight=this.flights.get(key)
    if(!flight){
      const controller=new AbortController()
      const task=this.run(url,options,controller.signal).then(value=>{
        controller.signal.throwIfAborted()
        if(validate&&!validate(value))throw Error('Invalid provider data')
        if(ttl>0&&value&&!value.message&&!value.errors&&value.urls?.length!==0){
          const entry={expires:Date.now()+ttl,value}
          this.touch(key,entry)
          if(local)this.persist(key,entry)
        }
        return value
      }).finally(()=>{
        if(this.flights.get(key)?.controller===controller)this.flights.delete(key)
      })
      flight={task,controller,users:0}
      this.flights.set(key,flight)
    }
    const job=flight
    job.users++
    return new Promise<T>((resolve,reject)=>{
      let done=false
      function release(){
        if(done)return
        done=true
        signal?.removeEventListener('abort',stop)
        job.users--
      }
      const stop=()=>{
        release()
        if(!job.users&&this.flights.get(key)===job){
          this.flights.delete(key)
          job.controller.abort()
        }
        reject(signal?.reason)
      }
      signal?.addEventListener('abort',stop,{once:true})
      job.task.then(value=>{release();resolve(value as T)},error=>{release();reject(error)})
    })
  }
}
const shared=new FetchCoordinator()
export function fetchJson<T=Json>(url:string|URL,options:Options={}){
  return shared.json<T>(url,options)
}
export function deadline(signal:AbortSignal|undefined,ms:number){
  const timeout=AbortSignal.timeout(ms)
  return signal?AbortSignal.any([signal,timeout]):timeout
}
