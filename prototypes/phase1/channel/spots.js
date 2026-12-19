// World metres point east and offshore. The original jetty is (0,0).
// A different stance changes the origin and heading, never the shoal draw.
const Spots=(()=>{
 const names=['桟橋','灯台前']
 const origins=[{east:0,north:0,yaw:0},{east:4,north:1.5,yaw:-.115}]
 function local(east,north,spot){
  const a=origins[spot],x=east-a.east,y=north-a.north
  return [x*cos(a.yaw)-y*sin(a.yaw),x*sin(a.yaw)+y*cos(a.yaw)]
 }
 function world(p,spot){
  const a=origins[spot],angle=p.theta+a.yaw
  return [a.east+p.d*sin(angle),a.north+p.d*cos(angle)]
 }
 function fish(spot){
  return SHOALS.map(([north,east,i],id)=>{
   const [x,y]=local(east,north,spot)
   return {id,fishDef:FISH_LIST[i],x:x*UNIT,y:-y*UNIT,interest:0,state:'cruise'}
  })
 }
 // Keep a point outside the casting fan in sight. The player can move back
 // or pick a different wave. Never quietly commit a clamped replacement.
 function reachable(p){
  const q=Aim6.select(p.d,p.theta,p.rate)
  return Math.abs(q.d-p.d)<1e-9&&Math.abs(q.theta-p.theta)<1e-9
 }
 function convert(p,from,to){
  const [x,y]=local(...world(p,from),to)
  const q={d:Math.hypot(x,y),theta:Math.atan2(x,y),rate:p.rate}
  return reachable(q)?Aim6.select(q.d,q.theta,q.rate):q
 }
 return {names,local,world,fish,convert,reachable}
})()
