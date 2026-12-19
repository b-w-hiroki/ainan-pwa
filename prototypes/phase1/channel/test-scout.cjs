// Run with Node after python build.py. Exercises the delivered game's own code.
// Browser layout, touch ergonomics and artwork are tested separately.
'use strict'
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const path = require('node:path')
const html = fs.readFileSync(path.join(__dirname, 'AINAN-Channel.html'), 'utf8')
const script = html.split('<script>')[1].split('</script>')[0]
const noop = () => {}
const nodes = new Map()
const gradient = () => ({addColorStop: noop})
const context2D = new Proxy({
  createLinearGradient: gradient, createRadialGradient: gradient,
  measureText: text => ({width: String(text).length * 8})
}, {get: (obj,key) => obj[key] ?? noop})
function el(id) {
  if (!nodes.has(id)) nodes.set(id, {
    dataset: {}, style: {setProperty:noop}, classList: {add:noop,remove:noop,toggle:noop},
    clientWidth:390, clientHeight:844, getContext: () => context2D,
    getBoundingClientRect: () => ({x:0,y:0,left:0,top:0,right:390,bottom:844,width:390,height:844}),
    setPointerCapture:noop, releasePointerCapture:noop,
    setAttribute:noop, addEventListener:noop, querySelector: el, querySelectorAll: () => []
  })
  return nodes.get(id)
}
const context = {
  window:{addEventListener:noop}, performance:{now:()=>0}, Image:class{}, requestAnimationFrame:noop,
  document:{createElement:()=>el(Symbol()),getElementById:el,querySelector:el,
            querySelectorAll:()=>[],addEventListener:noop}
}
vm.runInNewContext(script + `
  ;ready = true
  globalThis.api = {Aim6, Growth, g, UNIT, camera, SHOALS, Spots, atFish, seed: fn => { Math.random = fn }}
`, context)
const {Aim6, Growth, g, UNIT, camera, SHOALS, Spots, atFish, seed} = context.api
const eps = 1e-8
const close = (a,b) => assert(Math.abs(a-b) < eps, 'expected '+b+', got '+a)
// One water plane shared between the jetty and lighthouse.
seed(()=>{throw Error('changing stance rerolled the world')})
const jetty=Spots.fish(0),beacon=Spots.fish(1)
assert.equal(jetty.length,6)
assert.equal(jetty[5].fishDef.id,'saba')
assert(atFish(jetty[0]).theta>0&&atFish(beacon[0]).theta<0)
for(const [index,[north,east]] of SHOALS.entries()){
 const a=atFish(jetty[index]),b=atFish(beacon[index])
 assert(Spots.reachable(a)&&Spots.reachable(b))
 assert.equal(jetty[index].fishDef,beacon[index].fishDef)
 const [x,y]=Spots.world(b,1)
 close(x,east);close(y,north)
 const back=Spots.convert(b,1,0)
 close(Aim6.error(a,back.d,back.theta),0)
}
let inFan=0,outside=0
for(const from of [0,1])for(let d=8;d<=72;d++)for(let j=-20;j<=20;j++){
 const p={d,theta:.205*j/20,rate:.15}
 const q=Spots.convert(p,from,1-from)
 const reverse=Spots.convert(q,1-from,from)
 close(p.d,reverse.d);close(p.theta,reverse.theta);close(p.rate,reverse.rate)
 if(Spots.reachable(q))inFan++
 else outside++
}
assert(inFan>0&&outside>0)
console.log('Stance round trips',inFan+outside,'reachable',inFan,'out of reach',outside)
seed(()=>.34)
// Keep the old 17/10/4% envelopes and add the starting 15% carbon rod.
const upgraded = {...Growth.fresh(),rod:2,levels:[1,1,5],cap:true,bag:true}
const loadouts = new Map([
  [.17,{...Growth.fresh(),rod:0}],
  [.15,Growth.fresh()],
  [.10,upgraded],
  [.04,{...upgraded,trial:true}]
])
const rates = [...loadouts.keys()]
const angles = [-.205,0,.205]
const timings = [0,140,500,930,1500,2000,2711]
const offsets = [-18,0,18]
const rng = initial => {
  let n=initial
  return () => ((n = (Math.imul(n,1664525)+1013904223) >>> 0) / 4294967296)
}
// The yellow area is parameterised in distance and signed arc length at target range.
function error(plan,result) {
  return Math.hypot(result.d-plan.d,(result.theta-plan.theta)*plan.d)
}
function checkArea(plan,result) {
  assert(result.d >= 8 && result.d <= 72)
  const r = plan.rate * plan.d / 2
  const deviation = error(plan,result)
  assert(deviation <= r + eps, 'outside target '+JSON.stringify({plan,result,r,deviation}))
  return deviation
}
for (const rate of rates) for (const sign of [-1,1]) {
  const plan=Aim6.select(40+sign*60,sign,rate)
  close(plan.d, sign>0 ? 72 : 8)
  close(plan.theta,sign*.205)
  close(plan.rate,rate)
}
let outlines=0, previews=0, samples=0
for (let d=8;d<=72;d++) for (const theta of angles) for (const rate of rates) {
  const p = {d,theta,rate}
  close(Aim6.size(d,rate),d*rate)
  close(checkArea(p,Aim6.point(p,0,0)),0)
  for (let i=0;i<24;i++) {
    const a=i*Math.PI/12, x=Math.cos(a), y=Math.sin(a)
    const edge=Aim6.point(p,x,y)
    checkArea(p,edge)
    close(edge.theta,theta+x*rate/2)
    // Either the point reaches the nominal outline, or the near/far cutoff.
    if (edge.d>8 && edge.d<72) close(error(p,edge),rate*d/2)
    outlines++
  }
  for (const age of timings) for (const aim of offsets) {
    const planned=Aim6.preview(p,age,aim)
    const radius=rate*d/2
    assert(checkArea(p,planned) <= .64*radius+eps)
    previews++
    for (const rand of [()=>0,()=>1-Number.EPSILON,rng(previews)]) {
      const actual=Aim6.sample(p,age,aim,rand)
      checkArea(p,actual)
      const jitter=Math.hypot(actual.d-planned.d,(actual.theta-planned.theta)*d)
      assert(jitter <= .36*radius+eps)
      samples++
    }
  }
}
console.log('Area bounds at 8..72 m, including both bearing limits', {outlines,previews,samples})
// Make the same throw with the same random tape for each angler. Do not replace
// the geometric bound with a tolerance inferred from empirical results.
const sums=rates.map(()=>0)
let sets=0
for (const d of [12,40,60]) for (const theta of angles) for (const age of timings)
for (const aim of offsets) for (let j=1;j<=16;j++) {
  const distances=rates.map((rate,index) => {
    const plan={d,theta,rate}, q=Aim6.sample(plan,age,aim,rng(j*16967))
    const delta=checkArea(plan,q)
    sums[index]+=delta*delta
    return delta
  })
  for (let i=1;i<rates.length;i++) assert(distances[i-1]+eps >= distances[i])
  sets++
}
for (let i=1;i<rates.length;i++) assert(sums[i-1]>sums[i] && sums[i]>0)
console.log('Matched throw sets',sets,'rates',rates,'RMS in polar chart metres',sums.map(s=>+(Math.sqrt(s/sets)).toFixed(4)))
for (const rate of rates) {
  const p={d:60,theta:0,rate}
  const left=Aim6.preview(p,500,-18),right=Aim6.preview(p,500,18)
  assert(left.theta < 0 && right.theta > 0)
  assert(new Set(timings.map(age=>Aim6.preview(p,age,0).d.toFixed(5))).size>1)
  const rand=rng(281), positions=new Set()
  for (let i=0;i<256;i++) {
    const hit=Aim6.sample(p,500,0,rand)
    positions.add(hit.theta.toFixed(6)+','+hit.d.toFixed(6))
  }
  assert(positions.size>1)
  console.log('60 m, spread rate',rate,'diameter',Aim6.size(60,rate).toFixed(1),'m, distinct outcomes',positions.size,'of 256')
}
function advance(ms) {
  while (ms>0) {
    const dt=Math.min(10,ms)
    g.step(dt)
    ms-=dt
  }
}
function launch(plan,age,aim) {
  g.kit=Growth.copy(loadouts.get(plan.rate))
  g.plan=Aim6.select(plan.d,plan.theta,plan.rate)
  g.reset()
  close(g.plan.rate,plan.rate)
  g.charge()
  g.aim=aim
  advance(age)
  seed(()=>.34)
  const predicted=Aim6.sample(plan,age,aim,()=>.34)
  g.launch()
  assert.equal(g.phase,'flight')
  close(g.castDist,predicted.d)
  close(g.angle,predicted.theta)
  close(g.x/UNIT,g.castDist*Math.sin(g.angle))
  close(-g.y/UNIT,g.castDist*Math.cos(g.angle))
  close(g.lastMark.d,g.castDist)
  close(g.lastMark.theta,g.angle)
  // The readout uses Euclidean distance on the water, unlike the polar envelope.
  close(g.deviation,Math.hypot(
    g.x/UNIT-plan.d*Math.sin(plan.theta),
    -g.y/UNIT-plan.d*Math.cos(plan.theta)
  ))
  checkArea(plan,{d:g.castDist,theta:g.angle})
  advance(g.duration)
  assert.equal(g.phase,'retrieve')
}
let plans=0,cameraChecks=0
for (const d of [8,12,40,60,69,72]) for (const theta of angles) for (const rate of rates)
for (const [age,aim] of [[0,0],[500,-18],[1500,18]]) {
  launch({d,theta,rate},age,aim)
  plans++
  for (const h of [425,680,790]) for (const still of [true,false]) {
    const m=camera(g,h,still)
    close(m.dist,g.castDist)
    close(m.fx,195);close(m.fy,h*.5)
    const xy=m.project(g.x/UNIT,-g.y/UNIT)
    close(xy[0],m.fx);close(xy[1],m.fy)
    cameraChecks++
  }
}
console.log('Guided casts entering retrieve',plans,'landing projections',cameraChecks)
for (const [index,id] of [[0,'aji'],[4,'tai']]) {
  const [depth,side]=SHOALS[index]
  const plan={d:Math.hypot(depth,side),theta:Math.atan2(side,depth),rate:.04}
  launch(plan,500,0)
  const actual=g.castDist
  advance(300)
  g.slow();advance(500);g.stop('up')
  assert.equal(g.retrieveState.decisionCount,2)
  for (let i=0;i<1000 && g.phase==='retrieve';i++) advance(10)
  assert.equal(g.phase,'bite')
  assert.equal(g.target.id,index)
  assert.equal(g.target.fishDef.id,id)
  advance(1250)
  assert.equal(g.phase,'hit')
  g.hook()
  assert.equal(g.phase,'fight')
  for (let i=0;i<120 && g.phase==='fight';i++) {
    if (!g.b.isRaging) g.reel()
    advance(250)
  }
  assert(g.win)
  g.reset()
  close(g.plan.d,plan.d);close(g.plan.theta,plan.theta);close(g.plan.rate,plan.rate)
  console.log('Guided bite, hook, catch and target retained',id,actual.toFixed(2),'m')
}
// Remove a pin and use the original full-range cast again.
g.plan=null
for (const [age,d] of [[0,40],[500,72],[1500,8]]) {
  g.reset();g.charge();advance(age);g.launch()
  close(g.castDist,d);close(g.angle,0)
  assert.equal(g.lastMark,null)
  assert.equal(g.deviation,null)
}
console.log('Free cast restored at 8, 40 and 72 m')
