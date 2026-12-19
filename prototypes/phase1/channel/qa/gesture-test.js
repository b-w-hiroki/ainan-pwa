// Append to a disposable page with an empty in-memory journal. Test the
// gesture graphics through the real handlers, with the simulation clock.
window.paused=true
;(()=>{
 const check=(x,label)=>{if(!x)throw Error(g.phase+' '+g.age+'ms '+label)}
 const shown=el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'
 const advance=ms=>{
  while(ms>0){const dt=Math.min(ms,10);g.step(dt);ms-=dt}
  render()
 }
 function pointer(){
  const b=act.getBoundingClientRect(),clientX=b.left+b.width/2,clientY=b.top+b.height/2
  check(act.contains(document.elementFromPoint(clientX,clientY)),'blocked dial')
  return {pointerId:1,button:0,clientX,clientY,preventDefault(){}}
 }
 function hold(ms){
  act.onpointerdown(pointer())
  advance(ms)
 }
 function release(){
  act.onpointerup(pointer())
  render()
 }
 function expect(state){
  const hint=$('gestureHint')
  check(shown(hint)===!!state&&act.dataset.gesture===state,'expected '+(state||'no cue'))
  if(!state)return
  const a=act.getBoundingClientRect(),r=hint.getBoundingClientRect()
  check(r.left>=a.left&&r.top>=a.top&&r.right<=a.right&&r.bottom<=a.bottom,'outside dial')
  check(+getComputedStyle(hint).opacity>0&&getComputedStyle(hint).pointerEvents==='none','hidden or interactive')
  check(!shown($('verb')),'extra caption')
  pointer()
 }
 function watchWait(active){
  expect('')
  const wait=$('wait')
  check((wait.dataset.gesture==='wait')===active,'wait cue')
  if(active){
   const b=wait.getBoundingClientRect()
   check(wait.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)),'wait occluded')
   check(getComputedStyle(wait).backgroundColor!==getComputedStyle($('twitch')).backgroundColor,'invisible wait cue')
  }
 }
 function land(){
  g.reset();g.charge();advance(500);g.launch();advance(g.duration+350)
 }
 function run(){
  Math.random=()=>.34
  $('sounding').checked=false
  $('gentle').checked=false
  act.setPointerCapture=()=>{}
  check(g.throws===0&&!detailed(),'requires fresh journal')
  advance(1200);expect('demo')
  const arc=()=>parseFloat($('gestureTrace').style.strokeDashoffset)
  const first=arc()
  advance(290);expect('demo')
  check(arc()<first,'trace did not fill')
  $('detailToggle').checked=true;render();expect('')
  check(shown($('verb'))&&shown($('castIcon')),'lost detail instructions')
  $('detailToggle').checked=false
  advance(1000);expect('')
  hold(119);expect('hold');release()
  check(!g.held&&g.phase==='cast'&&!g.throws,'accidental throw')
  expect('demo')
  $('gentle').checked=true;render()
  const svg=$('gestureHint').outerHTML
  advance(420);expect('demo')
  check($('gestureHint').outerHTML===svg,'motion in static gesture')
  $('gentle').checked=false
  hold(120);release()
  check(g.throws===1&&g.phase==='flight','120ms cast rejected')
  expect('')
  advance(g.duration+1000);expect('demo')
  hold(100);expect('hold');release()
  check(g.retrieveState.decisionCount===1,'early lift counted as wait')
  watchWait(true)
  advance(1700);watchWait(true)
  advance(1);expect('demo')
  check(!$('wait').dataset.gesture,'late pause prompt')
  land()
  hold(1801);release()
  check(g.retrieveState.decisionCount===1,'overlong hold counted as wait')
  expect('demo')
  land()
  g.mode='A'
  hold(500);expect('lift');release();watchWait(true)
  $('wait').click();render();watchWait(false)
  check(g.retrieveState.decisionCount===2,'explicit wait')
  land()
  g.mode='B'
  hold(250);expect('hold');check(arc()===50,'half-second pacing')
  advance(250);expect('lift');release();watchWait(false)
  check(g.retrieveState.decisionCount===2,'release did not stop')
  for(let i=0;i<1200&&g.phase==='retrieve';i++)g.step(10)
  render();check(g.phase==='bite','no approach');expect('')
  advance(1250);check(g.phase==='hit','no take');expect('')
  check(shown($('liftIcon')),'lost strike control')
  g.hook();render();expect('')
  for(const ms of [250,260,740,750,910]){
   g.reset();g.charge();advance(ms);g.launch();advance(g.duration+300)
   hold(500);release();advance(2999);expect('')
   advance(550)
   check(g.phase==='retrieve'&&g.retrieveState.decisionCount===2,'quiet stretch not reproduced')
   expect('demo')
   g.warnUntil=g.time.now+500;render();expect('')
   g.warnUntil=0;g.retrieveState.lane.active=true;render();expect('')
   g.retrieveState.lane.active=false;g.fishies[0].interest=20;render();expect('')
  }
  console.error('GESTURE-OK',innerWidth,innerHeight,'idle, retry, reduced motion, 119/120 ms, 100/500/1801 ms, wait, details, no strike prompt')
 }
 let tries=0
 function start(){
  if(!ready&&tries++<60)return setTimeout(start,45)
  try{check(ready,'assets');run()}
  catch(e){console.error('GESTURE-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(start,120)
})()
