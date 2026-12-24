const $=id=>document.getElementById(id),voyage=new GameScene(),canvas=document.querySelector('canvas'),dialog=$('guide')
const act=$('act'),mode=$('mode')
let g=voyage
let viewHeight=810,H=660,ptr=null,from=0,fromX=0,swiped=false,stopAtPress=false,kind='',last=performance.now(),audio,prev='',ready=false
let c=canvas.getContext('2d')
const tank=document.createElement('canvas');tank.width=480;tank.height=480
const water=tank.getContext('2d')
const assetData={@assets@}
if(window.matchMedia)$('gentle').checked=window.matchMedia('(prefers-reduced-motion: reduce)').matches
function fit(){
 let w=canvas.clientWidth||390,h=canvas.clientHeight||660,dpr=Math.min(2,window.devicePixelRatio||1)
 viewHeight=h*390/w; H=viewHeight*(h>w*1.1?.82:1)
 const cw=Math.round(w*dpr),ch=Math.round(h*dpr)
 if(canvas.width!==cw)canvas.width=cw
 if(canvas.height!==ch)canvas.height=ch
 c.setTransform(canvas.width/390,0,0,canvas.height/viewHeight,0,0)
 Layers.fit(w,h,dpr)
}
function audioStart(){
 if(!$('sounding').checked)return
 try{if(!audio)audio=new AudioContext();if(audio.state!=='running')audio.resume().catch(()=>{})}catch{}
}
$('sounding').onchange=()=>{
 if($('sounding').checked)audioStart()
 else if(audio&&audio.state!=='closed'){audio.close().catch(()=>{});audio=undefined}
}
function mustRest(){return g.b.isRaging||Fight13.warning(g)}
function windReel(){
 if(g.reel())sfx(g.b.lastGain===0?'strain':'reel',Math.floor(g.last/70))
}
function end(e,cause){
 if(ptr===null||e&&ptr!==e.pointerId)return
 ptr=null;act.classList.remove('pressed')
 if(kind!==g.phase)return
 if(kind==='retrieve')g.stop(cause)
 if(kind==='cast'){
  if(cause==='up'&&g.age>=120)g.launch()
  else{
   g.held=false;g.aim=0;g.power=.55
   if(cause==='up')showHoldHint()
  }
 }
 // A press begun in calm water must not count as a new pull when
 // the player lifts their finger in response to the stop signal.
 if(kind==='fight'&&!swiped&&cause==='up'&&(stopAtPress||!mustRest()))windReel()
 if(kind==='result'&&cause==='up'&&g.age>=950)g.reset()
}
act.onpointerdown=e=>{
 if(scout.open||ptr!==null||e.button!==0||overlayOpen()||!ready)return
 if(g.practice&&(!g.fightPractice||g.done)){
  if(!g.done&&g.phase==='bite')g.early=true
  if(!g.done&&g.phase==='hit')g.hook()
  return
 }
 e.preventDefault();ptr=e.pointerId;kind=g.phase;from=e.clientY;fromX=e.clientX;swiped=false;act.setPointerCapture(ptr);act.classList.add('pressed')
 audioStart()
 if(kind==='fight')stopAtPress=mustRest()
 if(kind==='cast'){requestArt('CastMid','Windup','Release');g.charge()}
 if(kind==='retrieve')g.slow()
 if(kind==='hit')g.hook()
}
act.onpointermove=e=>{
 if(ptr!==e.pointerId)return
 if(kind==='fight'){if(!swiped&&e.clientY-from>34){windReel();swiped=true}return}
 let r=act.getBoundingClientRect()
 if(kind==='cast'){
  const dx=e.clientX-fromX
  g.aim=cap(g.plan?Math.sign(dx)*Math.max(0,Math.abs(dx)-4)*.65:dx*.42,-18,18)
 }
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top-5||e.clientY>r.bottom)end(e,'cancel')
}
act.onpointerup=e=>end(e,'up')
act.onlostpointercapture=act.onpointercancel=e=>end(e,'cancel')
window.onblur=cancelGesture
document.onvisibilitychange=()=>{if(document.hidden)interruptGame()}
window.onresize=()=>{cancelGesture();fit()}
if(window.ResizeObserver)new ResizeObserver(()=>{
 fit()
 if(ready&&overlayOpen())render()
}).observe(canvas)
$('wait').onclick=()=>{if(ptr===null&&g.phase==='retrieve'&&g.age>=240)g._setRetrieveIdle()}
$('twitch').onclick=()=>{if(ptr===null&&g.phase==='retrieve'&&g.age>=240){const before=g.swirlAt;g._twitchRetrieve();if(g.swirlAt!==before)sfx('reel',2)}}
$('again').onclick=()=>{if(g.phase==='retrieve'){end(null,'cancel');g.finish(false,'手元に回収。狙う距離を変えてみよう')}}
mode.onclick=()=>{if(g.phase==='cast'&&!g.held)g.mode=g.mode==='A'?'B':'A'}
$('help').onclick=()=>{end(null,'cancel');$('close').textContent='釣りに戻る';dialog.showModal();dialog.querySelector('.guideBody').scrollTop=0}
$('close').onclick=()=>dialog.close()
canvas.onpointerdown=e=>{
 if(overlayOpen()||g.done||(e&&e.button!==0))return
 if(g.practice&&g.phase==='bite')g.early=true
 if(g.phase==='hit')g.hook()
}
let lastClick=-1,wasRaging=false,lastTug=0,rageCycle=-1,turnSlot=-1
function soundEvents(p,age,angry){
 if(g.fightPractice&&g.done)return
 if(prev!==p){
  if(p==='flight'){lastClick=-1;sfx('cast')}
  if(p==='retrieve'){turnSlot=-1;sfx('splash')}
  if(p==='bite')lastTug=0
  if(p==='hit')sfx('hit',biteProfile().hitSlot)
  if(p==='fight')sfx('hook')
  if(p==='result')sfx(g.win?'win':'lose')
  prev=p
 }
 if(p==='flight'&&age>165){
  const slot=Math.floor(g.castDist*camera(g,H).traveled/4)
  if(lastClick!==slot){lastClick=slot;sfx('click',slot)}
 }
 if(p==='retrieve'&&g.retrieveState.slowHeld){
  const turn=Math.floor((g.time.now-g.retrieveState.lastMoveDecisionAt)/230)
  if(turnSlot!==turn){turnSlot=turn;sfx('reel',turn)}
 }else turnSlot=-1
 if(p==='bite'){
  const {taps}=biteProfile()
  while(lastTug<taps.length&&age>=taps[lastTug].ms)sfx('nibble',taps[lastTug++].slot)
 }
 if(angry){
  const slot=Math.floor((g.time.now-g.b.nextRageAt)/732)
  if(!wasRaging||slot!==rageCycle){rageCycle=slot;sfx('rage',slot)}
 }else if(p==='fight'&&wasRaging)sfx('opening')
 wasRaging=!!angry
}
function render(){
 prepareSceneArt()
 updateScoutChrome()
 if(scout.open){Layers.scouting();paintScout();return {scout:true}}
 let p=g.phase,age=g.age,f=g.target,b=g.b,cast=p==='cast',ret=p==='retrieve',fight=p==='fight',angry=fight&&b.isRaging,soon=fight&&Fight13.warning(g),opening=fight&&!angry&&!b.rageOpeningUsed&&g.time.now<b.rageOpeningUntil,s=g.retrieveState
 soundEvents(p,age,angry)
 const meters=powerM(g.power),m=camera(g,H,$('gentle').checked)
 const zone=d=>d>=59?'沖の潮目':d>=33?'沖合':d>=18?'かけ上がり':'岸近く'
 let title='',tag='',step='',btn='',sub='',verb='',value=0
 const air=p==='flight',bite=p==='bite',hit=p==='hit',res=p==='result'
 if(cast){
  const status=Growth.stats(g.score,g.kit,g.plan?g.plan.d:meters)
  tag=(g.throws<999?'第 '+(g.throws+1)+' 投　':'')+(status.trial?'体験 ':'')+'Lv.'+status.level;step=zone(meters);title=meters+' m'
  sub=g.held?'指を左右にずらして方向を調整':'長押しして、狙う距離で離す'
  btn=g.held?'離す':'投げる';verb=g.held?'キャスト':'長押し';value=meters/72*100
  if(g.plan){
   const plan=g.plan,nominal=g.held?Aim6.preview(plan,g.age,g.aim):plan
   tag=(status.trial?'体験 ':'')+'Lv.'+status.level;step='ブレ ±'+status.radius.toFixed(2)+' m'
   title=nominal.d.toFixed(1)+' m';sub=g.held?'中央で離す ・ 左右で微調整':'長押しして中央で離す'
   const offset=g.held?Aim6.inputs(g.age,g.aim)[1]:0
   value=50+50*offset/.64
   if(g.held&&offset===0){
    if(g.aim===0){verb='狙いどき';sub='今、離すと中心付近へ'}
    else{verb='左右調整';sub='横に調整中 ・ 離して投げる'}
   }
  }
 }else if(air){
  tag='飛距離';step=zone(m.dist);title=Math.floor(m.dist)+' / '+meters+' m';value=m.traveled*100
 }else if(ret){
  tag=zone(m.dist);step=m.dist.toFixed(1)+' m'
  value=Math.max(...g.fishies.map(q=>q.interest))

  if(g.plan&&age<2200&&!s.slowHeld&&!s.decisionCount){
   title=g.deviation<=1?'狙いから1 m以内！':g.landedClose?'魚のそばに着水':'少し巻いて探ろう'
   if(g.deviation<=1)tag=g.landedClose?'魚のそば':'着水'
   sub='狙い '+g.plan.d.toFixed(1)+' m　ずれ '+missText(g.deviation)
  }else{
   const cue=Lure13.hint(g)||waterAdvice(g,value)
   title=cue.title;sub=cue.sub
  }
  btn='巻く';verb='長押し'
 }else if(bite){
  tag=zone(m.dist);step=m.dist.toFixed(1)+' m';title='ウキに注目';sub='赤い先が消えたら水面をタップ';btn='合わせる'
 }else if(hit){
  tag='本アタリ';title='竿を上げよう';sub='糸が張っている間に水面をタップ'
  btn='合わせる';verb='タップ';value=100-age*f.fishDef.stamina/12
 }else if(fight){
  tag=f.fishDef.name;step=m.dist.toFixed(1)+' m'
  title=angry?'暴れている！':soon?'そろそろ暴れる':opening?'今が巻きどき！':'岸へ寄せよう'
  sub='巻き取り '+Math.floor(b.reel)+'%　逃走 '+Math.floor(b.escape)+'%'
  btn=angry||soon?'STOP':'巻く';verb=angry||soon?'手を離す':'タップ'
  if(!angry&&b.lastOpeningSwipeAt>0&&g.time.now-b.lastOpeningSwipeAt<580)title='好機！　＋8%';value=b.reel
 }else{
  tag=g.throws<999?'第 '+g.throws+' 投':'釣果';step=meters+' m';title=g.win?'釣り上げ成功！':'次の一投へ'
  sub=g.reason;btn='もう一投'
  if(g.win){
   const s=Growth.stats(g.score,g.kit,60)
   const nextPort=Harbor.stage(g.score,g.kit)
   if(nextPort>Harbor.stage(g.score-1,g.kit))sub='Lv.'+s.earned+'　次の一投は「'+Harbor.names[nextPort]+'」'
   else if(g.grew&&s.earned===8)sub='釣り師 Lv.8　港の名人に到達！'
   else if(g.grew)sub='釣り師 Lv.'+s.earned+' に成長！'+(s.trial?'（体験中）':s.earned<=8?'　精度アップ':'')
   else if(s.next)sub='釣り師 Lv.'+s.earned+'　次のLvまであと'+s.next+'尾'
  }
  if(g.plan&&g.deviation<=1)tag='好投'
  if(g.plan)step=g.castDist.toFixed(1)+'m　ずれ '+missText(g.deviation)
 }
 const show=(el,str)=>{if(el.textContent!==str)el.textContent=str}
 const app=$('app')
 if(app.dataset.phase!==p)app.dataset.phase=p
 app.classList.toggle('aligned',!!(g.plan&&cast&&g.held&&value===50&&g.aim===0))
 app.classList.toggle('danger',!!(angry||soon))
 app.classList.toggle('opening',!!opening)
 app.classList.toggle('straining',!!(fight&&b.lastGain===0&&age-g.last<290))
 app.classList.toggle('watching',ret&&!s.slowHeld&&s.decisionCount>=2&&value>0&&!g.blocked)
 show($('state'),title);show($('note'),sub);show($('acttext'),btn);show($('verb'),verb)
 show(mode,g.mode==='A'?'A　待つ操作を区別':'B　指を離しても待つ');mode.disabled=!cast||g.held
 const turning=ret&&s.slowHeld,spin=fight&&g.last>=0?smooth((age-g.last)/228):turning?age/412:0
 $('spool').style.transform='rotate('+($('gentle').checked?0:360*spin)+'deg)'
 $('ringFill').style.strokeDashoffset=hit?100-cap(value,0,100):0
 const journalOK=(cast&&!g.held)||res
 $('journalButton').disabled=!journalOK
 $('resultOffset').hidden=!(res&&g.plan&&g.report)
 if(res&&g.plan&&g.report)show($('resultOffset'),directionText(g.report))
 const scene=Harbor.view(g)
 show($('sceneName'),g.spot===1?'灯台前':scene?Harbor.names[scene]:'愛南の港')
 show($('score'),String(g.score));show($('tag'),tag);show($('step'),step)
 $('again').hidden=$('alt').hidden=$('wait').hidden=$('twitch').hidden=!ret
 $('wait').disabled=$('twitch').disabled=ret&&age<240
 $('meter').hidden=res||bite;$('escape').hidden=!fight
 $('bar').style.width=cap(value,0,100)+'%'
 if(fight)$('runaway').style.width=cap(b.escape,0,100)+'%'
 setFocusHUD(p,cast&&g.held,res,show)
 app.classList.toggle('reading',bite||hit)
 $('patience').hidden=!bite||!detailed()
 act.hidden=air||bite&&detailed()||res&&age<950;act.disabled=air||bite||ret&&age<240||res&&age<950
 showDrill(show)
 showReturnPath(show)
 gestureHints()
 return paint()
}
let quietFrame=-1
function frame(t){
 const elapsed=Math.min(100,t-last)
 last=t
 if(!overlayOpen()&&!document.hidden&&!window.paused){
  let dt=elapsed
  while(dt>0){const step=Math.min(dt,16);g.step(step);dt-=step}
  // Keep both simulation and gestures on the display clock. Only the fully
  // idle harbor, stationary finder and settled results skip visual refreshes.
  const quiet=scout.open?!scout.drag:(g.phase==='cast'&&!g.held&&ptr===null)||(g.phase==='result'&&g.age>=1500)
  const slot=quiet?Math.floor(g.time.now*.03):-1
  if(!quiet||slot!==quietFrame)render()
  quietFrame=slot
 }
 requestAnimationFrame(frame)
}
wireScout()
wireGear()
wireBook()
wireMenu()
wireReturnPath()
startGame().catch(e=>{$('note').textContent='初期化エラー';console.error(e)})
