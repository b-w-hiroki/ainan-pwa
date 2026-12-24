// Opt-in, session-only sea conditions. Coordinates are the existing metre
// water plane; only retrieve drift changes, never the cast mark or the
// strike/battle window, save format, growth, or encounter random stream.
const Environment19=(()=>{
 const profiles=Object.freeze({
  calm:Object.freeze({name:'穏やか',hint:'今までと同じ海。ウキは流されません。',dx:0,dy:0,waves:1}),
  cross:Object.freeze({name:'横風',hint:'右へ流されます。魚の少し左に投げ、流れを見て誘います。',dx:.31,dy:0,waves:1.65}),
  tide:Object.freeze({name:'沖潮',hint:'沖へ流されます。魚の少し手前に投げ、巻きすぎずに待ちます。',dx:.045,dy:-.34,waves:1.27})
 })
 const profile=id=>Object.prototype.hasOwnProperty.call(profiles,id)?profiles[id]:profiles.calm
 const maxCarry=2.8
 function select(scene,id){
  if(scene.practice||scene.phase!=='cast'||scene.held||!Object.prototype.hasOwnProperty.call(profiles,id))return false
  scene.condition=id
  return true
 }
 function drift(scene,ms,unit){
  const p=profile(scene.condition)
  if(scene.phase!=='retrieve'||scene.practice||p===profiles.calm||!Number.isFinite(ms)||ms<=0)return
  const speed=Math.hypot(p.dx,p.dy),left=Math.max(0,maxCarry-(scene.driftCarry||0))
  const distance=Math.min(left,speed*ms/1000)
  if(!distance)return
  const x=scene.x+unit*p.dx*distance/speed,y=scene.y+unit*p.dy*distance/speed
  const r=Math.hypot(x,y),bound=Math.max(unit*2.8,Math.min(unit*72,r))
  if(r===0)return
  scene.driftCarry=(scene.driftCarry||0)+distance
  scene.x=x*bound/r;scene.y=y*bound/r
  // Subsequent winding follows the new line, rather than snapping the float
  // back to the original bearing. Keep scene.angle as the recorded cast.
  scene.sinA=x/r;scene.cosA=-y/r
 }
 function bearing(scene,cast,air){
  if(cast)return 0
  if(!air&&profile(scene.condition)!==profiles.calm&&scene.driftCarry>0&&Number.isFinite(scene.drawX)&&Number.isFinite(scene.drawY))
   return Math.atan2(scene.drawX,-scene.drawY)
  return scene.angle
 }
 // Predict six seconds of passive waiting from the centre of the mark.
 // Same 16 ms drift integrator and radial bounds; this does not move g.
 let memo=null,memoKey=''
 function forecast(plan,id){
  if(!plan||profile(id)===profiles.calm)return null
  const key=[plan.d,plan.theta,id].join(':')
  if(memoKey===key)return memo
  const x=plan.d*Math.sin(plan.theta),y=-plan.d*Math.cos(plan.theta)
  const ghost={phase:'retrieve',condition:id,x,y,driftCarry:0}
  for(let t=0;t<6000;t+=16)drift(ghost,Math.min(16,6000-t),1)
  memoKey=key
  memo=Object.freeze({d:Math.hypot(ghost.x,ghost.y),theta:Math.atan2(ghost.x,-ghost.y),
   metres:Math.hypot(ghost.x-x,ghost.y-y),seconds:6})
  return memo
 }
 return {profiles,profile,maxCarry,select,drift,bearing,forecast}
})()
