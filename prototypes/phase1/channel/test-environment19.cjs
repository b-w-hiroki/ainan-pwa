const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {Environment19:E}=vm.runInNewContext(fs.readFileSync(__dirname+'/environment19.js','utf8')+'\n;({Environment19})')
const unit=14
const make=(condition='calm',d=32,theta=0)=>({condition,phase:'retrieve',x:unit*d*Math.sin(theta),y:-unit*d*Math.cos(theta),angle:theta,sinA:Math.sin(theta),cosA:Math.cos(theta),driftCarry:0})
let n=0
for(const id of ['calm','cross','tide'])for(const d of [3,8,32,70,72])for(const theta of [-.2,0,.2]){
 const s=make(id,d,theta),before=[s.x,s.y]
 for(let j=0;j<1000;j++){
  E.drift(s,16,unit)
  const distance=Math.hypot(s.x,s.y)/unit
  assert(distance>=2.8-1e-9&&distance<=72+1e-9)
  assert(s.driftCarry<=E.maxCarry+1e-9)
  assert(Math.hypot(s.x-before[0],s.y-before[1])/unit<=E.maxCarry+1e-8)
  assert.equal(s.angle,theta)
  if(id!=='calm')assert(Math.abs(s.x/unit-distance*s.sinA)<1e-9&&Math.abs(s.y/unit+distance*s.cosA)<1e-9)
  n++
 }
 if(id==='calm')assert.deepEqual([s.x,s.y],before)
 else assert(s.driftCarry>0)
 s.drawX=s.x;s.drawY=s.y
 const heading=E.bearing(s,false,false)
 assert(Math.abs(heading-Math.atan2(s.x,-s.y))<1e-9)
 assert.equal(E.bearing(s,false,true),theta)
 for(const phase of ['bite','hit','fight','result','cast']){
  s.phase=phase;const prev=[s.x,s.y];E.drift(s,1000,unit);assert.deepEqual([s.x,s.y],prev)
 }
}
const s=make('cross');s.phase='cast'
assert(E.select(s,'tide')&&!E.select(s,'__proto__'))
s.held=true;assert(!E.select(s,'calm')&&s.condition==='tide')
s.held=false;s.practice='aji';assert(!E.select(s,'calm'));s.phase='retrieve'
const before=[s.x,s.y];E.drift(s,1000,unit);assert.deepEqual([s.x,s.y],before)
assert.equal(E.profile('__proto__'),E.profiles.calm)
console.log('Environment19',n,'motion samples, cap, actual bearing, cast bearing, stage guards, practice')
