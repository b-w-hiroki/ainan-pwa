// Distances are metres on a water plane. The inherited bite rules use 14 units/metre.
const UNIT=14
const castM=p=>8+64*clamp((p-.15)/.8,0,1)
const NOTICE_M=7.4
const SHOALS=[[12,1,0],[26,-2,0],[40,3,1],[54,-3.8,0],[69,2,1]]
class GameScene{
 constructor(){this.time={now:1};this.mode='B';this.plan=null;this.lastMark=null;const saved=Journal.load()
  this.book=saved.book;this.kit=saved.kit;this.saveStatus=saved.status
  this.score=this.book.tai+this.book.aji;this.throws=this.book.throws;this.reset()}
 reset(){
  this.grew=false;this.report=null;this.deviation=null;this.castDist=0;this.warnUntil=0
  if(this.score>=21)this.kit.trial=false
  if(this.plan)this.plan.rate=Growth.stats(this.score,this.kit,this.plan.d).rate
  this.aim=0;this.b=null;this.drawReel=48;this.drawX=this.drawY=undefined
  this.phase='cast';this.power=.55;this.age=0;this.held=false;this.blocked=false;this.win=false;this.reason='';this.bonus=false;this.target=null;this.retrieveState=null;this.reaction='';this.flightAge=0
  this.fishies=SHOALS.map(([d,x,i],id)=>({id,fishDef:FISH_LIST[i],x:x*UNIT,y:-d*UNIT,interest:0,state:'cruise'}))
 }
 _setRetrievePlayerPose(){}
 _enterRetrieve(){this.phase='retrieve';this.age=0;this.tick=0;this.retrieveState={action:'idle',slowHeld:false,appeal:.35,twitchUntil:0}}
 _twitchRetrieve(){
  const s=this.retrieveState;if(this.time.now<s.twitchUntil)return
  s.action='twitch';s.twitchUntil=this.time.now+320;s.appeal=Math.min(1,s.appeal+.18)
  this.move(30);this.swirlAt=this.time.now
 }
 move(d){
  const remain=Math.max(0,Math.hypot(this.x,this.y)-d)
  this.x=this.sinA*remain;this.y=-this.cosA*remain
  if(remain<UNIT*2.8)this.finish(false,'手元まで回収。魚のそばで止めよう')
 }
 _beginRetrieveBite(f){this.target=f;this.phase='bite';this.age=0;this.retrieveState.slowHeld=false}
 finish(win,why){
  if(this.phase==='result')return
  this.endAge=this.age;this.fromPhase=this.phase;this.phase='result';this.age=0;this.win=win;this.reason=why
  if(win){this.score++;this.grew=this.score%3===0}
  if(this.castDist>=8&&(!win||this.target)){
   this.report=castReport(this)
   Journal.add(this.book,this.report)
   this.saveStatus=Journal.save(this.book,this.kit)
  }
 }
 charge(){if(this.phase==='cast'){this.held=true;this.power=oscillatePower(0);this.age=0}}
 launch(){
  if(!this.held)return
  this.chargeMs=this.age // Preserve the starting wrist position for a short cast.
  this.held=false;this.throws++;this.phase='flight';this.age=0
  if(this.plan){
   const point=Aim6.sample(this.plan,this.chargeMs,this.aim)
   this.castDist=point.d;this.angle=point.theta
   this.power=.15+(point.d-8)/80
   this.deviation=Aim6.error(this.plan,point.d,point.theta)
   this.lastMark=point
  }else{this.castDist=castM(this.power);this.angle=this.aim*.006;this.deviation=null;this.lastMark=null}
  this.sinA=Math.sin(this.angle);this.cosA=Math.cos(this.angle)
  this.x=this.sinA*this.castDist*UNIT;this.y=-this.cosA*this.castDist*UNIT
  this.landedClose=this.fishies.some(f=>Math.hypot(this.x-f.x,this.y-f.y)<=3.8*UNIT)
  this.drawX=this.launchX=this.x;this.drawY=this.launchY=this.y
  this.duration=158+Math.round(640+175*Math.sqrt(this.castDist))
  this.swirlAt=-10000
 }
 stop(cause){if(this.phase!=='retrieve')return;if(this.mode==='A')this._stopSlowRetrieve();else release(this,{cause,owner:true,moved:this.y>this.startY})}
 slow(){if(this.phase==='retrieve'&&this.age>=240){this.startY=this.y;this._startSlowRetrieve()}}
 hook(){if(this.phase!=='hit')return;this.strikeAge=this.age;this.phase='fight';this.age=0;this.tick=0;this.last=-500;this.b=createBattleState(this.target.fishDef,{pullPower:1});this.b.nextRageAt=this.time.now+1800}
 reel(){if(this.phase!=='fight'||this.age-this.last<220)return false;this.last=this.age;let v=applySwipe(this.b,this.b.isRaging,this.time.now);if(v===8)this.bonus=true;this.out(v===0);return true}
 out(bad){let o=battleOutcome(this.b);if(o)this.finish(o==='caught',o==='caught'?(this.bonus?'暴れた直後の一巻きが効いた！':'最後まで巻き切った！'):bad?'暴れている間に巻いた。次は待とう':'魚に走られた。静かな間に巻こう')}
 step(ms){
  if(this.drawX!==undefined){
   const follow=1-Math.exp(-ms/102)
   this.drawX+=(this.x-this.drawX)*follow;this.drawY+=(this.y-this.drawY)*follow
   if(this.b)this.drawReel+=(this.b.reel-this.drawReel)*(1-Math.exp(-ms/230))
  }
  this.time.now+=ms;this.age+=ms;let now=this.time.now,s=this.retrieveState
  if(this.phase==='cast'&&this.held)this.power=oscillatePower(this.age)
  else if(this.phase==='flight'&&this.age>=this.duration)this._enterRetrieve()
  else if(this.phase==='retrieve'){
   if(s.action==='twitch'&&now>s.twitchUntil-70)s.action='idle'
   if(s.slowHeld){this.move(ms*.054);s.appeal+=(.55-s.appeal)*ms*.0035}
   else s.appeal=Math.max(.12,s.appeal-ms*.000025)
   if(this.phase!=='retrieve')return
   for(let f of this.fishies){
    let d=Math.hypot(this.x-f.x,this.y-f.y)
    if(d>14&&f.interest>=20&&!f.spooked){let v=Math.min(1,f.fishDef.retrieve.followSpeed*ms/1000/d);f.x+=(this.x-f.x)*v;f.y+=(this.y-f.y)*v}
   }
   this.tick+=ms;if(this.tick>=150){this.tick-=150;this.blocked=false
    for(let f of this.fishies){
     let d=Math.hypot(this.x-f.x,this.y-f.y)
     // A cruising fish needs a nearby lure before the inherited follow logic takes over.
     const visible=d<=NOTICE_M*UNIT||f.interest>=20
     updateFishInterest(f,{distance:visible?d:Infinity,action:s.action,appeal:s.appeal,baitType:'worm',env:{}})
     if(f.spooked&&visible)this.warnUntil=now+1050
     if(f.state==='biteReady'&&d<=48){this.blocked=s.decisionCount<2;this._beginRetrieveBite(f);break}
    }}
  }else if(this.phase==='bite'&&this.age>=1250){this.phase='hit';this.age=0}
  else if(this.phase==='hit'&&this.age>=Math.round(1200/this.target.fishDef.stamina))this.finish(false,'合わせが遅れた。次はウキが沈んだらタップ')
  else if(this.phase==='fight'){
   let f=this.target.fishDef;tryExitRage(this.b,f,now);tryEnterRage(this.b,f,now)
   this.tick+=ms;if(this.tick>=200){this.tick-=200;tickBattle(this.b,f);this.out(false)}
  }
 }
}
///METHODS
installVerticalSliceAgency(GameScene)
