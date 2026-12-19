'use strict'
// Drive the same GameScene, battle rules and camera as the single-file game.
// This isolates elapsed game time; no hand, touchscreen or audio latency is measured.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const source=fs.readFileSync('AINAN-Channel.html','utf8').split('<script>')[1].split('</script>')[0]
const noop=()=>{},nodes={}
const ctx=new Proxy({},{get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='measureText'?()=>({width:40}):noop})
const el=id=>nodes[id]??={dataset:{},style:{},classList:{add:noop,toggle:noop,remove:noop},getContext:()=>ctx}
const box={document:{getElementById:el,querySelector:el,createElement:()=>({getContext:()=>ctx})},performance:{now:()=>0},window:{},Image:class{},requestAnimationFrame:noop}
vm.runInNewContext(source+`
 ready=true
 globalThis.api={g,tank,Fight13,Bites,takeMotion,fightMotion,camera,rodPose,battling,
  setRng:v=>{Math.random=()=>v}}
`,box)
const {g,tank,Fight13,Bites,takeMotion,fightMotion,camera,rodPose,battling,setRng}=box.api
const advance=ms=>{
 while(ms>0){const dt=Math.min(ms,10);g.step(dt);ms-=dt}
}
function start(fish,rng=.34,distance=40){
 setRng(rng)
 g.reset();g.charge();g.power=.15+(distance-8)/80;g.launch()
 advance(g.duration+340)
 g.target=g.fishies.find(f=>f.fishDef.id===fish)
 assert(g.target)
 g.phase='hit';g.age=310
 g.hook();assert.equal(g.phase,'fight')
}
const species=[['aji',1800],['tai',2000],['saba',1550]]
for(const [id,first] of species){
 start(id)
 assert.equal(g.b.nextRageAt-g.time.now,first)
 assert(g.reel());advance(219);assert(!g.reel());advance(1);assert(g.reel())
 advance(first-620-221)
 assert(!Fight13.warning(g));advance(1);assert(Fight13.warning(g))
 const drag=[]
 for(const delay of [320,319]){
  start(id)
  advance(first-delay);g.reel();advance(delay)
  const b=g.b
  assert(b.isRaging&&!Fight13.warning(g))
  assert.equal(b.braced,delay===320)
  advance(Math.ceil(b.rageEndAt-g.time.now))
  assert(!b.isRaging)
  drag.push(b.escape)
  const before=b.reel
  assert(g.reel());assert.equal(b.lastGain,8);assert.equal(b.reel,before+8)
  assert.equal(b.escape,drag.at(-1)-(delay===320?5.5:1.5))
  advance(220);g.reel();assert.equal(b.lastGain,5)
 }
 assert(drag[0]<drag[1])
 start(id);advance(first)
 const danger=g.b.escape
 g.reel();assert.equal(g.b.lastGain,0);assert.equal(g.b.escape,danger+20);assert(!g.b.braced)
 start(id);advance(first)
 advance(Math.ceil(g.b.rageEndAt-g.time.now))
 advance(g.target.fishDef.rageOpeningMs)
 g.reel();assert.equal(g.b.lastGain,5);assert(!g.bonus)
 console.log(id,'warning / brake / drag / opening OK, escape after first run, 320 vs 319 ms',drag.map(v=>v.toFixed(2)))
}
let runs=0,frames=0
for(const [id] of species)for(const rng of [0,.34,.9999])for(const distance of [8,72]){
 for(const strategy of ['brake','ordinary','spam','wait']){
  start(id,rng,distance)
  const interval=strategy==='spam'?220:250
  for(let step=0;step<1100&&g.phase==='fight';step++){
   if(strategy==='spam'||!g.b.isRaging&&(strategy==='ordinary'||strategy==='brake'&&!Fight13.warning(g)))g.reel()
   if(g.phase==='fight')advance(interval)
   assert(g.b.load>=0&&g.b.load<=1)
  }
  assert.equal(g.phase,'result')
  assert.equal(g.win,strategy==='ordinary'||strategy==='brake',id+' '+rng+' '+strategy)
  runs++
  if(!g.win)continue
  const saved=JSON.stringify(g.book)
  for(let a=0;a<=940;a+=20){
   for(const h of [166,390,680])for(const still of [false,true]){
    const t=g.time.now*.001,m=camera(g,h,still),age=g.endAge+g.age
    const mo=fightMotion(g,m,t,age,h,false)
    Fight13.land(g,mo,m,h)
    const po=rodPose(m,h,'fight',age,t,false,mo)
    const jaw=battling(mo.x,mo.y,t,age,h,false,g.target.fishDef,mo)
    assert(Math.abs(jaw.mouthY-mo.y)<tank.height/4&&Math.abs(jaw.mouthX-mo.x)<tank.width/4)
    assert(jaw.mouthX>0&&jaw.mouthX<390&&jaw.mouthY>0&&jaw.mouthY<h)
    assert([po.ty,po.tx,mo.depth,mo.tension].every(Number.isFinite))
    if(a===0)assert.equal(mo.clear,0)
    if(a>=400)assert.equal(mo.clear,1)
    frames++
   }
   advance(20)
  }
  assert.equal(JSON.stringify(g.book),saved)
 }
}
const path=age=>takeMotion(age,false,Bites.saba)
assert(path(260).dx>40&&path(665).dx<0&&path(1090).dx>50)
for(let a=0;a<1200;a+=10){
 const p=takeMotion(a,true,Bites.saba)
 assert(p.dx===0&&p.dy===0)
 if(a>=120)assert.equal(p.dip,64)
}
console.log('Fight outcomes',runs,'landing geometry samples',frames,'saba reversal / reduced motion OK')
