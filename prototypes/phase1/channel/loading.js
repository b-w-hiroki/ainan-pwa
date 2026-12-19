// The first frame only waits for the active shore and the resting pose.
// Keep both starting shores and cast poses available even during HTML parsing.
const pictures=new Map(),art={}
let shoreFallback,artRevision=0
function loadArt(key){
 if(pictures.has(key))return pictures.get(key)
 const image=new Image()
 const job=new Promise(resolve=>{
  const finish=ok=>{
   image.onload=image.onerror=null
   if(ok){
    art[key]=image
    if(['bay','sunset','beacon','beaconDusk','aerial'].includes(key))artRevision++
   }else console.warn('画像を読み込めませんでした',key)
   resolve(ok)
  }
  image.onload=()=>{
   // Resolve large optional sheets after asynchronous decode, away from the
   // first tug. A browser rejecting decode() can still use an intact image.
   if(image.decode&&key!=='Idle'&&key!=='bay'&&key!=='sunset'){
    image.decode().then(()=>finish(true),()=>finish(image.naturalWidth>0))
   }else finish(true)
  }
  image.onerror=()=>finish(false)
  const assign=()=>{
   const src=assetData[key]||$('pack-'+key)?.content?.textContent
   if(!src)return finish(false)
   image.src=src
  }
  if(!assetData[key]&&document.readyState==='loading')
   document.addEventListener('DOMContentLoaded',assign,{once:true})
  else assign()
 })
 pictures.set(key,job)
 return job
}
function requestArt(...keys){for(const k of keys)if(!pictures.has(k))loadArt(k)}
function shoreName(id,spot){
 return spot?(id>=2?'beaconDusk':'beacon'):(id>=2?'sunset':'bay')
}
function portraitName(fish){
 if(g.kit.cap&&Growth.stats(Math.max(0,g.score-(g.win?1:0)),g.kit,60).level>=5)return 'masters'
 return fish.id==='saba'?'sabaPortrait':'portrait'
}
function prepareSceneArt(){
 const id=Harbor.view(g)
 if(scout.open){
  requestArt('aerial',shoreName(id,scout.spot))
  return
 }
 requestArt(shoreName(id,g.spot))
 if(g.held||g.phase==='flight')requestArt('CastMid','Windup','Release')
 if(g.phase==='retrieve'){
  requestArt('SadSlump')
  // A single nearby school is enough to prefetch its fight sprite. Do not
  // wait for it, advance the game or read a random draw to predict a bite.
  if(g.age>=200&&(!pictures.has('catchSheet')||!pictures.has('saba'))){
   for(const f of g.fishies){
    if(Math.hypot(g.x-f.x,g.y-f.y)<NOTICE_M*UNIT)
     requestArt(f.fishDef.id==='saba'?'saba':'catchSheet')
   }
  }
 }
 if(!g.target)return
 const fish=g.target.fishDef
 if(g.phase==='bite'||g.phase==='hit'||g.phase==='fight'){
  requestArt('FightMid',fish.id==='saba'?'saba':'catchSheet','Release')
 }
 if(!g.practice&&g.phase==='fight')requestArt(portraitName(fish),'SadSlump')
 if(g.phase==='result'&&!g.practice){
  if(g.win)requestArt(portraitName(fish),shoreName(Harbor.stage(g.score,g.kit),g.spot))
  else requestArt('SadSlump')
 }
}
async function startGame(){
 const coast=shoreName(Harbor.view(g),g.spot)
 const [land,actor]=await Promise.all([loadArt(coast),loadArt('Idle')])
 if(!actor||!land){
  $('note').textContent='港の画像を開けません。ファイルを確認して再読み込みしてください。'
  act.disabled=true
  return
 }
 shoreFallback=art[coast]
 ready=true
 fit()
 render()
 last=performance.now()
 requestAnimationFrame(frame)
 // Warm only the three poses needed by the first press, after first paint.
 requestAnimationFrame(()=>requestAnimationFrame(()=>requestArt('CastMid','Windup','Release')))
}
