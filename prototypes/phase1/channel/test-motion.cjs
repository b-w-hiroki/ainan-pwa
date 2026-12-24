'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},nodes={}
let el=id=>nodes[id]??={dataset:{},style:{},classList:{toggle:noop,add:noop,remove:noop},getContext:()=>new Proxy({},{get:(_,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop:noop}):k==='measureText'?()=>({width:40}):noop}),setPointerCapture:noop,getBoundingClientRect:()=>({left:0,right:400,top:0,bottom:800})}
const source=fs.readFileSync('AINAN-Channel.html','utf8').split('<script>')[1].split('</script>')[0]
const context={document:{createElement:()=>el('buffer'),querySelector:el,getElementById:el},window:{},performance:{now:()=>0},Image:class{},requestAnimationFrame:noop}
vm.runInNewContext(source+`;Math.random=()=>.34;ready=true;globalThis.api={g,camera,rodPose,castBodyTurn,bodyGrip,swim18,Bites,biteMotion,takeMotion,battling,fightMotion,sounds,soundEvents,sfx,windReel,paint,render,
 tapSfx:fn=>{sfx=fn}, useRealSfx:()=>{sfx=globalThis.api.sfx}, setAudio:v=>{audio=v}, setHeight:h=>{H=h;viewHeight=h/.82}}`,context)
