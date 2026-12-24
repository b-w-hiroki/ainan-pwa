// Append to an isolated single-file build. Exercise the real battle clock
// and pointer handlers, not hardware touch capture or audio latency.
window.paused=true
;(()=>{
 const check=(ok,message)=>{if(!ok)throw Error(g.phase+' '+g.age+'ms: '+message)}
 const visible=id=>$(id).getClientRects().length>0&&getComputedStyle($(id)).visibility!=='hidden'
 const pass=ms=>{while(ms>0){const dt=Math.min(10,ms);g.step(dt);ms-=dt}}
 function center(el){
  const b=el.getBoundingClientRect(),clientX=b.left+b.width/2,clientY=b.top+b.height/2
  check(b.width>0&&b.height>0&&el.contains(document.elementFromPoint(clientX,clientY)),'blocked '+(el.id||el.tagName))
  return {button:0,pointerId:41,clientX,clientY,preventDefault(){}}
 }
 function tap(el){
  if(typeof el==='string')el=$(el)
  el.scrollIntoView({block:'nearest'})
  center(el)
  check(!el.disabled,'disabled '+el.id)
  el.click()
 }
 function reel(swipe=false,hold=false){
  const e=center(act)
  act.onpointerdown(e)
  if(swipe)act.onpointermove({...e,clientY:e.clientY+40})
  if(!hold)act.onpointerup(e)
 }
 function active(fish){
  check(g!==voyage&&g.fightPractice&&g.phase==='fight'&&!g.done,'missing practice fight')
  check(g.target.fishDef.id===fish&&g.b.reel===48&&g.age===0,'wrong fish or reel level')
  check(visible('drillExit')&&!visible('menuToggle')&&!visible('drillResult')&&visible('meter')&&visible('escape'),'live fight HUD')
  center(act);center($('drillExit'))
 }
 function report(ok){
  render()
  check(g.done&&g.win===ok&&visible('drillResult')&&!visible('act')&&!visible('meter'),'incomplete report')
  check($('drillTitle').textContent.includes(ok?'成功':'逃げ'),'incorrect outcome')
  center($('drillRetry'));center($('drillBack'))
  const stopped=JSON.stringify(g)
  pass(2250)
  check(!g.reel()&&JSON.stringify(g)===stopped&&ptr===null,'input after drill outcome')
 }
 function win(){
  for(let i=0;i<100&&!g.done;i++){
   if(!g.b.isRaging&&!Fight13.warning(g))reel()
   pass(250)
  }
  check(g.bonus&&!g.overpull,'missing opening after a clean run')
  report(true)
 }
 function seed(){
  check(!(localStorage instanceof Storage)&&g.saveStatus==='new','requires isolated memory')
  $('sounding').checked=false
  $('sounding').onchange()
  $('detailToggle').checked=true
  Math.random=()=>.34
  const target=atFish(g.fishies[4])
  g.plan={...target,rate:Growth.stats(g.score,g.kit,target.d).rate}
  g.charge();pass(500);g.launch();pass(g.duration+350)
  g.slow();pass(500);g.stop('up')
  for(let i=0;i<1300&&g.phase!=='hit';i++)pass(10)
  check(g.phase==='hit'&&g.target.fishDef.id==='tai','seeded bite')
  g.hook()
  for(let i=0;i<40&&g.phase==='fight';i++){g.reel();pass(230)}
  check(!g.win&&g.fromPhase==='fight'&&g.saveStatus==='saved'&&g.book.recent.length===1,'seeded result')
  pass(1500);render()
 }
 function run(){
  seed()
  const key='ainan.v8.journal',raw=localStorage.getItem(key)
  const set=localStorage.setItem,load=Journal.load,save=Journal.save,play=sfx
  const capture=act.setPointerCapture
  let writes=0,loads=0,awards=0
  act.setPointerCapture=()=>{}
  localStorage.setItem=(...args)=>{writes++;return set.apply(localStorage,args)}
  Journal.save=(...args)=>{writes++;return save(...args)}
  Journal.load=(...args)=>{loads++;return load(...args)}
  sfx=name=>{if(name==='win'||name==='lose')awards++}
  let saved=JSON.stringify(voyage)
  function unchanged(){
   check(g===voyage&&JSON.stringify(g)===saved,'voyage changed')
   check(detailed()&&visible('menuToggle')&&!visible('drillExit')&&!visible('drillResult'),'display not restored')
   check(ptr===null&&!$('sounding').checked&&!audio&&!awards,'stale input or replayed result audio')
   check(!writes&&!loads&&raw===localStorage.getItem(key),'practice journal access')
  }
  try{
   check(!startPractice('unknown','fight')&&!startPractice('aji','other'),'invalid launch')
   tap('retryLesson')
   active('tai')
   interruptGame()
   check($('intermission').open,'missing game pause')
   window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
   check(g.fightPractice&&!g.done,'closed practice while paused')
   tap('continueGame');active('tai')
   check(!startPractice('aji','fight'),'replaced a running drill')
   reel(true)
   check(g.b.reel===53,'swipe failed or counted twice')
   pass(g.b.nextRageAt-g.time.now+40)
   check(g.b.isRaging,'missing run')
   for(let i=0;i<8&&!g.done;i++){
    reel(true,true)
    if(!g.done){act.onpointerup(center(act));pass(225)}
   }
   report(false)
   check(g.overpull&&$('drillAdvice').textContent.includes('STOP'),'missing overpull feedback')
   tap('drillRetry');active('tai');win()
   check($('drillBack').textContent==='結果に戻る','wrong return destination')
   tap('drillBack');unchanged()
   check(startPractice('aji','strike')&&g.phase==='bite'&&!g.fightPractice,'strike from result')
   tap('drillExit');unchanged()
   g.reset();render();saved=JSON.stringify(voyage)
   for(const [button,id] of [['drillAji','aji'],['drillSaba','saba'],['drillTai','tai'],['drillMix','saba']]){
    tap('menuToggle')
    const choices=$('drillChoices')
    if(!choices.open)tap(choices.querySelector('summary'))
    tap('drillFightMode')
    check($('drillFightMode').getAttribute('aria-pressed')==='true','fight selection')
    tap(button);active(id)
    if(button==='drillMix'){
     win();Math.random=()=>0
     tap('drillRetry');active('aji')
     reel(false,true)
     window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
     act.onpointerup({pointerId:41})
    }else{
     win();tap('drillBack')
    }
    unchanged()
   }
   console.error('FIGHT-PRACTICE-OK',innerWidth,innerHeight,'3 fish, mixed retry, overpull, opening, held pointer, result + port restored')
  }finally{
   act.setPointerCapture=capture;localStorage.setItem=set
   Journal.load=load;Journal.save=save;sfx=play
  }
 }
 let tries=0
 function start(){
  if(!ready&&tries++<50)return setTimeout(start,45)
  try{check(ready,'assets');run()}
  catch(e){console.error('FIGHT-PRACTICE-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(start,120)
})()
