// A missed cast offers one relevant detour. The catch and journal are already
// settled before either a practice round or a new provisional mark can open.
function showReturnPath(show){
 const button=$('retryLesson')
 button.hidden=!!(g.practice||g.phase!=='result'||g.win||g.age<1200)
 if(button.hidden)return
 const kind=g.fromPhase
 show($('lessonText'),kind==='fight'?'ファイトを練習':kind==='hit'?'合わせを練習':'沖を見直す')
}
function cancelGesture(){
 end(null,'cancel')
 if(scout.drag){scout.draft=scout.drag.anchor;scout.drag=null}
}
function interruptGame(){
 cancelGesture()
 if(!ready||overlayOpen()||scout.open||g.done||['cast','result'].includes(g.phase))return
 $('intermission').showModal()
}
function wireReturnPath(){
 $('retryLesson').onclick=()=>{
  if(g.practice||g.win||g.phase!=='result'||g.age<1200||overlayOpen()||scout.open||ptr!==null)return
  if(g.fromPhase==='retrieve')openScout(true)
  else if(g.target)startPractice(g.target.fishDef.id,g.fromPhase==='fight'?'fight':'strike')
 }
 const panel=$('intermission')
 $('continueGame').onclick=()=>{
  if(!panel.open)return
  audioStart()
  last=performance.now()
  panel.close()
  render()
 }
 panel.oncancel=e=>{e.preventDefault();$('continueGame').click()}
}
// The previous splash stays fixed in world space as the player moves or
// changes lenses. The selected (yellow) mark can be moved independently.
function lastSplash(convert){
 if(!scout.review)return
 const p=Spots.convert(scout.review,g.spot,scout.spot)
 const [x,y]=convert(p)
 c.save()
 c.translate(x,y)
 c.lineWidth=1.8
 halo(0,0,6,0,2*pi,'#032941d1',4.6)
 halo(0,0,6,0,2*pi,'#fff8e8',2)
 ellipse(0,0,3.3,3.3,'#f45834')
 c.restore()
}
