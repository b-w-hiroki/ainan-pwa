// Browser test using a separate test storage, never a player's save.
window.paused=true
;(()=>{
 const assert=(x,label)=>{if(!x)throw Error(label)}
 const close=(a,b)=>Math.abs(a-b)<1e-7
 const pass=ms=>{while(ms>0){const h=Math.min(10,ms);g.step(h);ms-=h}}
 const tap=id=>{
  const el=typeof id==='string'?$(id):id
  const action=el.id==='journalButton'||el.id==='gearPort'
  if(action){
   tap('menuToggle')
   assert($('quickMenu').open,'open menu for '+el.id)
  }
  if(el.closest('#bookBody,#gearBody,#quickMenu'))el.scrollIntoView({block:'center'})
  const b=el.getBoundingClientRect()
  assert(!el.disabled&&b.width>=43.99&&b.height>=43.99,'button '+el.id)
  assert(el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)),'blocked '+el.id)
  el.click();render()
  if(action)assert(!$('quickMenu').open,'menu still open after '+el.id)
 }
 function test(){
  assert(g.score===0&&g.book.recent.length===0,'not fresh')
  Math.random=()=>.34
  $('sounding').checked=false
  render()
  tap('journalButton')
  assert($('logbook').open&&$('records').children.length===0&&$('bestMiss').textContent==='—','empty state')
  tap('bookReturn')
  assert(!$('logbook').open,'did not close')
  for(const i of [2,1,3,4,0,-1]){
   g.reset()
   g.plan=i>=0?{...atFish(g.fishies[i]),rate:Growth.stats(g.score,g.kit,60).rate}:null
   g.charge();pass(500);g.launch();pass(g.duration+300)
   if(i>=0){
    g.slow();pass(500);g.stop('up')
    for(let j=0;j<1200&&g.phase!=='hit';j++)pass(10)
    g.hook()
    for(let j=0;j<100&&g.phase==='fight';j++){if(!g.b.isRaging)g.reel();pass(250)}
    assert(g.win,'fish '+i)
   }else g.finish(false,'回収')
   pass(1100);render()
  }
  assert(g.book.throws===6&&g.book.guided===5&&g.score===5&&g.book.recent.length===5&&g.saveStatus==='saved','book totals')
  tap('journalButton')
  assert($('logbook').open&&$('points').children.length>=4,'plotted')
  assert($('records').children.length===5,'entries')
  for(const id of ['logbook','bookBody','analysisGrid','records','logResult','logHint']){
   const el=$(id)
   assert(el.scrollWidth<=el.clientWidth+1,'overflow '+id)
  }
  for(const i of [4,3,2,1,0]){
   const el=$('records').children[i];tap(el)
   assert(el.getAttribute('aria-pressed')==='true'&&$('logResult').textContent.includes('第'+(6-i)+'投'),'selection')
   assert(el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1,'entry wrap')
  }
  tap('bookReturn')
  assert(g.phase==='result'&&!g.plan,'free should not replay')
  tap('journalButton')
  const past=g.book.recent[2]
  tap($('records').children[2]);tap('bookReturn')
  assert(g.phase==='cast'&&close(g.plan.d,past.goal)&&close(g.plan.theta,past.heading),'replay target')
  assert(close(g.plan.rate,Growth.stats(5,g.kit,past.goal).rate),'replay rate')
  tap('gearPort');tap('tryMaster');tap('rod2');tap('equipBag');tap('gearApply')
  const resumed=new GameScene()
  assert(resumed.score===5&&resumed.throws===6&&resumed.kit.bag&&resumed.kit.rod===2&&!resumed.kit.trial&&resumed.book.tai===2&&resumed.book.aji===3,'resume')
  assert(missText(1.001)==='1 m超'&&missText(1)==='1.00 m','1m boundary')
  assert($('step').textContent.includes('±'),'cast display')
  console.error('LOG-OK',innerWidth,innerHeight,'5 catches, free return, latest 5, selected target, resumed kit, trial cleared, 1m boundary')
 }
 const start=()=>{if(!ready)return setTimeout(start,30);try{test()}catch(e){console.error('LOG-FAIL',innerWidth,innerHeight,e.message)}}
 setTimeout(start,260)
})()
