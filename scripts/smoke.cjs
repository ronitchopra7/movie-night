// Exercise the production handler without binding a port or contacting a provider.
process.env.NODE_ENV='production'
const next=require('next')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {IncomingMessage,ServerResponse}=require('node:http')
const {Socket}=require('node:net')
async function run(){
 const app=next({dev:false,dir:process.cwd(),hostname:'localhost',port:3000})
 try{
  await app.prepare()
  const handle=app.getRequestHandler()
  for(const url of ['/','/api/cover?format=Movie','/api/catalog?format=Movie&title=Fixture']){
   const socket=new Socket()
   const req=Object.assign(new IncomingMessage(socket),{method:'GET',url,headers:{host:'localhost',accept:'*/*'}})
   req.push(null)
   const res=new ServerResponse(req)
   const chunks=[]
   res.write=chunk=>{if(chunk)chunks.push(Buffer.from(chunk));return true}
   res.end=chunk=>{if(chunk)res.write(chunk);res.finished=true;res.emit('finish');return res}
   try{await handle(req,res)}finally{socket.destroy()}
   const body=Buffer.concat(chunks).toString()
   assert.equal(res.statusCode,200)
   if(url==='/'){
    assert(body.includes('<title>Nocturnal</title>'))
    assert(body.includes('href="/favicon.svg"'))
    assert(!body.includes('Welcome to Nocturnal'))
    assert(body.includes('aria-label="Media formats"'))
    assert(body.includes('aria-labelledby="drawer-title"'))
    for(const match of body.matchAll(/(?:href|src)="\/_next\/(static\/[^"?]+)[^"]*"/g))assert(fs.existsSync('.next/'+match[1]))
   }else assert(JSON.parse(body))
  }
  for(const file of ['favicon.svg','apple.png','discovery.js','manifest.webmanifest'])assert(fs.statSync('public/'+file).size)
  assert.equal(JSON.parse(fs.readFileSync('public/manifest.webmanifest','utf8')).name,'Nocturnal')
  assert.doesNotMatch(fs.readFileSync('README.md','utf8'),/npm run|localhost|deployment instructions/i)
  console.log('Production home, asset references, manifest, API routes and README passed.')
 }finally{await app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
