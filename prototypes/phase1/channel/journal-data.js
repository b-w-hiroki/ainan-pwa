// Only completed casts enter the journal. Previewing gear never writes to storage.
const Journal=(()=>{
 const key='ainan.v8.journal'
 // null means a confirmed empty slot. undefined keeps this page read-only until a valid load.
 let expected
 const fresh=()=>({aji:0,tai:0,saba:0,throws:0,guided:0,good:0,best:null,recent:[]})
 const total=b=>b.aji+b.tai+b.saba
 const count=n=>Number.isSafeInteger(n)&&n>=0
 const distance=d=>Number.isFinite(d)&&d>=8&&d<=72
 const offset=v=>Number.isFinite(v)&&Math.abs(v)<=144
 const validKit=k=>k&&count(k.rod)&&k.rod<3&&Array.isArray(k.levels)&&k.levels.length===3&&
  k.levels.every(l=>count(l)&&l>=1&&l<=5)&&typeof k.cap==='boolean'&&typeof k.bag==='boolean'
 function validEntry(e,n){
  if(!e||e.n!==n||!distance(e.dist)||![null,'aji','tai','saba'].includes(e.fish)||typeof e.trial!=='boolean')return false
  if(e.spot!==0&&e.spot!==1)return false
  if(e.missed!==undefined&&(e.fish!==null||!['hit','fight','retrieve','crossed'].includes(e.missed)))return false
  if(e.goal===null)return e.heading===null&&e.miss===null&&e.dx===null&&e.dy===null
  return distance(e.goal)&&Number.isFinite(e.heading)&&Math.abs(e.heading)<=.205&&
   offset(e.miss)&&e.miss>=0&&offset(e.dx)&&offset(e.dy)
 }
 function add(b,e){
  if(!validEntry(e,b.throws+1))return
  b.throws++
  if(e.fish)b[e.fish]++
  if(e.goal!==null){
   b.guided++
   if(e.miss<=1)b.good++
   if(b.best===null||e.miss<b.best)b.best=e.miss
  }
  b.recent.unshift({...e})
  if(b.recent.length>5)b.recent.pop()
 }
 function validBook(b){
  if(!b||![b.aji,b.tai,b.saba,b.throws,b.guided,b.good].every(count)||
     total(b)>b.throws||b.guided>b.throws||b.good>b.guided||
     !Array.isArray(b.recent)||b.recent.length!==Math.min(5,b.throws))return false
  if(!b.guided ? b.best!==null : !offset(b.best)||b.best<0||(b.best<=1)!==(b.good>0))return false
  // Check that the totals could include these five results, even after old entries roll off.
  let a=b.aji,t=b.tai,s=b.saba,hits=b.good,other=b.guided-b.good,best=null
  for(const [i,e] of b.recent.entries()){
   if(!validEntry(e,b.throws-i))return false
   if(e.fish==='aji')a--
   if(e.fish==='tai')t--
   if(e.fish==='saba')s--
   if(e.goal!==null){
    if(e.miss<=1)hits--;else other--
    if(best===null||e.miss<best)best=e.miss
   }
  }
  const older=b.throws-b.recent.length
  return Math.min(a,t,s,hits,other)>=0&&a+t+s<=older&&hits+other<=older&&
   (best===null||b.best<=best)&&(best===b.best||(b.best<=1?hits:other)>0)
 }
 function load(){
  const empty=status=>({book:fresh(),kit:Growth.fresh(),status})
  expected=undefined
  let raw
  try{raw=localStorage.getItem(key)}catch{return empty('session')}
  if(raw===null){expected=null;return empty('new')}
  try{
   const {book,kit}=JSON.parse(raw)
   // v8–12 only had the pier. Upgrade a parsed copy, never rewrite on load.
   // Missing fields on a partially upgraded save are not safe to reconstruct.
   if(book&&book.saba===undefined&&Array.isArray(book.recent)&&
      book.recent.every(e=>e&&e.spot===undefined&&e.missed===undefined)){
    book.saba=0
    for(const e of book.recent)e.spot=0
   }
   if(!validBook(book)||!validKit(kit))return empty('invalid')
   expected=raw
   return {book,kit:{...kit,trial:false},status:'saved'}
  }catch{return empty('invalid')}
 }
 function save(book,kit){
  if(expected===undefined)return 'session'
  if(!validBook(book)||!validKit(kit))return 'invalid'
  // Trial mode is temporary. The trial flag on each past cast remains historical data.
  const {rod,levels,cap,bag}=kit
  try{
   const raw=JSON.stringify({book,kit:{rod,levels,cap,bag}})
   // Compare as late as possible. A different tab may have saved or deleted the slot.
   if(localStorage.getItem(key)!==expected){expected=undefined;return 'session'}
   localStorage.setItem(key,raw)
   expected=raw
   return 'saved'
  }catch{expected=undefined;return 'session'}
 }
 return {fresh,load,save,add,total}
})()
