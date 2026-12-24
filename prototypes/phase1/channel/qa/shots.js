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
 if(n===12){
  catchNow();g.reset();g.plan=null
  use('survey');use('stance')
 }
 if(n===13){
  for(let i=0;i<3;i++)use('nearWave')
  use('scope')
 }
 if(n===14){use('choose');pass(225)}
 if(n===15){g.charge();pass(500);g.launch();pass(g.duration+300);g.slow();pass(300)}
 if(n===16){g.stop('up');waitFor('bite');pass(552)}
 if(n===17){waitFor('hit');pass(310)}
 if(n===18){g.hook();for(let i=0;i<5;i++){g.reel();pass(250)}pass(595)}
 if(n===19){
  for(let i=0;i<600&&g.phase==='fight';i++){if(!g.b.isRaging&&!Fight13.warning(g))g.reel();if(g.phase==='fight')pass(20)}
  if(!g.win||g.target.fishDef.id!=='saba')throw Error(g.phase+' '+g.target?.fishDef.id)
  pass(413)
 }
 if(n===20)pass(750)
 if(n===21){use('menuToggle');use('journalButton')}
 if(n===22){use('bookReturn');Harbor.select(g,0);pass(220)}
 if(n===23){
  g.charge();pass(500);g.launch();pass(g.duration+300)
  g.slow();pass(300);g.stop('up');waitFor('hit');pass(320)
  g.hook()
  for(let i=0;i<90&&g.phase==='fight';i++){g.reel();if(g.phase==='fight')pass(230)}
  if(g.phase!=='result'||g.win||g.target.fishDef.id!=='saba')throw Error('expected a lost saba')
  pass(135)
 }
 if(n===24)pass(1480)
 if(n===25){use('retryLesson');pass(460)}
 if(n===26){
  for(let i=0;i<500&&!g.done;i++){if(!g.b.isRaging&&!Fight13.warning(g))g.reel();pass(25)}
  if(!g.win||!g.done)throw Error('expected successful practice')
 }
 if(n===27){
  use('drillBack');g.reset();g.plan=null;g.charge();pass(935)
  g.launch();pass(g.duration+650);use('menuToggle');use('again');pass(1400)
 }
 if(n===28){use('retryLesson');use('nearWave');use('scDetails')}
 if(n===29){use('scDetails');use('scope')}
 if(n===30){use('leave');g.reset();pass(6450)}
 render()
 console.error('SHOT',n,g.phase,g.score,g.saveStatus,g.target?.fishDef.id,g.spot,scout.draft?.d)
 requestAnimationFrame(()=>requestAnimationFrame(()=>document.title='frame:'+n))
}
