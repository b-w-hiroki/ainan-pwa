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
window.seekFrame=n=>{
 const use=id=>$(id).click()
 $('sounding').checked=false
 if(n===0){past();pass(400)}
 if(n===1){use('menuToggle');use('gearPort');use('tryMaster');use('rod2');use('stronger');use('stronger');use('equipCap');use('equipBag')}
 if(n===2){use('port2');use('gearApply');use('scope');use('farWave');use('lens')}
 if(n===3){use('choose');g.charge();pass(490)}
 if(n===4){g.launch();pass(g.duration+310);g.slow();pass(500);g.stop('up');pass(650)}
 if(n===5){waitFor('bite');pass(620)}
 if(n===6){waitFor('hit');pass(290)}
 if(n===7){waitFor('hit');g.hook();for(let i=0;i<9;i++){if(!g.b.isRaging)g.reel();pass(250)}}
 if(n===8)catchNow()
 if(n===9){use('menuToggle');use('journalButton')}
 if(n===10){
  use('bookClose');g.reset()
  g.plan={...atFish(g.fishies[1]),rate:Growth.stats(g.score,g.kit,26).rate}
  g.charge();pass(500);g.launch();pass(g.duration+350);g.slow();pass(500);g.stop('up');waitFor('bite');pass(770)
 }
 if(n===11){waitFor('hit');pass(405)}
 render()
 console.error('SHOT',n,g.phase,g.score,g.saveStatus)
 requestAnimationFrame(()=>requestAnimationFrame(()=>document.title='frame:'+n))
}
