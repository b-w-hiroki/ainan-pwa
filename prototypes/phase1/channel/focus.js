// Only the explicit detail switch affects the fishing HUD. It never enters the journal.
function detailed(){return !g.practice&&!!$('detailToggle').checked}
function overlayOpen(){
 return $('intermission').open||dialog.open||$('quickMenu').open||$('gearDialog').open||$('logbook').open
}
function setFocusHUD(phase,castHeld,result,show){
 const app=$('app'),menu=$('menuToggle')
 app.classList.toggle('charging',castHeld)
 app.classList.toggle('detailed',detailed())
 app.classList.toggle('ready',ready)
 menu.disabled=!ready||castHeld
 menu.hidden=castHeld
 $('gearPort').hidden=phase!=='cast'||castHeld
 $('seaConditions').hidden=phase!=='cast'||castHeld||!!g.practice
 $('journalButton').hidden=$('journalButton').disabled
 const marker=$('milestone')
 marker.hidden=!(result&&g.win&&g.grew&&!detailed())
 if(!marker.hidden){
  const s=Growth.stats(g.score,g.kit,60)
  const top=Harbor.stage(g.score,g.kit)
  const unlock=top>Harbor.stage(g.score-1,g.kit)
  show(marker,'Lv.'+s.earned+(unlock?'　'+Harbor.names[top]:''))
 }
}
function wireMenu(){
 const trigger=$('menuToggle'),menu=$('quickMenu')
 const close=()=>{
  if(!menu.open)return
  menu.close()
  trigger.setAttribute('aria-expanded','false')
 }
 trigger.onclick=()=>{
  if(!ready||g.practice||scout.open||ptr!==null||g.held||overlayOpen())return
  render()
  const status=Growth.stats(g.score,g.kit,60)
  $('menuLevel').textContent=(status.trial?'体験 ':'')+'Lv.'+status.level
  $('menuThrow').textContent='第 '+(g.throws+(g.phase==='cast'?1:0))+' 投'
  $('pauseHint').textContent=g.phase==='cast'?
    (g.plan?'狙い '+g.plan.d.toFixed(1)+' m　ブレ ±'+Growth.stats(g.score,g.kit,g.plan.d).radius.toFixed(2)+' m':'「投げる」を長押し。双眼鏡で沖を観察。'):
    g.phase==='flight'?'ウキを追っています':$('note').textContent
  if(!menu.querySelector('.seaHead').style.backgroundImage){
   // Use the same bay already loaded for the game. No second request.
   menu.querySelector('.seaHead').style.backgroundImage='linear-gradient(105deg,#012a42f7,#00395044),url("'+(art[shoreName(Harbor.view(g),g.spot)]||shoreFallback).src+'")'
  }
  const sea=Environment19.profile(g.condition)
  $('seaConditions').open=false
  $('seaCondition').value=g.condition
  $('seaConditionName').textContent=sea.name
  $('seaConditionHint').textContent=sea.hint
  menu.showModal()
  menu.scrollTop=menu.querySelector('.menuBody').scrollTop=0
  trigger.setAttribute('aria-expanded','true')
 }
 $('resume').onclick=$('menuClose').onclick=close
 menu.oncancel=e=>{e.preventDefault();close()}
 menu.onclick=e=>{
  if(e.target!==menu)return
  const b=menu.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
 }
 $('seaCondition').onchange=()=>{
  if(!menu.open||!Environment19.select(g,$('seaCondition').value))return
  const p=Environment19.profile(g.condition)
  $('seaConditionName').textContent=p.name
  $('seaConditionHint').textContent=p.hint
  render()
 }
 $('detailToggle').onchange=()=>{
  $('app').classList.toggle('detailed',detailed())
  fit();render()
 }
 // Close first so native modal focus lands on the original menu button on return.
 for(const id of ['gearPort','journalButton','help','again']){
  const button=$(id),action=button.onclick
  button.onclick=()=>{close();action();if(id==='again')render()}
 }
 wirePractice(close)
 $('guideClose').onclick=()=>dialog.close()
 $('survey').title='沖を見る'
}
