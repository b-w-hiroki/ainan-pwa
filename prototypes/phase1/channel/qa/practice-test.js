// Append to a disposable single-file build with an isolated in-memory journal.
// Run at the same portrait, landscape and desktop sizes as strike-test.js.
window.paused=true
;(()=>{
 const check=(v,msg)=>{if(!v)throw Error(g.phase+' '+g.age+'ms: '+msg)}
 const visible=id=>$(id).getClientRects().length>0&&getComputedStyle($(id)).visibility!=='hidden'
 const pass=ms=>{while(ms>0){const dt=Math.min(10,ms);g.step(dt);ms-=dt}}
 const advance=ms=>{pass(ms);render()}
 function center(el){
  const b=el.getBoundingClientRect(),clientX=b.left+b.width/2,clientY=b.top+b.height/2
  check(b.width>0&&b.height>0&&el.contains(document.elementFromPoint(clientX,clientY)),'blocked '+(el.id||el.tagName))
  return {button:0,pointerId:4,clientX,clientY,preventDefault(){}}
 }
 function tap(el){
  if(typeof el==='string')el=$(el)
  el.scrollIntoView({block:'nearest'})
  center(el)
  check(!el.disabled,'disabled '+el.id)
  el.click()
 }
 function reachHit(){
  for(let n=0;n<1200&&g.phase!=='hit';n++)g.step(10)
  render()
  check(g.phase==='hit','no take')
 }
 function seed(){
  check(!(localStorage instanceof Storage)&&g.saveStatus==='new','requires a clean in-memory journal')
  Math.random=()=>.34
  $('sounding').checked=false
  $('sounding').onchange()
  const target=atFish(g.fishies[4])
  g.plan={...target,rate:Growth.stats(g.score,g.kit,target.d).rate}
  g.charge();pass(500);g.launch();pass(g.duration+350)
  g.slow();pass(500);g.stop('up')
  reachHit()
  g.hook()
  for(let i=0;i<100&&g.phase==='fight';i++){if(!g.b.isRaging)g.reel();pass(250)}
  check(g.win&&g.saveStatus==='saved'&&g.score===1&&g.throws===1,'could not seed a landed fish')
  g.reset();render()
  check(g.plan&&g.book.recent.length===1,'no aim or journal entry to restore')
 }
 function run(){
  seed()
  const port=g,key='ainan.v8.journal',raw=localStorage.getItem(key)
  const state=()=>JSON.stringify([port.book,port.score,port.throws,port.kit,port.plan,port.lastMark,port.saveStatus])
  const before=state(),set=localStorage.setItem,save=Journal.save
  let writes=0,attempts=0
  localStorage.setItem=(...args)=>{writes++;return set.apply(localStorage,args)}
  Journal.save=(...args)=>{attempts++;return save(...args)}
  function unchanged(){
   check(before===state(),'port progress or aim changed')
   check(raw&&raw===localStorage.getItem(key)&&!writes&&!attempts,'practice wrote to the journal')
  }
  function waiting(fish){
   render()
   check(g!==port&&g.phase==='bite'&&g.age<0,'missing practice lead-in')
   const id=g.target.fishDef.id
   check(fish?id===fish:['aji','saba','tai'].includes(id),'wrong fish '+id)
   check(!$('quickMenu').open&&!visible('drillResult')&&visible('drillExit'),'practice controls')
   unchanged()
  }
  function enter(id,details,fish){
   tap('menuToggle')
   check($('quickMenu').open,'menu did not open')
   if(detailed()!==details)tap('detailToggle')
   check(detailed()===details,'detail toggle')
   const choices=$('drillChoices')
   if(!choices.open)tap(choices.querySelector('summary'))
   check(choices.open,'practice choices did not open')
   tap(id)
   waiting(fish)
  }
  function result(){
   check(visible('drillResult')&&visible('drillRetry')&&visible('drillExit'),'no practice report')
   center($('drillRetry'));center($('drillExit'))
   unchanged()
   return $('drillResult').innerText
  }
  function leave(details){
   tap('drillExit');render()
   check(g===port&&g.phase==='cast'&&detailed()===details,'lost port or detail setting')
   check(!$('quickMenu').open&&!visible('drillResult')&&!visible('drillExit')&&visible('menuToggle'),'port controls')
   check(!$('sounding').checked&&!audio,'sound re-enabled')
   unchanged()
  }
  try{
   for(const [id,fish,details] of [['drillAji','aji',false],['drillTai','tai',true],['drillSaba','saba',false]]){
    enter(id,details,fish)
    advance((fish==='aji'?184:fish==='saba'?267:554)-g.age)
    canvas.onpointerdown(center(canvas))
    check(g.early&&g.phase==='bite'&&!visible('drillResult'),'first dip hooked early')
    reachHit()
    canvas.onpointerdown(center(canvas))
    check(g.phase==='fight','take missed')
    advance(300)
    check(!visible('drillResult'),'report covered hook animation')
    advance(450)
    const success=result()
    check(success.includes('成功')&&success.includes('待とう'),'no feedback on early tap')
    tap('drillRetry')
    waiting(fish)
    reachHit()
    advance(2000)
    check(result().includes('遅め')&&!g.early,'timeout or stale feedback')
    leave(details)
   }
   Math.random=()=>0
   enter('drillMix',false)
   check(g.age===-550&&g.target.fishDef.id==='aji','short mixed lead-in')
   advance(550+184)
   act.onpointerdown(center(act))
   advance(3000)
   check(result().includes('少し早め'),'early tap reported as late')
   Math.random=()=>.9999
   tap('drillRetry')
   waiting('tai')
   check(g.age===-1550,'long mixed lead-in')
   leave(false)
   enter('drillTai',true,'tai')
   reachHit()
   act.onpointerdown(center(act))
   advance(600)
   check(result().includes('成功'),'dial hook')
   tap('drillBack')
   check(g===port&&detailed()&&visible('menuToggle'),'return button')
   unchanged()
   console.error('PRACTICE-OK',innerWidth,innerHeight,'aji, tai, saba, early tap, hook, retry, timeout, mixed exit, port and journal intact')
  }finally{
   localStorage.setItem=set
   Journal.save=save
  }
 }
 let tries=0
 function start(){
  if(!ready&&tries++<50)return setTimeout(start,45)
  try{check(ready,'assets');run()}
  catch(e){console.error('PRACTICE-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(start,120)
})()
