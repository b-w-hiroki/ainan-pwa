const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
let drawn=0,subject=null
const source=fs.readFileSync('AINAN-Channel.html','utf8').split('<script>')[1].split('</script>')[0]
let noop=()=>{},els={},el=id=>els[id]??=( {dataset:{},style:{},classList:{toggle:noop,add:noop,remove:noop},getContext:()=>new Proxy({},{get:(_,k)=>(k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop:noop}):k==='drawImage'?img=>{if(subject&&img===subject)drawn++}:k==='measureText'?()=>({width:40}):noop}),setPointerCapture:noop,getBoundingClientRect:()=>({left:0,right:400,top:0,bottom:800})} )
let context={document:{createElement:()=>el("buffer"),querySelector:el,getElementById:el},window:{},performance:{now:()=>0},Image:class{},requestAnimationFrame:noop}
vm.runInNewContext(source+';Math.random=()=>.34;ready=true;globalThis.api={g,render,act,art,paint,camera,fishCue,SHOALS,size:h=>{H=h;viewHeight=h/.82}}',context)
let {g,render,act}=context.api
// No network or decoder in the VM. Supply the sheet observed by drawImage.
context.api.art.catchSheet=new context.Image()
const step=ms=>{while(ms>0){g.step(Math.min(ms,10));ms-=10}render()}
const e={pointerId:3,button:0,clientX:100,clientY:500,preventDefault:noop}
const down=()=>act.onpointerdown(e),up=()=>act.onpointerup(e)
const cast=(ms=1000)=>{g.reset();render();down();step(ms);up();step(g.duration+260);assert.equal(g.phase,'retrieve')}
const slow=(ms=500)=>{down();step(ms);up()}
const until=(p,n=15000)=>{while(g.phase!==p&&n>0){step(30);n-=30}assert.equal(g.phase,p)}
render()
for(let ms of [1000,500,1500]){
 cast(ms);slow();assert.equal(g.retrieveState.decisionCount,2);until('hit');down();up();assert.equal(g.phase,'fight')
 for(let i=0;i<120&&g.phase==='fight';i++){if(!g.b.isRaging){down();up()}step(250)}
 assert.ok(g.win);step(990);console.log('caught',ms,g.target.fishDef.name);down();up();assert.equal(g.phase,'cast')
}
els.mode.onclick();cast();slow();step(6000);assert.equal(g.phase,'retrieve');assert.equal(g.retrieveState.decisionCount,1);els.wait.onclick();assert.equal(g.retrieveState.decisionCount,1);slow();until('hit');step(1300);assert.equal(g.phase,'result');assert.ok(!g.win);console.log('A hold, explicit wait, missed HIT passed')
g.mode='B';cast();down();step(500);act.onpointercancel(e);assert.equal(g.retrieveState.decisionCount,1)
cast();down();step(500);act.onpointerup({...e,pointerId:8});assert.ok(g.retrieveState.slowHeld);up();els.wait.onclick();assert.equal(g.retrieveState.decisionCount,2)
until('hit');down();up();step(1850);for(let i=0;i<6&&g.phase==='fight';i++){down();up();step(230)}assert.ok(!g.win&&g.phase==='result')
cast();slow(100);assert.equal(g.retrieveState.decisionCount,1);els.again.onclick();assert.equal(g.phase,'result')
console.log('cancel, second finger, duplicate wait, escape, short tap, return passed')
for(let [ms,count] of [[149,1],[150,2],[1800,2],[1801,1]]){
 cast();slow(ms);assert.equal(g.retrieveState.decisionCount,count)
}
cast();slow();until('hit');down();up();down()
for(let y of [545,590,635]){act.onpointermove({...e,clientY:y});step(230)}
up();assert.equal(g.b.reel,53)
console.log('B boundary x4 and single swipe passed')
const {camera,SHOALS,fishCue}=context.api
function advance(ms){while(ms>0){g.step(Math.min(16,ms));ms-=16}}
function launch(d,shift){
 g.reset();g.charge();g.aim=shift;g.power=.15+(d-8)/80;g.launch()
 assert.ok(Math.abs(g.castDist-d)<1e-8)
}
let samples=0,retSamples=0,worstX=0,worstY=0,maxLandingStep=0,retErr=0
for(let still of [true,false])for(let h of [425,540,680,790])for(let d of [8,40,72])for(let aim of [-18,0,18]){
 context.api.size(h);els.gentle.checked=still;launch(d,aim)
 let last
 while(g.phase==='flight'){
  g.step(16)
  if(g.age<158&&g.phase==='flight')continue
  let m=camera(g,h,still)
  assert.ok(m.fx>150&&m.fx<260&&m.fy/h>.36&&m.fy/h<.62)
  if(m.flight>=.31){
   worstX=Math.max(worstX,Math.abs(m.fx-195));worstY=Math.max(worstY,Math.abs(m.fy/h-.5))
   assert.ok(worstX<10.001&&worstY<.05501)
  }
  if(g.phase==='retrieve'){
   let err=Math.hypot(last.fx-m.fx,last.fy-m.fy)
   maxLandingStep=Math.max(maxLandingStep,err)
   assert.ok(err<3);assert.ok(Math.abs(m.dist-d)<1e-6)
  }
  last=m;samples++
 }
 advance(300);g.slow()
 while(g.phase==='retrieve'){
  g.step(16);if(g.phase==='result')break
  const m=camera(g,h,still)
  retErr=Math.max(retErr,Math.hypot(m.fx-195,m.fy-h*.5))
  assert.ok(retErr<1e-7&&m.dist<=last.dist+1e-7)
  let [x,y]=m.project(g.drawX/14,-g.drawY/14)
  assert.ok(Math.abs(x-m.fx)+Math.abs(y-m.fy)<1e-6)
  last=m;retSamples++
  assert.ok(g.age<22000)
 }
 assert.equal(g.phase,'result');assert.equal(g.fromPhase,'retrieve')
}
console.log('72 camera paths, 16 ms simulation',{samples,retSamples,worstX,worstY,maxLandingStep,retErr})
let checks=0
for(let still of [false,true])for(let h of [425,680])for(let d of [8,40,72])for(let aim of [-18,0,18]){
 context.api.size(h);els.gentle.checked=still;launch(d,aim);advance(g.duration+640)
 g.target=g.fishies[d===8?0:4];subject=context.api.art.catchSheet
 g.phase='hit';g.hook()
 for(let reel=48;reel<=100;reel+=2){
  g.age=820;g.drawReel=reel;g.b.reel=reel;g.b.isRaging=reel%4===0
  drawn=0;let {x,y}=context.api.paint()
  assert.equal(drawn,1)
  assert.ok(x>=51&&x<=339&&y>h*.21&&y<h*.91)
  checks++
 }
 const m=camera(g,h,still);g.finish(true,'test')
 assert.equal(camera(g,h,still).z,m.z)
}
console.log('fish drawn once and in frame through fight',checks)
subject=null
let found=[],caught=0,missed=0,outside=0,rescued=0
function tryCast(d,aim){
 launch(d,aim);advance(g.duration+300);g.slow();advance(500);g.stop('up')
}
function waitForFish(){
 for(let i=0;i<625&&g.phase==='retrieve';i++){
  g.step(16)
  const focus=g.fishies.reduce((a,b)=>a.interest>=b.interest?a:b)
  if(focus.interest>=20&&!focus.spooked){
   const m=camera(g,680),cue=fishCue(focus,m,680,g.time.now/1000)
   const [x,y]=m.project(focus.x/14,-focus.y/14)
   if(x<0||x>390||y<680*.215||y>688){
    assert.ok(cue.includes('接近'));outside++
   }
  }
 }
 return g.phase==='bite'
}
for(let i=0;i<SHOALS.length;i++){
 const [d,x]=SHOALS[i];tryCast(d,Math.asin(x/d)/.006)
 assert.ok(waitForFish());assert.equal(g.target.id,i);found.push([d,g.target.fishDef.id])
}
console.log('all target depths reachable',found)
for(let d=8;d<=72;d++)for(let a of [-18,-9,0,9,18]){
 tryCast(d,a)
 if(waitForFish()){caught++;continue}
 missed++
 for(let i=0;i<36&&g.phase==='retrieve';i++){
  g._twitchRetrieve();advance(500)
  if(g.phase==='retrieve'&&g.fishies.some(f=>f.interest>0)){advance(4000)}
 }
 if(g.phase==='bite'||g.phase==='hit'||g.fromPhase==='hit'&&g.phase==='result')rescued++
}
assert.equal(caught+missed,325);assert.ok(missed>0&&rescued>0&&outside>0)
console.log('325 casts, 500 ms reel, 10 s wait',{bite:caught,noBite:missed,extraReelBites:rescued,offscreenCueSamples:outside})
g.reset();down();step(500);act.onpointermove({...e,clientX:142});up()
assert.ok(g.angle>.10);assert.equal(Math.round(g.castDist),72)
advance(g.duration+300);g._twitchRetrieve()
for(let n=0;n<25;n++){advance(16);const m=camera(g,680);assert.ok(Math.abs(m.fx-195)<.0001&&Math.abs(m.fy-340)<.0001)}
console.log('pointer direction and twitch tracking passed')
let example=null
outer: for(let d=72;d>9;d--)for(let a of [-18,18,-9,9,0]){
 tryCast(d,a)
 for(let elapsed=0;elapsed<3000&&g.phase==='retrieve';elapsed+=10){
   let f=g.fishies.reduce((a,b)=>a.interest>=b.interest?a:b)
   let cue=fishCue(f,camera(g,539),539,g.time.now/1000)
   if(f.interest>=20&&cue.includes("接近")){example={d,a,elapsed,cue};break outer}
   g.step(10)
 }
}
assert.ok(example);console.log("example offscreen",example)
