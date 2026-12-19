// Fixture replaces CSS safe-area insets with 44 px sides and a 21 px bottom.
window.paused=true
;(()=>{
 let waits=0
 function check(ok,msg){if(!ok)throw Error(msg)}
 function tap(id){
  const el=$(id),b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2
  check(b.width>=40&&b.height>=40&&el.contains(document.elementFromPoint(x,y)),id+' blocked')
  el.click()
 }
 function run(){
  if(!ready&&waits++<80)return setTimeout(run,40)
  try{
   check(ready,'assets')
   for(const mode of ['drone','scope']){
    tap('survey');tap(mode);tap('scDetails')
    const panel=$('scPanel')
    check(panel.getBoundingClientRect().top>=$('leave').getBoundingClientRect().bottom,'overlap')
    panel.scrollTop=panel.scrollHeight
    tap('gearScout');$('gearCancel').click()
    tap('leave')
    check(!scout.open,'cannot leave')
   }
   console.error('INSETS-OK',innerWidth,innerHeight,'return button and gear, both views')
  }catch(e){console.error('INSETS-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(run,90)
})()
