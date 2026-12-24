'use strict'
// Simulate a neutral free cast, then a half-second retrieve. Compare
// waiting with following each subsequent prompt. These are mechanical
// reachability checks on a fixed clock, not estimates of player success.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const src=fs.readFileSync('AINAN-Channel.html','utf8').split('<script>')[1].split('</script>')[0]
const noop=()=>{},nodes={}
function el(id){
 return nodes[id]??={dataset:{},style:{},classList:{add:noop,toggle:noop,remove:noop},getContext:()=>({}),setAttribute:noop,removeAttribute:noop,insertAdjacentHTML:noop}
}
const shell={document:{createElement:el,querySelector:el,getElementById:el},window:{},performance:{now:()=>0},Image:class{},requestAnimationFrame:noop}
const {g,hint}=vm.runInNewContext(src+`
 ready=true
 Math.random=()=>.34
 ;({g,hint:()=>{gestureHints();return Number($('gestureHint').style.opacity)>.9?act.dataset.gesture:''}})
`,shell)
function step(ms){
 for(let t=0;t<ms;t+=10)g.step(Math.min(10,ms-t))
}
function attempt(age,spot,retry){
 g.spot=spot;g.reset();g.charge();step(age);g.launch();step(g.duration+300)
 g.slow();step(500);g.stop('up')
 let repeats=0
 for(let t=0;t<30000&&g.phase==='retrieve';t+=50){
  if(retry&&hint()==='demo'){
   step(250);if(g.phase!=='retrieve')break
   g.slow();step(500);g.stop('up')
   repeats++;t+=750
  }
  if(g.phase==='retrieve')step(50)
 }
 return {ok:['bite','hit','fight'].includes(g.phase),repeats,age,spot,phase:g.phase,dist:g.castDist,interests:g.fishies.map(f=>f.interest)}
}
for(const spot of [0,1]){
 const tests=[]
 for(let ms=120;ms<=2000;ms+=10){
  const first=attempt(ms,spot,false)
  tests.push(first.ok?first:attempt(ms,spot,true))
 }
 const count=fn=>tests.filter(fn).length
 console.log('Stance',spot,'casts',tests.length,'first',count(t=>t.ok&&!t.repeats),'with retry',count(t=>t.ok&&t.repeats),'total bites',count(t=>t.ok),'max retries',Math.max(...tests.map(t=>t.repeats)))
 assert.equal(tests.length,189)
 assert.deepEqual(tests.filter(t=>!t.ok||t.repeats>1),[],'free cast left the angler waiting')
 assert.ok(tests.some(t=>t.repeats>0),'empty-water branch not exercised')
}
