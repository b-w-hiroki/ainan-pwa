// Use only on an isolated copy with a fresh QA key and a dedicated browser profile.
window.paused=true
;(()=>{
 const check=(value,reason)=>{if(!value)throw Error(reason)}
 const second=location.hash==='#reload'
 const pass=ms=>{while(ms>0){const dt=Math.min(10,ms);g.step(dt);ms-=dt}}
 function menu(id,target){
  $('menuToggle').click()
  check($('quickMenu').open&&!$(id).disabled&&$(id).getClientRects().length,'menu item '+id)
  $(id).click()
  check(!$('quickMenu').open&&$(target).open,'menu to '+target)
 }
 function run(){
  try{
   Math.random=()=>.34
   $('sounding').checked=false
   if(!second){
    check(g.saveStatus==='new','not clean '+g.saveStatus)
    menu('gearPort','gearDialog');$('equipCap').click();$('tryMaster').click();$('gearApply').click()
    $('farWave').click();$('choose').click()
    g.charge();pass(500);g.launch();pass(g.duration+320);g.slow();pass(500);g.stop('up')
    for(let i=0;i<1200&&g.phase!=='hit';i++)pass(10)
    g.hook()
    for(let i=0;i<100&&g.phase==='fight';i++){if(!g.b.isRaging)g.reel();pass(250)}
    check(g.win&&g.saveStatus==='saved','no saved catch '+g.saveStatus)
    console.error('RELOAD-WRITE',g.book.tai,g.saveStatus,g.book.recent[0].goal)
    location.hash='reload'
    location.reload()
    return
   }
   check(g.saveStatus==='saved'&&g.score===1&&g.book.tai===1&&g.kit.cap&&!g.kit.trial&&g.book.recent[0].trial,'reload state')
   menu('journalButton','logbook');$('bookReturn').click()
   check(g.plan&&Math.abs(g.plan.d-Math.hypot(69,2))<1e-5&&Math.abs(g.plan.rate-.14)<1e-7,'wrong replay')
   console.error('RELOAD-OK',g.score,g.kit.cap,g.kit.trial,g.plan.d,g.plan.rate)
  }catch(e){console.error('RELOAD-FAIL',e.message)}
 }
 function start(){if(!ready)return setTimeout(start,50);run()}
 setTimeout(start,350)
})()