const {g,camera,rodPose,Bites,biteMotion,takeMotion,battling,fightMotion,sounds,soundEvents,windReel,paint,render}=context.api
const launch=(d,aim=0)=>{g.reset();g.charge();g.aim=aim;g.power=.15+(d-8)/80;g.launch()}
const advance=ms=>{while(ms>0){const s=Math.min(ms,10);g.step(s);ms-=s}}
const ok=(...nums)=>{assert(nums.every(Number.isFinite))}
let paths=0,err=0
for(let h of [425,540,680,790])for(let still of [false,true])for(let aim of [-18,0,18])for(let d of [8,40,72]){
 launch(d,aim)
 for(let j=0;j<=158;j++){
  g.age=j
  const m=camera(g,h,still),p=rodPose(m,h,'flight',j,j*.001,false,null)
  ok(p.hx,p.hy,p.tx,p.ty,p.bx,p.by,p.floatX,p.floatY)
  assert(p.floatX>=0&&p.floatX<390)
  if(j===158)err=Math.max(err,Math.hypot(p.floatX-m.fx,p.floatY-m.fy))
 }
 paths++
}
assert(err<1e-8);console.log('Release vs camera',paths,'paths, maximum discrepancy',err)
let maxStep=0,maxJump=0,bridges=0
for(let h of [425,540,680,790])for(let still of [false,true])for(let ms of [0,1,48,49,70,111,112,130,214,215,500,1500]){
 g.reset();g.charge();let prev
 const pose=()=>rodPose(camera(g,h,still),h,g.phase,g.age,g.time.now/1000,false,null)
 const dist=(a,b)=>Math.hypot(a.floatX-b.floatX,a.floatY-b.floatY)
 for(let j=0;j<=ms;j++){
  if(j)advance(1)
  const b=pose()
  if(prev)maxStep=Math.max(maxStep,dist(prev,b))
  prev=b
 }
 g.launch();maxJump=Math.max(maxJump,dist(prev,pose()))
 for(let j=0;j<=158;j++){
  if(j)advance(1)
  const b=pose()
  maxStep=Math.max(maxStep,dist(prev,b));prev=b
 }
 bridges++
}
console.log('Short to full windup',bridges,'cases, release jump',maxJump,'max per 1 ms',maxStep)
assert(maxJump<1e-8&&maxStep<4)
for(const [fish,expected] of [['aji',[[184,10],[443,14],[772,18]]],['tai',[[554,28]]],['saba',[[267,12],[555,20]]]]){
 const profile=Bites[fish],peaks=[]
 const dip=i=>biteMotion(i,profile).dip
 for(let i=1;i<1250;i++)if(dip(i)>0&&dip(i)>dip(i-1)&&dip(i)>=dip(i+1))peaks.push([i,dip(i)])
 assert.deepEqual(peaks,expected)
 assert.equal(dip(1250),0)
 const wake=takeMotion(912,false,profile)
 assert(fish==='aji'?wake.dx>50:fish==='saba'?wake.dx>15:wake.dx<5)
 assert.equal(takeMotion(912,true,profile).dx,0)
 for(const still of [true,false])assert.equal(takeMotion(132,still,profile).dip,64)
 console.log(fish,'dips [ms, logical px]',peaks,'wake offset',wake.dx)
}
let n=0,largest=[0,0],bound=[390,0]
for(let h of [425,540,680,790])for(let still of [false,true])for(let fish of [0,4])for(let d of [8,40,72]){
 launch(d);advance(g.duration+290)
 g.target=g.fishies[fish];g.phase='hit';g.hook()
 const def=g.target.fishDef
 for(let duration of def.rageDuration||[2000,4000]){
  g.age=0;g.last=-500;let last
  g.b.nextRageAt=g.time.now+1800;g.b.rageEndAt=g.b.nextRageAt+duration
  for(let j=0;j<=duration+1800;j+=16){
   g.age=j;g.time.now+=16
   const angry=g.time.now>=g.b.nextRageAt
   g.b.isRaging=angry
   const m=camera(g,h,still),mo=fightMotion(g,m,g.time.now*.001,j,h,angry)
   const body=battling(mo.x,mo.y,g.time.now*.001,j,h,angry,def,mo)
   ok(mo.x,mo.y,mo.angle,mo.tail,mo.tension,mo.pull,mo.burst,body.mouthX,body.mouthY)
   assert(mo.x>60&&mo.x<330&&mo.y>h*.25&&mo.y<h*.75)
   assert(body.mouthX>0&&body.mouthX<390&&body.mouthY>0&&body.mouthY<h)
   assert(mo.tension>=0&&mo.tension<=1)
   if(last)largest[+still]=Math.max(largest[+still],Math.hypot(last.x-mo.x,last.y-mo.y))
   bound=[Math.min(bound[0],mo.x),Math.max(bound[1],mo.x)];last=mo;n++
  }
 }
}
assert(largest[0]<11&&largest[1]<6);console.log('Fish motion',n,'samples, x bounds',bound,'max delta per 16ms [standard, reduced]',largest)
let voices=0
for(const [index,slots,hit] of [[0,[0,1,2],0],[4,[3],1],[5,[4,5],2]]){
 g.target=g.fishies[index]
 const cues=[]
 context.api.tapSfx((name,d=0)=>cues.push([name,d]))
 for(let u=-680;u<1250;u+=97){soundEvents('bite',u,false);soundEvents('bite',u,false)}
 soundEvents('hit',12,false);soundEvents('hit',91,false);soundEvents('fight',0,false)
 assert.deepEqual(cues,[...slots.map(d=>['nibble',d]),['hit',hit],['hook',0]])
}
context.api.useRealSfx()
const names=['cast','click','splash','nibble','hit','hook','reel','rage','opening','win','lose']
const fake={createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),createBufferSource:()=>({connect:noop,start:()=>voices++}),close(){return Promise.resolve()}}
context.api.setAudio(fake)
for(const name of names){
 const a=sounds.render(name,0),b=sounds.render(name,0)
 assert(a.length>0&&a.every((v,i)=>Number.isFinite(v)&&v===b[i]&&Math.abs(v)<.85))
 assert(a.some(x=>Math.abs(x)>.05))
 context.api.sfx(name,0)
}
assert.equal(voices,11)
nodes.sounding.checked=false;nodes.sounding.onchange()
context.api.sfx('hit');assert.equal(voices,11)
console.log('Audio: 11 deterministic signals, mock playback, mute, no duplicate pre-bite/hit on 97ms frames')
for(let d of [8,72])for(let relaxed of [false,true]){
 context.api.setHeight(680);el('gentle').checked=relaxed
 launch(d);advance(g.duration+340);g.slow();advance(500);g.stop('up')
 let i=0;while(g.phase!=='hit'&&i++<1000)advance(10)
 assert.equal(g.phase,'hit');g.hook()
 for(let j=0;j<150&&g.phase==='fight';j++){if(!g.b.isRaging)windReel();advance(250)}
 assert(g.win)
 for(let j=0;j<1040;j+=16){const shot=paint();ok(shot.x,shot.y);advance(16)}
}
console.log('Winning transition: 8m and 72m, normal and reduced')

