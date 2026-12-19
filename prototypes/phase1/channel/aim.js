// Coordinates are distance from the jetty in metres, heading in radians.
// The cast envelope is defined on a local (radial distance, arc length) plane.
const Aim6=(()=>{
 function size(d,rate){return d*rate}
 function select(d,theta,rate){return {d:cap(d,8,72),theta:cap(theta,-.205,.205),rate}}
 function point(p,u,v){
  const r=size(p.d,p.rate)/2
  return {d:cap(p.d+v*r,8,72),theta:p.theta+u*r/p.d}
 }
 function inputs(age,aim){
  const x=cap(aim/18,-1,1),v=-cos(pi*age/1000)
  // A small dwell on the centre gives a deliberate release roughly 160 ms of leeway.
  // Keep the centre window. Away from it the release matters even with excellent gear.
  const z=cap((Math.abs(v)-.25)/.75)
  const y=Math.sign(v)*(1-(1-z)**2.4)
  const k=.64/Math.max(1,Math.hypot(x,y))
  return [x*k,y*k]
 }
 function preview(p,age,aim){return point(p,...inputs(age,aim))}
 function sample(p,age,aim,rng=Math.random){
  const [x,y]=inputs(age,aim),r=.36*Math.sqrt(rng()),t=rng()*2*pi
  const u=x+r*cos(t),v=y+r*sin(t)
  return point(p,u,v)
 }
 function error(p,d,theta){
  return Math.hypot(d*cos(theta)-p.d*cos(p.theta),d*sin(theta)-p.d*sin(p.theta))
 }
 return {select,size,point,inputs,preview,sample,error}
})()
