// Append to a disposable copy of AINAN-Channel.html. Uses rendered DOM geometry
// and the actual pointer handlers. Browser-generated capture and hardware touch
// are deliberately outside this synthetic check.
window.paused=true
;(()=>{
 const assert=(cond,what)=>{if(!cond)throw new Error(what)}
 const close=(a,b)=>Math.abs(a-b)<1e-6
 const same=(a,b)=>a&&b&&close(a.d,b.d)&&close(a.theta,b.theta)
 const match=(a,b)=>same(a,b)&&close(a.rate,b.rate)
 const visible=el=>!!el&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'
 const center=el=>{const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}
 const point=(x,y,id=4)=>({pointerId:id,button:0,clientX:x,clientY:y,preventDefault(){}})
 const go=ms=>{while(ms>0){const dt=Math.min(10,ms);g.step(dt);ms-=dt}render()}
 const click=id=>{
  const b=$(id)
  if(b.closest('#gearBody,.menuBody'))b.scrollIntoView({block:'center'})
  assert(visible(b)&&!b.disabled,'not available '+id)
  assert(b.contains(document.elementFromPoint(...center(b))),'input intercepted '+id)
  b.click()
  render()
 }
 let checks=0,buttonCount=0
 function layout(label){
  const buttons=Array.from(document.querySelectorAll('main button')).filter(visible)
  assert(buttons.length>0,'missing controls '+label)
  assert(document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight,'page overflow '+label)
  for(const [i,el] of buttons.entries()){
   const b=el.getBoundingClientRect()
   const where=label+' #'+el.id
   assert(b.width>=43.99&&b.height>=43.99,'small '+where+' '+b.width+'x'+b.height)
   assert(b.left>=-.01&&b.top>=-.01&&b.right<=innerWidth+.01&&b.bottom<=innerHeight+.01,'clipped '+where)
   if(el===act){
    // The outer decorative rim intentionally extends eight pixels outside the dial.
    for(const kid of [...el.children].filter(visible)){
     const r=kid.getBoundingClientRect()
     assert(r.left>=b.left-.1&&r.right<=b.right+.1&&r.top>=b.top-.1&&r.bottom<=b.bottom+.1,'dial caption overflow '+where+' '+kid.id)
    }
   }else assert(el.scrollWidth<=el.clientWidth+2&&el.scrollHeight<=el.clientHeight+2,'button caption overflow '+where+' '+[el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight])
   if(!el.disabled)assert(el.contains(document.elementFromPoint(...center(el))),'covered '+where)
   for(const other of buttons.slice(i+1)){
    const r=other.getBoundingClientRect()
    assert(Math.min(b.right,r.right)-Math.max(b.left,r.left)<.1||Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)<.1,
     'overlap '+where+' / #'+other.id)
   }
   buttonCount++
  }
  for(const el of document.querySelectorAll('.scRead > div,#note,#state,#brief')){
   if(visible(el))assert(el.scrollWidth<=el.clientWidth+2&&el.scrollHeight<=el.clientHeight+2,'text overflow '+label+' '+el.textContent+' '+[el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight])
  }
  if(scout.open){
   const L=scoutLayout()
   assert(L.y2>L.y1&&L.r>0,'invalid lens '+label)
   assert($('scRange').textContent===scout.draft.d.toFixed(1),'distance value '+label)
   assert($('scSize').textContent==='±'+(Aim6.size(scout.draft.d,scout.draft.rate)/2).toFixed(2),'width value '+label)
   assert($(scout.mode).getAttribute('aria-pressed')==='true','mode selection '+label)
   assert(close(scout.draft.rate,Growth.stats(g.score,g.kit,scout.draft.d).rate),'kit rate '+label)
  }
  checks++
 }
 function panel(expanded){
  assert($('scDetails').getAttribute('aria-expanded')===String(expanded),'details state')
  assert($('scDetails').getAttribute('aria-label')==='観察の詳細','details label')
  for(const id of ['scPanel','gearScout','scRange','scSize','scSide','scLevel','scRod','scHelp']){
   assert(visible($(id))===expanded,'details visibility '+id)
  }
 }
 function run(){
  canvas.setPointerCapture=act.setPointerCapture=()=>{}
  $('sounding').checked=false
  render();layout('home')
  click('survey')
  const initial={d:60,theta:0,rate:.15}
  assert(scout.open&&scout.mode==='drone'&&match(scout.draft,initial),'initial plan')
  panel(false)
  layout('drone')
  const map=scoutLayout()
  assert(map.high/map.k>innerHeight*.52,'water too short')
  for(const f of g.fishies){
   const [x,y]=aerialPos(atFish(f),map)
   assert(document.elementFromPoint(map.left+x/map.k,map.top+y/map.k)===canvas,'wave blocked '+f.id)
  }
  click('stance')
  const shifted=Spots.convert(initial,0,1)
  assert(g.spot===0&&scout.spot===1&&match(scout.draft,shifted),'stance preview changed original')
  assert($('stanceName').textContent==='灯台前','missing stance label')
  for(const f of scout.fishies){
   const [x,y]=aerialPos(atFish(f),map)
   assert(document.elementFromPoint(map.left+x/map.k,map.top+y/map.k)===canvas,'lighthouse wave blocked '+f.id)
   assert(same(atFish(f),Spots.convert(atFish(g.fishies[f.id]),0,1)),'shoal moved in world space')
  }
  layout('lighthouse')
  click('scope');click('stance');click('drone')
  assert(g.spot===0&&scout.spot===0&&match(scout.draft,initial),'roundtrip drift')
  scout.draft=Aim6.select(8,-.205,initial.rate)
  click('stance')
  assert($('choose').disabled&&$('chooseText').textContent==='射程外','unsafe target not marked')
  closeScout(true)
  assert(scout.open&&g.spot===0&&!g.plan,'committed unreachable aim')
  layout('outside range')
  click('farWave')
  assert(!$('choose').disabled&&same(scout.draft,atFish(scout.fishies[0])),'nearest recovery')
  click('leave')
  assert(g.spot===0&&!g.plan,'cancel lost original stance')
  click('survey')
  click('scDetails');panel(true);layout('drone details')
  const expanded=scoutLayout()
  for(const f of scout.fishies){
   const [x,y]=aerialPos(atFish(f),expanded)
   assert(document.elementFromPoint(expanded.left+x/expanded.k,expanded.top+y/expanded.k)===canvas,'wave behind panel '+f.id)
  }
  click('scHelp');assert(dialog.open&&$('scopeGuide').open,'missing observation guide');click('guideClose')
  assert(scout.open&&match(scout.draft,initial),'guide changed draft')
  window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',cancelable:true}))
  panel(false)
  assert(scout.open&&match(scout.draft,initial),'escape lost aim')
  click('scDetails');panel(true)
  click('scDetails');panel(false)
  click('scope')
  assert(scout.mode==='scope'&&scout.zoom===2&&match(scout.draft,initial),'scope opening')
  layout('2x')
  click('lens')
  assert(scout.zoom===4&&match(scout.draft,initial),'4x changed target')
  assert($('scSize').textContent==='±4.50','initial readout')
  click('scDetails');panel(true);layout('scope details')
  click('gearScout')
  assert($('gearDialog').open,'gear sheet')
  function sheet(){
   for(const b of [...document.querySelectorAll('#gearDialog button')].filter(visible)){
    if(b.closest('#gearBody'))b.scrollIntoView({block:'center'})
    const r=b.getBoundingClientRect()
    assert(r.width>=43.99&&r.height>=43.99&&r.top>=-.01&&r.bottom<=innerHeight+.01&&r.left>=-.01&&r.right<=innerWidth+.01,'gear touch area '+b.id)
    assert(b.scrollWidth<=b.clientWidth+2,'gear overflow '+b.id)
    assert(b.contains(document.elementFromPoint(...center(b))),'gear covered '+b.id)
    buttonCount++
   }
   assert($('gearBody').scrollWidth<=$('gearBody').clientWidth+1,'gear body overflow')
   checks++
  }
  sheet()
  assert($('weaker').disabled&&$('newRadius').textContent==='±4.50','first equipment')
  click('rod0')
  assert($('newRadius').textContent==='±5.10','basic')
  click('stronger')
  click('rod1')
  assert($('weaker').disabled,'carbon level changed')
  click('rod0')
  assert($('rodLevel').textContent==='Lv.2','rod level forgotten')
  click('gearCancel')
  assert(g.kit.rod===1&&g.kit.levels[0]===1&&match(scout.draft,initial),'cancel kit')
  click('gearScout');click('tryMaster')
  assert($('newRadius').textContent==='±2.70','trial')
  click('gearApply')
  assert(match(scout.draft,{...initial,rate:.09})&&g.score===0&&scout.zoom===4,'master trial')
  layout('master')
  click('gearScout');click('tryMaster');click('gearApply')
  assert(match(scout.draft,initial)&&g.score===0,'trial revert')
  click('scDetails');panel(false)
  click('lens');assert(scout.zoom===2&&match(scout.draft,initial),'zoom back')
  const L=scoutLayout(),x=L.left+195/L.k,y=L.top+L.cy/L.k
  assert(document.elementFromPoint(x,y)===canvas,'lens obscured')
  canvas.onpointerdown(point(x,y))
  canvas.onpointermove(point(x+12,y+8))
  assert(!same(scout.draft,initial),'scope drag did not move')
  canvas.onpointercancel(point(x+12,y+8));render()
  assert(!scout.drag&&match(scout.draft,initial),'scope cancel')
  canvas.onpointerdown(point(x+14,y));canvas.onpointerup(point(x+14,y));render()
  assert(scout.draft.theta>0,'lens tap did not recenter')
  const adjusted={...scout.draft}
  click('drone')
  assert(scout.mode==='drone'&&match(scout.draft,adjusted),'drone lost scope position')
  const waves=g.fishies.map(atFish),M=scoutLayout()
  const [wx,wy]=aerialPos(waves[2],M)
  const cx=M.left+wx/M.k,cy=M.top+wy/M.k
  const near=point(cx+14,cy)
  assert(document.elementFromPoint(near.clientX,near.clientY)===canvas,'map input obstructed')
  canvas.onpointerdown(near);canvas.onpointerup(near);render()
  assert(same(scout.draft,waves[2]),'14 CSS px tap did not select ripple')
  canvas.onpointerdown(point(cx,cy));canvas.onpointermove(near);canvas.onpointerup(near);render()
  const [dx,dy]=aerialPos(scout.draft,M)
  assert(Math.abs((dx-wx)/M.k-14)<.2&&Math.abs((dy-wy)/M.k)<.2,'drag should allow unsnapped position')
  const beforeCancel={...scout.draft}
  canvas.onpointerdown(point(cx-10,cy));canvas.onpointermove(point(cx-15,cy+23))
  canvas.onpointercancel(point(cx-15,cy+23));render()
  assert(match(scout.draft,beforeCancel)&&!scout.drag,'map cancel')
  canvas.onpointerdown(near);canvas.onpointerup(near);render()
  for(const n of [5,1,0]){click('nearWave');assert(same(scout.draft,waves[n]),'near ripple '+n)}
  assert($('nearWave').disabled,'near boundary')
  layout('nearest')
  for(const n of [1,5,2,3,4]){click('farWave');assert(same(scout.draft,waves[n]),'far ripple '+n)}
  assert($('farWave').disabled,'far boundary')
  layout('farthest')
  click('scope');click('scDetails');click('gearScout');click('tryMaster');click('rod2')
  for(let i=0;i<4;i++)click('stronger')
  assert($('stronger').disabled,'level 5 limit')
  click('equipCap');click('equipBag')
  sheet()
  click('gearApply')
  const selected={...waves[4],rate:.04}
  assert(match(scout.draft,selected),'far mark changed')
  click('choose')
  assert(!scout.open&&match(g.plan,selected),'commit aim')
  layout('locked')
  click('survey');assert(match(scout.draft,selected),'reopen did not restore lock')
  panel(false);click('scDetails');panel(true)
  click('gearScout');click('rod0');click('gearCancel');click('nearWave')
  assert(match(g.plan,selected)&&!match(scout.draft,selected),'draft changed locked aim')
  click('leave');assert(!scout.open&&match(g.plan,selected),'back did not discard changes')
  const e=point(...center(act))
  act.onpointerdown(e);go(230);act.onpointercancel(e);render()
  assert(g.phase==='cast'&&!g.held&&g.throws===0&&match(g.plan,selected),'cancelled cast changed plan')
  act.onpointerdown(e);go(500)
  assert(g.held&&!visible($('survey')),'hold')
  assert($('app').classList.contains('aligned')&&$('verb').textContent==='狙いどき','on centre cue')
  act.onpointermove(point(e.clientX+34,e.clientY));render()
  assert(!$('app').classList.contains('aligned')&&$('verb').textContent==='左右調整','side aim suppresses centre cue')
  layout('side aim')
  act.onpointermove(point(e.clientX+3,e.clientY));render()
  assert(g.aim===0&&$('app').classList.contains('aligned'),'centre tolerance')
  layout('hold')
  act.onpointerup(e);go(440)
  assert(g.phase==='flight'&&g.throws===1&&match(g.plan,selected),'guided launch')
  layout('flight')
  go(g.duration-440+320)
  assert(g.phase==='retrieve'&&Number.isFinite(g.deviation),'landing')
  const delta=Math.hypot(g.castDist-selected.d,(g.angle-selected.theta)*selected.d)
  assert(delta<=selected.d*.02+1e-6,'outside expert area')
  assert(close(g.deviation,Aim6.error(selected,g.castDist,g.angle)),'miss distance')
  assert($('state').textContent.includes('1 m以内'),'precise cast feedback')
  layout('landing')
  click('menuToggle');click('again');go(1050)
  assert(g.phase==='result','return')
  assert($('tag').textContent==='好投','result feedback')
  layout('result')
  const next=point(...center(act))
  act.onpointerdown(next);act.onpointerup(next);render()
  assert(g.phase==='cast'&&match(g.plan,selected),'retry lost plan')
  click('unset')
  assert(!g.plan&&visible($('survey'))&&!visible($('unset')),'clear lock')
  layout('free')
  click('menuToggle');click('gearPort');click('tryMaster');click('gearApply')
  assert(scout.open&&!g.kit.trial&&close(scout.draft.rate,.10),'port to drone')
  click('choose')
  click('menuToggle');click('gearPort');click('equipBag');click('gearApply')
  assert(!scout.open&&match(g.plan,{...initial,rate:.11}),'gear on locked plan')
  g.score=2;g.finish(true,'');assert(g.grew&&g.score===3,'level gain')
  g.reset();render()
  assert(match(g.plan,{...initial,rate:.11-.06/7}),'gain applied next cast')
  layout('leveled up')
  g.score=20;g.kit.trial=true;g.reset()
  const rateAt20=g.plan.rate
  g.charge();go(500);g.launch();go(g.duration+400)
  // Inject the 21st result to isolate text and trial deactivation.
  g.target=g.fishies[4];g.finish(true,'');go(1150)
  assert(g.score===21&&$('note').textContent.includes('名人に到達')&&!$('note').textContent.includes('精度アップ'),'master reached during trial')
  g.reset();render()
  assert(!g.kit.trial&&close(g.plan.rate,rateAt20),'trial clears at skill 8')
  click('menuToggle');click('gearPort');assert(!visible($('tryMaster')),'trial hidden after mastery');click('gearCancel')
  click('survey');click('stance')
  const kept={...scout.draft}
  click('choose')
  assert(g.spot===1&&match(g.plan,kept),'stance commit')
  assert(same(atFish(g.fishies[5]),Spots.convert(waves[5],0,1)),'saba goal after switch')
  g.reset();render()
  click('survey')
  assert(scout.spot===1&&match(scout.draft,kept),'reopen after reset')
  click('stance');click('leave')
  assert(g.spot===1&&match(g.plan,kept),'cancel from lighthouse')
  console.error('SURVEY-OK',innerWidth,innerHeight,checks,'layouts',buttonCount,'button checks, details, escape, guide, menu, zoom 2/4x, equipment, trial, growth, 14px snap, drag, cancel, 6 waves, both stances and unreachable aim, edit, guided cast, landing, retry, clear')
 }
 let tries=0
 function checkReady(){
  if(!ready&&tries++<60)return setTimeout(checkReady,50)
  try{assert(ready,'images not loaded');run()}
  catch(e){console.error('SURVEY-FAIL',innerWidth,innerHeight,e.message)}
 }
 function start(){setTimeout(checkReady,420)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true})
 else start()
})()