// Sample close, transitional and distant casts at multiple points in the
// real strike window. Motion and reduced-motion modes must agree at hook.
let handoffs=0,tipError=0
for(const h of [180,425,680,790])for(const still of [false,true])
 for(const aim of [-18,0,18])for(const d of [8,10,12,14,16,25,40,72])
 for(const a of [0,90,180,540,920]){
  launch(d,aim);advance(g.duration+640)
  g.target=g.fishies[d<20?0:4];g.phase='hit';g.age=a
  const t=g.time.now*.001,m=camera(g,h,still),loaded=rodPose(m,h,'hit',a,t,false,null)
  assert(loaded.tx>0&&loaded.tx<390&&loaded.ty>0&&loaded.ty<h)
  g.hook()
  const start=camera(g,h,still),mo=fightMotion(g,start,t,0,h,false)
  const lift=rodPose(start,h,g.phase,g.age,t,false,mo)
  tipError=Math.max(tipError,Math.hypot(loaded.tx-lift.tx,loaded.ty-lift.ty))
  handoffs++
 }
assert(tipError<1e-6)
console.log('Tip position across hook',handoffs,'cases, maximum discrepancy',tipError)

// The sprite and grip use a common rigid transform, and the seated pivot
// stays still. The tip comparisons above cover unchanged release and hook.
const {castBodyTurn,bodyGrip}=context.api
let bodySamples=0,largestTilt=0
for(const still of [false,true])for(const h of [180,425,680,790])for(const held of [49,112,215,500,1500]){
 g.reset();g.charge();advance(held)
 const m=camera(g,h,still),heldPose=rodPose(m,h,'cast',g.age,g.time.now*.001,false,null)
 g.launch()
 const release=rodPose(m,h,'flight',0,g.time.now*.001,false,null)
 assert.equal(heldPose.bodyTurn,release.bodyTurn)
 for(let age=0;age<158;age++){
  const po=rodPose(m,h,'flight',age,g.time.now*.001+age*.001,false,null)
  const wrists={Idle:[206,197],Windup:[84,145],CastMid:[236,165],Release:[286,153]}
  const [wx,wy]=wrists[po.pose]
  const x=po.ox+wx*po.k,y=po.oy+wy*po.k
  const [px,py]=bodyGrip(x,y,po.rootX,po.rootY,po.bodyTurn)
  assert(Math.hypot(m.X(px)-po.hx,m.Y(py)-po.hy)<1e-8)
  assert(Math.abs(Math.hypot(px-po.rootX,py-po.rootY)-Math.hypot(x-po.rootX,y-po.rootY))<1e-8)
  const pivot=bodyGrip(po.rootX,po.rootY,po.rootX,po.rootY,po.bodyTurn)
  assert(pivot[0]===po.rootX&&pivot[1]===po.rootY)
  assert(Math.abs(po.bodyTurn)<(still?.035:.1))
  largestTilt=Math.max(largestTilt,Math.abs(po.bodyTurn));bodySamples++
 }
}
assert.equal(castBodyTurn(1,1,false),0.075*Math.sin(Math.PI)**2)
console.log('Body17',bodySamples,'grip/pivot samples, max radians',largestTilt)

const {swim18}=context.api
let swimSamples=0
const profiles=['tai','aji','saba'].map(id=>swim18(id,1))
assert(profiles[0].depth>profiles[1].depth&&profiles[1].depth>profiles[2].depth)
for(const id of ['aji','saba','tai'])for(let ms=0;ms<=2000;ms+=16)for(const drive of [0,.25,.5,1]){
 const full=swim18(id,ms/1000,drive),reduced=swim18(id,ms/1000,drive,true)
 assert(Object.values(full).every(Number.isFinite))
 assert(Math.abs(full.tail)<=.38&&Math.abs(reduced.tail)<=.107)
 assert(Math.abs(reduced.tail-full.tail*.28)<1e-9)
 swimSamples++
}
console.log('Swim18',swimSamples,'species/drive samples, distinct silhouettes and bounded reduced-motion tail')
