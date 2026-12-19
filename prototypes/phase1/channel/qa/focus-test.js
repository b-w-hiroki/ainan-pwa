// Disposable game with an isolated, empty journal. Check both the visible buttons and the timer.
window.paused=true
;(()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const visible=id=>$(id).getClientRects().length>0
 const expect=(shown,hidden)=>{
  for(const id of shown.split(' ').filter(Boolean))check(visible(id),'missing '+id+' at '+g.phase)
  for(const id of hidden.split(' ').filter(Boolean))check(!visible(id),'unexpected '+id+' at '+g.phase)
 }
 function tap(id){
  const b=$(id)
  b.scrollIntoView({block:'nearest'})
  const r=b.getBoundingClientRect()
  check(r.width>=1&&r.height>=1&&!b.disabled&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),'cannot reach '+id)
  b.click()
 }
 const advance=ms=>{while(ms>0){let dt=Math.min(ms,10);g.step(dt);ms-=dt}render()}
 const three=['act','menuToggle','survey']
 // Sample animation frames so a busy compositor cannot turn a fixed
 // timeout into a false pass during pause or a false failure on resume.
 const twoFrames=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
 async function run(){
  $('sounding').checked=false
  Math.random=()=>.34
  render()
  expect(three.join(' '),'copy brief note tag state verb score meter gearPort journalButton help')
  const controls=Array.from(document.querySelectorAll('main button')).filter(v=>visible(v.id))
  check(controls.length===3&&controls.every(v=>three.includes(v.id)),'idle has extra controls')
  check(!detailed(),'detail on at startup')
  tap('menuToggle')
  expect('gearPort journalButton menuClose detailToggle help score','again')
  check($('menuToggle').getAttribute('aria-expanded')==='true','missing menu state')
  tap('detailToggle');tap('resume')
  expect('state note verb meter','quickMenu')
  tap('menuToggle');tap('detailToggle')
  $('quickMenu').dispatchEvent(new Event('cancel',{cancelable:true}))
  check(!overlayOpen()&&!detailed(),'cancel did not resume')
  expect('act survey','copy')
  tap('survey')
  expect('scDetails choose','scPanel gearScout scSize scLevel')
  tap('farWave');tap('scDetails')
  expect('scPanel gearScout scSize scLevel','menuToggle')
  const goal=scout.draft.d
  tap('scDetails');tap('choose')
  check(g.plan.d===goal,'lost goal')
  g.charge();advance(500)
  expect('state meter act','menuToggle tag note step survey verb')
  check(g.held,'unexpected launch')
  g.launch();advance(350)
  expect('menuToggle','copy act again')
  advance(g.duration-350+350)
  expect('act wait twitch','again state meter tag note verb')
  tap('menuToggle')
  expect('again','journalButton gearPort')
  check($('menuThrow').textContent==='第 1 投','wrong active throw number')
  tap('menuClose')
  g.slow();advance(500);g.stop('up')
  for(let n=0;n<1000&&g.phase==='retrieve';n++)g.step(10);render()
  check(g.phase==='bite','fish did not approach')
  expect('act liftIcon','copy patience wait dialRing')
  for(let n=0;n<240&&g.phase==='bite';n++)g.step(10);render()
  check(g.phase==='hit','no strike')
  expect('act liftIcon','copy patience dialRing strikeIcon')
  tap('menuToggle')
  const age=g.age,clock=g.time.now
  window.paused=false
  await twoFrames()
  check(g.age===age&&g.time.now===clock&&g.phase==='hit','menu consumed strike time')
  canvas.onpointerdown()
  check(g.phase==='hit','tap through menu')
  tap('resume')
  await twoFrames()
  window.paused=true
  check(g.time.now>clock&&g.phase==='hit','clock did not resume')
  canvas.onpointerdown();advance(200)
  expect('act meter escape','brief state note verb')
  check(g.phase==='fight','could not hook')
  for(let n=0;n<100&&g.phase==='fight';n++){if(!g.b.isRaging)g.reel();advance(250)}
  check(g.phase==='result'&&act.disabled,'missing result guard')
  tap('menuToggle')
  expect('journalButton','gearPort again')
  check($('menuThrow').textContent==='第 1 投','wrong result throw number')
  tap('menuClose')
  advance(1200)
  check(g.win&&g.score===1,'catch')
  expect('act menuToggle','state note step journalButton resultOffset')
  tap('menuToggle');tap('journalButton')
  check($('logbook').open&&!$('quickMenu').open,'stacked menus')
  tap('bookReturn')
  check(g.phase==='cast'&&g.plan.d===goal&&!detailed(),'lost on retry')
  console.error('FOCUS-OK',innerWidth,innerHeight,'idle 3, compact / details, target, pause, strike, fight, catch, journal, retry')
 }
 let count=0
 function start(){
  if(!ready&&count++<50)return setTimeout(start,45)
  run().catch(e=>console.error('FOCUS-FAIL',innerWidth,innerHeight,e.message))
 }
 setTimeout(start,120)
})()
