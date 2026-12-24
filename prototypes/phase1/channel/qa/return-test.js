// Real handlers with an isolated journal. No live player data is consulted.
window.paused=true
;(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(g.phase+' '+g.age+' '+msg)}
 const pass=ms=>{while(ms>0){const h=Math.min(ms,10);g.step(h);ms-=h}}
 function center(el){
  const r=el.getBoundingClientRect(),clientX=r.left+r.width/2,clientY=r.top+r.height/2
  check(r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,'clipped '+el.id)
  check(el.contains(document.elementFromPoint(clientX,clientY)),'covered '+el.id)
  return {pointerId:7,button:0,clientX,clientY,preventDefault(){}}
 }
 function tap(id){const el=$(id);center(el);check(!el.disabled,id+' disabled');el.click()}
 function readyToRetry(label){
  pass(1199-g.age);render();check($('retryLesson').hidden,'too early')
  pass(1);render()
  check($('lessonText').textContent===label,'wrong lesson')
  center(act);center($('retryLesson'))
  const b=act.getBoundingClientRect(),a=$('retryLesson').getBoundingClientRect()
  check(a.right<=b.left||a.bottom<=b.top||b.right<=a.left||b.bottom<=a.top,'actions overlap')
 }
 function cast(id){
  g.reset()
  g.plan=id==null?null:{...atFish(g.fishies[id]),rate:.15}
  g.charge();pass(id==null?1000:500);g.launch();pass(g.duration+350)
  render()
 }
 function hit(id){
  cast(id);g.slow();pass(500);g.stop('up')
  for(let j=0;j<1400&&g.phase!=='hit';j++)pass(10)
  check(g.phase==='hit','no hit');render()
 }
 function run(){
  $('sounding').checked=false
  act.setPointerCapture=()=>{}
  Math.random=()=>.34
  let writes=0
  const set=localStorage.setItem
  localStorage.setItem=(k,v)=>{writes++;set(k,v)}
  const memo=()=>JSON.stringify([g.book,g.score,g.throws,g.kit,g.spot,g.plan,g.report,g.saveStatus,writes])
  // Cancel the retargeting of a free throw. Keep the old splash in the
  // same place on the map, even if a different stance is chosen.
  for(const details of [false,true]){
   $('detailToggle').checked=details;fit();cast(null)
   const d=g.castDist
   g.slow();pass(250)
   interruptGame()
   check($('intermission').open&&overlayOpen(),'did not pause')
   tap('continueGame')
   g.stop('up')
   check(!overlayOpen(),'did not resume')
   tap('menuToggle');tap('again')
   readyToRetry('沖を見直す')
   const before=memo()
   tap('retryLesson')
   check(scout.review.d===d&&scout.draft.d===d&&!g.plan&&g.phase==='result','wrong free splash')
   // The actual splash must remain visible even at the exact centre
   // of a yellow aim ring. Sample the final canvas, not draw-call order.
   for(const mode of ['drone','scope']){
    tap(mode)
    const L=scoutLayout(),xy=mode==='drone'?aerialPos(scout.review,L):sightPos(scout.review,scout.draft,L)
    const colour=c.getImageData(Math.round(xy[0]*canvas.width/390),Math.round(xy[1]*canvas.height/viewHeight),1,1).data
    check(colour[0]>190&&colour[1]<140&&colour[2]<100,'splash not red '+mode+' '+colour)
   }
   tap('drone')
   const origin=Spots.world(scout.review,g.spot)
   tap('stance')
   const moved=Spots.world(scout.draft,scout.spot)
   check(Math.hypot(origin[0]-moved[0],origin[1]-moved[1])<1e-6,'splash drift')
   tap('scDetails');check($('gearScout').hidden&&!$('previousSplash').hidden,'no legend')
   tap('scDetails');tap('scope');tap('lens');tap('leave')
   check(g.phase==='result'&&!scout.open&&before===memo(),'cancel changed result')
   tap('retryLesson');tap('stance');tap('nearWave')
   const choice={...scout.draft},spot=scout.spot,n=g.throws
   tap('choose')
   check(!scout.open&&g.phase==='cast'&&g.plan.d===choice.d&&g.spot===spot&&g.throws===n,'wrong new aim')
   check(g.fishies.every(f=>f.interest===0)&&g.plan.rate===Growth.stats(g.score,g.kit,choice.d).rate,'stale fish or spread')
   tap('survey');tap('scDetails')
   check(!$('gearScout').hidden&&$('previousSplash').hidden&&!scout.review,'legend leaked')
   tap('scDetails');tap('leave')
   hit(5)
   const beforePause=g.age
   interruptGame()
   canvas.onpointerdown()
   check(g.phase==='hit'&&g.age===beforePause,'paused input leaked')
   tap('continueGame')
   pass(1200)
   check(g.phase==='result','late strike not lost')
   readyToRetry('合わせを練習')
   const missed=memo()
   tap('retryLesson')
   check(g.practice==='saba'&&!g.fightPractice,'wrong strike fish')
   pass(4000);render();tap('drillBack')
   check(missed===memo()&&g.phase==='result','strike changed journal')
   hit(5);g.hook();pass(900);render()
   const press=center(act)
   act.onpointerdown(press)
   pass(700);render()
   const escape=g.b.escape,braced=g.b.braced
   check(g.b.isRaging&&braced,'missing run')
   act.onpointerup(press)
   check(g.b.escape===escape&&g.b.braced===braced,'lifting for STOP caused a pull')
   act.onpointerdown(press);act.onpointerup(press)
   check(g.b.escape>escape&&!g.b.braced,'fresh input not counted')
   for(let j=0;j<8&&g.phase==='fight';j++){pass(220);if(g.phase==='fight')g.reel()}
   check(!g.win&&g.phase==='result','no escape')
   readyToRetry('ファイトを練習')
   const lost=memo()
   tap('retryLesson');check(g.practice==='saba'&&g.fightPractice,'wrong fight fish')
   interruptGame()
   check(overlayOpen(),'not paused in drill')
   tap('continueGame');tap('drillExit')
   check(g.phase==='result'&&lost===memo()&&g.age===1200,'fight changed journal')
   const retry=center(act);act.onpointerdown(retry);act.onpointerup(retry);render()
   check(g.phase==='cast'&&g.plan&&!scout.open&&$('retryLesson').hidden,'no retry after leaving')
  }
  check(writes===6,'unexpected journal writes '+writes)
  console.error('RETURN-OK',innerWidth,innerHeight,'free retarget, cancel, stance, strike, fight, stop, isolation, pause, both display modes')
 }
 let tries=0
 function boot(){
  if(!ready&&tries++<75)return setTimeout(boot,35)
  try{check(ready,'load');run()}catch(e){console.error('RETURN-FAIL',innerWidth,innerHeight,e.message,e.stack)}
 }
 setTimeout(boot,90)
})()
