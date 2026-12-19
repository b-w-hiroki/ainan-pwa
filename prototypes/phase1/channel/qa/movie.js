// QA-only. The four earlier throws are simulated through the actual fishing code.
window.paused=true
Math.random=()=>.34
function pass(ms){while(ms>0){const dt=Math.min(10,ms);g.step(dt);ms-=dt}}
function waitFor(phase){for(let i=0;i<1300&&g.phase!==phase;i++)pass(10);if(g.phase!==phase)throw Error('expected '+phase+' got '+g.phase)}
function catchNow(){
 g.hook()
 for(let i=0;i<120&&g.phase==='fight';i++){if(!g.b.isRaging)g.reel();pass(250)}
 pass(1100)
 if(!g.win)throw Error('missed '+g.phase)
}
function past(){
 for(const [index,age,aim,land] of [[1,490,6,1],[3,180,-9,0],[0,500,-9,1],[2,750,16,0]]){
  g.reset()
  g.plan={...atFish(g.fishies[index]),rate:Growth.stats(g.score,g.kit,60).rate}
  g.charge();pass(age);g.aim=aim;g.launch();pass(g.duration+350)
  if(land){g.slow();pass(500);g.stop('up');waitFor('hit');catchNow()}else g.finish(false,'回収')
 }
 g.plan=null;g.reset()
}

let stillN=0,msTick=0,lastStage='',marker=null,hold=null
sfx=(name,d=0)=>console.error('SFX',stillN,name,d)
const finger=document.createElement('div')
finger.style.cssText='display:none;width:40px;height:40px;pointer-events:none;box-sizing:border-box;border:2.2px solid #fff;position:fixed;z-index:10;border-radius:50%;box-shadow:0 0 3px #003952,0 0 1px #004 inset;background:#ffffee55'
document.body.appendChild(finger)
function mark(id){
 const box=$(id).getBoundingClientRect()
 marker={x:box.left+box.width*.5,y:box.top+box.height*.5,f:stillN,id}
}

const schedule={19:'survey',49:'farWave',72:'scope',89:'lens',117:'choose'}
const show=(id)=>{mark(id);$(id).click()}
let opened=-1,lastReel=-999,firstResult=-1
window.seekFrame=n=>{
 stillN=n
 if(n===0){past();g.time.now=40000;g.reset()}
 if(!overlayOpen())pass(1000/24)
 if(schedule[n+6])mark(schedule[n+6])
 if(schedule[n])$(schedule[n]).click()
 if(n===140){mark('act');g.charge();act.classList.add('pressed');hold=true}
 if(n===152){g.launch();act.classList.remove('pressed');hold=false}
 if(g.phase==='retrieve'&&!g.retrieveState.decisionCount&&g.age>=830){
  mark('act');g.slow();act.classList.add('pressed');hold=true
 }
 if(g.phase==='retrieve'&&g.retrieveState.slowHeld&&g.time.now-g.retrieveState.lastMoveDecisionAt>=490){
  g.stop('up');act.classList.remove('pressed');hold=false
 }
 if(g.phase==='hit'&&g.age>320){mark('act');g.hook()}
 if(g.phase==='fight'&&!g.b.isRaging&&g.b.nextRageAt-g.time.now>620&&g.age>205&&n-lastReel>=7){
  lastReel=n;mark('act');windReel()
 }
 if(g.phase==='result'&&firstResult<0)firstResult=n
 if(g.phase==='result'&&n-firstResult===31)show('menuToggle')
 if(g.phase==='result'&&n-firstResult>=43&&opened<0){show('journalButton');opened=n}
 if(opened>0&&n-opened===55)$('records').children[1].click()
 if(opened>0&&n-opened===95)$('bookReturn').click()
 if(marker){
  const age=n-marker.f,radius=hold?16:9+1.65*age
  const flip=marker.id==='survey'||marker.id==='choose'
  const vis=hold||age<=(flip?5:10)
  finger.style.display=vis?'block':'none'
  finger.style.left=(marker.x-20)+'px';finger.style.top=(marker.y-20)+'px'
  finger.style.opacity=hold?.78:cap(1.15-age/10)
  finger.style.transform='scale('+radius/20+')'
 }
 const stage=$('logbook').open?'journal':scout.open?scout.mode+' '+scout.zoom+'x '+scout.draft.d.toFixed(1):g.phase+(g.held?' held':g.plan?' locked':'')
 if(stage!==lastStage){console.error('STAGE',n,stage,g.score);lastStage=stage}
 render()
 requestAnimationFrame(()=>requestAnimationFrame(()=>document.title='frame:'+n))
}
