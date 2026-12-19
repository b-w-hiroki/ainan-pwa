window.paused=true
function extra(){
 function go(ms){while(ms>0){const dt=Math.min(12,ms);g.step(dt);ms-=dt}render()}
 function assert(cond,what){if(!cond)throw Error(what)}
 function checkContents(){
  for(const id of ['act','again','twitch','wait','state','note','tag','step']){
   const el=$(id)
   if(!el.hidden){
    if(id==='act'){
     const rect=el.getBoundingClientRect()
     for(let kid of el.children){const t=kid.getBoundingClientRect()
      if(t.width)assert(t.left>=rect.left&&t.right<=rect.right&&t.top>=rect.top&&t.bottom<=rect.bottom,'caption overflow '+kid.id)
     }
    }else assert(el.scrollWidth<=el.clientWidth+2&&el.scrollHeight<=el.clientHeight+2,id+' overflow '+el.scrollWidth+' '+el.clientWidth)
   }
  }
 }
 $('help').click()
 assert(dialog.open,'help button failed')
 assert($('sounding').checked,'audio initial on')
 $('sounding').click();assert(!$('sounding').checked,'mute')
 $('mode').click();assert(g.mode==='A','mode switching failed')
 $('gentle').click();const reduced=$('gentle').checked
 $('close').click();assert(!dialog.open,'help close failed')
 g.charge();go(1500);g.launch();go(g.duration+310)
 checkContents();assert(!$('sounding').checked,'mute persisted');assert(Math.round(g.castDist)===8,'near cast')
 g.slow();go(500);g.stop('up');go(450);$('wait').click();go(320)
 checkContents();assert(g.retrieveState.decisionCount===2,'manual wait')
 let t=0
 while(g.phase!=='hit'&&t<9000){go(50);t+=50}
 assert(g.phase==='hit','missed hit')
 canvas.onpointerdown();go(120)
 assert(g.phase==='fight','tap hook')
 for(let i=0;i<100&&g.phase==='fight';i++){if(!g.b.isRaging)g.reel();go(250)}
 go(1200);assert(g.win&&g.target.fishDef.id==='aji'&&g.score===1,'aji')
 checkContents();assert($('gentle').checked===reduced,'settings reset')
 g.reset();g.charge();go(500);g.launch();go(g.duration+330)
 $('again').click();go(1230);assert(!g.win&&g.score===1&&g.phase==='result','recovery')
 checkContents()
 console.error('EXTRA-OK',innerWidth,innerHeight,'help, A, motion, mute, near cast, hook, aji, return')
}
setTimeout(extra,520)
