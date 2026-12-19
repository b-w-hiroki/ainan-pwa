window.paused=true
function go(ms){while(ms>0){let n=Math.min(ms,10);g.step(n);ms-=n}render()}
function qa(){
 const visible=el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'
 const compact=new Map()
 function check(s,detailed){
  const label=s+(detailed?' detailed':' compact')
  const active=[...document.querySelectorAll('main button')].filter(visible)
  const boxes=active.map(x=>x.getBoundingClientRect())
  if(boxes.some(b=>b.width<44||b.height<44||b.x<0||b.y<0||b.right>innerWidth+.01||b.bottom>innerHeight+.01))throw Error('Small or offscreen '+label+JSON.stringify(boxes))
  if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)throw Error('Overflow '+label)
  if(!$('sea').clientHeight)throw Error('scene invisible')
  for(let i=0;i<boxes.length;i++){
   const b=boxes[i],item=document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)
   if(!active[i].contains(item)&&!active[i].disabled)throw Error('pointer '+label+' '+active[i].id)
   for(let m of boxes.slice(i+1))if(Math.min(b.right,m.right)-Math.max(b.left,m.left)>.1&&Math.min(b.bottom,m.bottom)-Math.max(b.top,m.top)>.1)throw Error('overlap '+label+' '+active[i].id)
  }
  const state=$('state'),note=$('note'),copy=$('copy')
  if(state.scrollWidth>state.clientWidth+1||note.scrollWidth>note.clientWidth+1)throw Error('text overflow '+label+' '+state.textContent)
  if((s==='flight'||s==='bite'&&detailed)!==act.hidden)throw Error('action visibility '+label)
  if(s==='bite'&&visible(copy)){
   const circle=$('patience').getBoundingClientRect(),text=copy.getBoundingClientRect()
   if(circle.x<text.right-.1&&circle.top<text.bottom-.1)throw Error('wait cue overlap '+label)
  }
  if(!act.hidden&&visible(copy)){
   const button=act.getBoundingClientRect(),cap=copy.getBoundingClientRect()
   if(button.x<cap.right-1&&button.top<cap.bottom-1)throw Error('caption overlap '+label)
  }
  if(!detailed)compact.set(s,boxes.length)
  else{
   if(!compact.has(s))throw Error('missing compact phase '+s)
   console.error('QA-OK',innerWidth,innerHeight,s,'compact',compact.get(s),'detailed',boxes.length)
  }
 }
 function cast(detailed){
  const phase=s=>check(s,detailed)
  render();phase('cast')
  g.charge();go(500);phase('charge');g.launch();go(880);phase('flight');go(g.duration-880+340);phase('retrieve')
  g.slow();go(500);g.stop('up');go(2000)
  if(g.phase!=='bite')throw Error('missing bite phase '+g.phase)
  phase('bite')
  while(g.phase==='bite')go(40)
  if(g.phase!=='hit')throw Error(g.phase)
  phase('hit');g.hook();go(500);phase('fight');go(1800);phase('rage')
  g.finish(true,'テスト');go(950);phase('result')
 }
 if($('detailToggle').checked||$('app').classList.contains('detailed'))throw Error('detailed by default')
 cast(false)
 g.reset();render()
 $('menuToggle').click()
 if(!$('quickMenu').open)throw Error('menu failed to open')
 $('detailToggle').click()
 $('menuClose').click()
 if($('quickMenu').open||!$('detailToggle').checked||!$('app').classList.contains('detailed'))throw Error('detail toggle failed')
 cast(true)
 g.reset();g.charge();go(500);g.launch();go(1800)
}
setTimeout(qa,520)
