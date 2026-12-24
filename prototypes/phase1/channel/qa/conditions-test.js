// Default remains the old game; optional sea condition takes effect in a cast
// through the actual menu. No extra default control or journal write.
window.paused=true
;(()=>{
 const check=(x,msg)=>{if(!x)throw Error(msg)}
 const visible=id=>$(id).getClientRects().length>0
 function advance(ms){while(ms>0){const dt=Math.min(16,ms);g.step(dt);ms-=dt}render()}
 function tap(id){
  const el=$(id);el.scrollIntoView({block:'nearest'})
  const r=el.getBoundingClientRect()
  check(r.width>=1&&r.height>=1&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),'unreachable '+id)
  el.click()
 }
 function run(){
  Math.random=()=>.34;$('sounding').checked=false;render()
  check(g.condition==='calm'&&!visible('seaCondition'),'initial sea setting')
  const controls=[...document.querySelectorAll('main button')].filter(el=>el.getClientRects().length)
  check(controls.length===3,'extra default controls')
  tap('menuToggle')
  const seaDetails=$('seaConditions')
  // Chromium may return rectangles for content in closed <details>.
  // Check the actual disclosure state and pointer hit, not those rectangles.
  const closedSelect=$('seaCondition'),rClosed=closedSelect.getBoundingClientRect()
  const closedHit=document.elementFromPoint(rClosed.left+rClosed.width/2,rClosed.top+rClosed.height/2)
  check(visible('seaConditions')&&!seaDetails.open&&!closedSelect.contains(closedHit),'uncollapsed setting')
  $('seaConditions').querySelector('summary').click()
  const select=$('seaCondition');select.scrollIntoView({block:'nearest'})
  const r=select.getBoundingClientRect()
  check(r.height>=44&&r.width>100&&select===document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),'select not tappable')
  select.value='cross';select.dispatchEvent(new Event('change'))
  check(g.condition==='cross'&&$('seaConditionName').textContent==='横風','selection not applied')
  tap('resume')
  g.charge();advance(500);g.launch();const castDist=g.castDist,angle=g.angle
  advance(g.duration);const x=g.x,y=g.y,mark=g.lastMark
  advance(2000)
  check(g.phase==='retrieve'&&g.x>x+.5*UNIT&&Math.abs(g.y-y)<.01*UNIT,'actual current not observed')
  check(g.castDist===castDist&&g.angle===angle&&g.lastMark===mark,'landing changed')
  check(g.drawX>x&&Math.abs(camera(g,H,false).lat)>0,'camera did not follow current')
  g.slow();advance(500);g.stop('up')
  check(g.x>x+.3*UNIT,'rewind snapped to original axis')
  tap('menuToggle');check(!visible('seaConditions'),'midcast conditions available');tap('resume')
  const finalCarry=g.driftCarry
  g.finish(false,'fixture');advance(1000);check(g.driftCarry===finalCarry,'drift after catch')
  g.reset();render();check(g.condition==='cross'&&g.driftCarry===0,'condition not kept at port')
  tap('menuToggle');$('seaConditions').querySelector('summary').click();select.value='tide';select.dispatchEvent(new Event('change'));tap('resume')
  check(g.condition==='tide','tide not selectable')
  // Forecast is a visual overlay, not a third targeting coordinate.
  tap('survey');scout.draft=Aim6.select(40,0,scout.draft.rate);render()
  const initial=JSON.stringify(scout.draft),ctx=canvas.getContext('2d'),stroke=ctx.stroke.bind(ctx)
  let lines=0
  ctx.stroke=(...args)=>{if(ctx.strokeStyle==='#98f9ef')lines++;stroke(...args)}
  render();check(lines>0&&$('tip').textContent.includes('6秒後'),'drone forecast invisible')
  lines=0;tap('scope');render();check(lines>0,'lens forecast invisible')
  tap('scDetails');render();check(JSON.stringify(scout.draft)===initial,'forecast moved target')
  ctx.stroke=stroke
  tap('leave');check(!g.plan&&g.condition==='tide','forecast committed without choice')
  g.charge();advance(250);g.launch();advance(g.duration);const depth=g.y
  advance(1500);check(g.y<depth-.45*UNIT,'offshore tide not observed')
  g.finish(false,'fixture');advance(1000);g.reset();render()
  const book=JSON.stringify(g.book)
  tap('menuToggle');$('drillChoices').querySelector('summary').click();tap('drillAji');check(g.practice&&g.condition==='calm','practice inherits sea difficulty')
  $('drillBack').click();check(!g.practice&&g.condition==='tide'&&JSON.stringify(g.book)===book,'practice contaminated port')
  console.error('CONDITIONS-OK',innerWidth,innerHeight,'collapsed menu, 3 controls, crosswind and tide, actual camera, no snapping, cast mark, session, practice')
 }
 let count=0
 function start(){if(!ready&&count++<50)return setTimeout(start,45)
  try{run()}catch(e){console.error('CONDITIONS-FAIL',innerWidth,innerHeight,e.message,e.stack)}}
 setTimeout(start,150)
})()
