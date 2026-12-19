// Start with a blank in-memory journal. No preloading by the fixture.
window.paused=true
;(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const coast=$('coastPlane'),seaFX=$('sprayPlane'),dock=$('dockPlane')
 const frames=ms=>{while(ms>0){const dt=Math.min(16,ms);g.step(dt);ms-=dt}render()}
 const pixels=el=>new Uint32Array(el.getContext('2d').getImageData(0,0,el.width,el.height).data.buffer)
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
 const requests=()=>Array.from(pictures.keys()).sort().join(',')
 const monitor=new MutationObserver(()=>{
  if(!$('app').classList.contains('ready'))return
  monitor.disconnect()
  run().catch(e=>console.error('LAYERS-FAIL',e.message,e.stack))
 })
 monitor.observe($('app'),{attributes:true})
 async function run(){
  check(requests()==='Idle,bay'&&art.Idle&&art.bay,'unexpected boot dependencies: '+requests())
  check(!act.disabled&&!act.hidden,'cast not enabled')
  check([coast,seaFX].every(p=>p.width===canvas.width&&p.height===canvas.height),'reduced output scale')
  check([coast,seaFX,dock].every(p=>getComputedStyle(p).pointerEvents==='none'),'layer captures input')
  $('sounding').checked=false
  let coastDraws=0,dockDraws=0,fx=0,cleared=0
  function watch(el,method,record){
   const ctx=el.getContext('2d'),orig=ctx[method].bind(ctx)
   ctx[method]=(...args)=>{record(...args);orig(...args)}
  }
  watch(coast,'drawImage',()=>coastDraws++)
  watch(dock,'clearRect',()=>dockDraws++)
  watch(seaFX,'clearRect',()=>fx++)
  // Only count pixels inside the canvas. The inshore school is partly
  // outside the right edge on the pier, particularly in landscape.
  watch(canvas,'clearRect',(x,y,w,h)=>{
   const {a,d}=c.getTransform()
   const width=Math.max(0,Math.min(canvas.width,(x+w)*a)-Math.max(0,x*a))
   const height=Math.max(0,Math.min(canvas.height,(y+h)*d)-Math.max(0,y*d))
   cleared+=width*height
  })
  const sea0=pixels(seaFX)
  for(let i=0;i<60;i++)frames(16)
  check(!coastDraws&&!dockDraws,'stationary scenery was repainted')
  check(fx>20&&fx<40&&!same(sea0,pixels(seaFX)),'sea cadence or movement missing')
  const area=cleared/(60*canvas.width*canvas.height)
  check(area>0&&area<.45,'expected small clear regions, got '+area)
  const partial=pixels(canvas)
  fit();render()
  check(same(partial,pixels(canvas)),'residual foreground pixels')
  check(!pictures.has('portrait')&&!pictures.has('catchSheet'),'unused sheets loaded')
  for(const spot of [1,0]){
   g.spot=spot;g.reset()
   const key=shoreName(0,spot)
   await loadArt(key)
   render()
   const base=pixels(coast),body=pixels(dock)
   check(art[key]&&base.some(v=>v)&&body.some(v=>v),'empty layer after switch')
   for(let j=0;j<39;j++)frames(33)
   const front=pixels(canvas)
   fit();render()
   check(same(front,pixels(canvas)),'stale pixels at '+spot)
   check(same(base,pixels(coast))&&same(body,pixels(dock)),'unstable shore or actor')
  }
  const before=coastDraws
  g.charge();frames(500);g.launch();frames(660)
  check(dock.hidden&&coastDraws>before,'camera did not leave the pier')
  frames(g.duration-660+530)
  g.slow();frames(480);g.stop('up');frames(1350)
  const settled=coastDraws
  for(let j=0;j<24;j++)frames(16)
  check(coastDraws-settled<3,'subpixel drift invalidated the coast')
  g.target=g.fishies[0]
  g.finish(true,'fixture');frames(1620)
  await loadArt('portrait')
  render()
  const shot=pixels(canvas),changes=fx
  cleared=0
  frames(85)
  check(!cleared&&fx>changes&&same(shot,pixels(canvas)),'result must stay still over live sea')
  const image=art.portrait
  delete art.portrait
  frames(120)
  check(cleared>0&&!same(shot,pixels(canvas)),'missing portrait was not handled')
  art.portrait=image
  frames(120)
  check(same(shot,pixels(canvas)),'late portrait did not replace fallback')
  g.reset()
  const context=seaFX.getContext.bind(seaFX)
  seaFX.getContext=()=>null
  fit();render()
  check(dock.hidden&&coast.hidden&&seaFX.hidden&&pixels(canvas)[0]!==0,'single layer fallback failed')
  seaFX.getContext=context
  fit();render()
  check(!coast.hidden&&!seaFX.hidden&&!dock.hidden,'layers did not recover')
  console.error('LAYERS-OK',innerWidth,innerHeight,area.toFixed(3),'two images, full DPR, moving sea, partial clear, stance, camera, result, fallback')
 }
})()
