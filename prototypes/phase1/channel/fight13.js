// Clocked by GameScene.step only. Rendering, pausing and frame rate do not
// roll extra fish decisions or change when the angler can take up slack.
const Fight13=(()=>{
 const firstRun={aji:1800,tai:2000,saba:1550}
 const warning=g=>!!g.b&&!g.b.isRaging&&g.b.nextRageAt-g.time.now<=620
 function start(g){
  const fish=g.target.fishDef,b=g.b=createBattleState(fish,{pullPower:1})
  b.nextRageAt=g.time.now+(firstRun[fish.id]||1800)
  b.load=.25
  b.lastGain=0
  b.braced=false
 }
 function reel(g){
  if(g.phase!=='fight'||g.age-g.last<220||g.done||(g.practice&&!g.fightPractice))return false
  const b=g.b
  g.last=g.age
  b.lastGain=applySwipe(b,b.isRaging,g.time.now)
  if(b.lastGain===0)b.braced=false
  if(b.lastGain===8){
   g.bonus=true
   if(b.braced)b.escape=Math.max(0,b.escape-4)
  }
  g.out(!b.lastGain)
  return true
 }
 function step(g,ms){
  const b=g.b,fish=g.target.fishDef,now=g.time.now
  tryExitRage(b,fish,now)
  if(tryEnterRage(b,fish,now)){
   // Judge the release at the scheduled start, even on a late animation frame.
   b.braced=g.age-g.last-(now-b.nextRageAt)>=320
  }
  // Progressive rod load: the heavy head shake takes longer to recover.
  const load=b.isRaging?(b.braced?.74:1):warning(g)?.46:0
  const tau=load>b.load?90:fish.id==='tai'?205:126
  b.load+=(load-b.load)*(1-Math.exp(-ms/tau))
  g.tick+=ms
  if(g.tick>=200){
   g.tick-=200
   // Let the drag give some line. A well-timed stop absorbs more of the
   // surge. A mistimed wind still incurs the full immediate +20 penalty.
   const scale=b.braced?.52:.73
   tickBattle(b,b.isRaging?{...fish,resistanceStrength:fish.resistanceStrength*scale}:fish)
   // A small fish can otherwise recover its whole escape gauge in a
   // quiet stretch, leaving an unattended fight stuck at an empty spool.
   if(b.reel<=0)b.escape=100
   g.out(false)
  }
 }
 // The catch is already resolved and saved. Carry the existing hooked fish
 // up from the water and towards the rod as the real camera returns to shore.
 function land(g,mo,m,h){
  const a=g.age,soft=m.still?.42:1,raise=smooth((a-35)/365)
  const swing=sin(pi*cap((a-70)/520)),tilt=raise*soft
  const size=mix(.79,1,cap(h/490))
  mo.landAge=a
  mo.clear=raise
  mo.tail+=soft*.15*sin(a*.027)*swing
  mo.fishScale=mix(mo.fishScale,.74*size,raise)
  mo.depth=mix(mo.depth,-(.53+soft*.51),raise)
  mo.angle=mix(mo.angle,.28+soft*.35,raise)+soft*.15*swing
  mo.pull=mix(mo.pull,.95,raise)
  mo.tension=mix(mo.tension,.73,raise)
  mo.burst=cap(mo.burst+.65*swing*soft)
  mo.x=mix(mo.x,202+32*(1-m.fade),raise)-8*tilt*swing
  mo.y=mix(mo.y,h*(.53+.15*(1-m.fade)),raise)
 }
 return {warning,start,reel,step,land}
})()
