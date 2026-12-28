const completed='nocturnal.onboarding.v1.completed'
const profile='nocturnal.profile.v1'
export function hasCompleted(){
 try{if(localStorage.getItem(completed)==='true'||localStorage.getItem('nocturnal_onboarding_done')==='1')return true}catch{/* Storage may be disabled. */}
 try{if(sessionStorage.getItem(completed)==='true')return true}catch{/* Storage may be disabled. */}
 try{return document.cookie.split(';').some(v=>v.trim()===completed+'=true')}catch{return false}
}
export function complete(){
 let ok=false
 try{localStorage.setItem(completed,'true');ok=true}catch{/* Storage may be disabled. */}
 try{sessionStorage.setItem(completed,'true');ok=true}catch{/* Storage may be disabled. */}
 try{document.cookie=completed+'=true; Path=/; Max-Age=31536000; SameSite=Lax';ok=ok||hasCompleted()}catch{/* Storage may be disabled. */}
 return ok
}
export function readProfile(){
 // A quota-limited write may have saved a newer profile in this tab only.
 try{if(sessionStorage.getItem(profile+'.pending')==='1'){
  const value=sessionStorage.getItem(profile)
  if(value)return value
 }}catch{/* The persistent copy may still be readable. */}
 try{
  const value=localStorage.getItem(profile)
  if(value)return value
 }catch{/* Storage may be disabled. */}
 try{const backup=sessionStorage.getItem(profile);if(backup)return backup}catch{/* Storage may be disabled. */}
 try{return localStorage.getItem('nocturne')}catch{return null}
}
export function writeProfile(value:string){
 try{localStorage.setItem(profile,value)}catch{
  try{localStorage.removeItem('nocturnal.home.v1');localStorage.setItem(profile,value)}catch{
   try{
    sessionStorage.setItem(profile,value)
    sessionStorage.setItem(profile+'.pending','1')
    return true
   }catch{return false}
  }
 }
 try{
  sessionStorage.removeItem(profile+'.pending')
  sessionStorage.removeItem(profile)
 }catch{/* No session storage. */}
 return true
}
