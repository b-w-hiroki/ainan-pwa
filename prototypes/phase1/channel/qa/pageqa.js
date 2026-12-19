window.paused=true
function go(ms){while(ms>0){let n=Math.min(ms,10);g.step(n);ms-=n}render()}
function qa(){
 function check(s){
 const active=[...document.querySelectorAll('main button')].filter(x=>!x.hidden&&!x.closest('[hidden]'))
 let boxes=active.map(x=>x.getBoundingClientRect())
 if(boxes.some(b=>b.width<44||b.height<44||b.x<0||b.y<0||b.right>innerWidth+.01||b.bottom>innerHeight+.01))throw Error('Small or offscreen '+s+JSON.stringify(boxes))
 if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)throw Error('Overflow '+s)
 if(!document.getElementById('sea').clientHeight)throw Error('scene invisible')
 for(let i=0;i<boxes.length;i++){
   const b=boxes[i],item=document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)
   if(!active[i].contains(item)&&!active[i].disabled)throw Error('pointer '+s+' '+active[i].id)
   for(let m of boxes.slice(i+1))if(Math.min(b.right,m.right)-Math.max(b.left,m.left)>.1&&Math.min(b.bottom,m.bottom)-Math.max(b.top,m.top)>.1)throw Error('overlap '+s+' '+active[i].id)
 }
 const state=$('state'),note=$('note')
 if(state.scrollWidth>state.clientWidth+1||note.scrollWidth>note.clientWidth+1)throw Error('text overflow '+s+' '+state.textContent)
 if((s==='flight'||s==='bite')!==act.hidden)throw Error('action visibility '+s)
 if(s==='bite'){
  const circle=$('patience').getBoundingClientRect(),text=$('copy').getBoundingClientRect()
  if(circle.x<text.right-.1&&circle.top<text.bottom-.1)throw Error('wait cue overlap')
 }
 if(!act.hidden&&!['flight','bite'].includes(s)){
  const button=act.getBoundingClientRect(),cap=$('copy').getBoundingClientRect()
  if(button.x<cap.right-1&&button.top<cap.bottom-1)throw Error('caption overlap '+s)
 }
 console.error('QA-OK',innerWidth,innerHeight,s,boxes.length)
 }
 render();check('cast')
 g.charge();go(500);check('charge');g.launch();go(880);check('flight');go(g.duration-880+340);check('retrieve')
 g.slow();go(500);g.stop('up');go(2000);check(g.phase)
 while(g.phase==='bite')go(40)
 if(g.phase!=='hit')throw Error(g.phase)
 check('hit');g.hook();go(500);check('fight');go(1800);check('rage')
 g.finish(true,'テスト');go(950);check('result')
 g.reset();g.charge();go(500);g.launch();go(1800)
}
setTimeout(qa,520)
