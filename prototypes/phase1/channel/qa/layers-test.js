// Start with a blank in-memory journal. No preloading by the fixture.
window.paused=true
;(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const coast=$('coastPlane'),seaFX=$('sprayPlane'),dock=$('dockPlane')
 const frames=ms=>{while(ms>0){const dt=Math.min(16,ms);g.step(dt);ms-=dt}render()}
 const pixels=el=>new Uint32Array(el.getContext('2d').getImageData(0,0,el.width,el.height).data.buffer)
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
 // A reset can switch Chromium Canvas raster paths; allow tiny channel
 // rounding only when coverage is unchanged and the change stays sparse.
 // Keep exact checks for layers that should never have repainted.
 const sameAfterRefit=(a,b)=>{
  if(a.length!==b.length)return false
  let changed=0
  for(let i=0;i<a.length;i++){
   const x=a[i],y=b[i]
   if(x===y)continue
   const ax=x>>>24,ay=y>>>24
   if((ax===0)!==(ay===0)||Math.abs(ax-ay)>2||++changed>a.length*.02)return false
   // getImageData gives unpremultiplied channels, amplifying rounding at thin edges.
   for(const k of [0,8,16])if(Math.abs((x>>>k&255)*ax-(y>>>k&255)*ay)>2*255)return false
  }
  return true
 }
 const filled=new Uint32Array(100).fill(0xff545454)
 const rounded=filled.slice();rounded[0]=0xff555454
 const ghost=filled.slice();ghost[0]=0
 const faintGhost=new Uint32Array(100);faintGhost[0]=0x01000000
 const smear=filled.slice();smear[0]=smear[1]=smear[2]=0xff555454
 const wrong=filled.slice();wrong[0]=0xff5a5454
 const thin=filled.slice();thin[0]=0x04440000
 const thinRounded=thin.slice();thinRounded[0]=0x05330000
 check(sameAfterRefit(filled,rounded)&&sameAfterRefit(thin,thinRounded)&&!sameAfterRefit(filled,ghost)&&
  !sameAfterRefit(new Uint32Array(100),faintGhost)&&!sameAfterRefit(filled,smear)&&
  !sameAfterRefit(filled,wrong),'pixel guard accepts visible residue')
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
  check(sameAfterRefit(partial,pixels(canvas)),'residual foreground pixels')
  check(!pictures.has('portrait')&&!pictures.has('catchSheet'),'unused sheets loaded')
  for(const spot of [1,0]){
   g.spot=spot;g.reset()
   const key=shoreName(0,spot)
   await loadArt(key)
   render()
   const base=pixels(coast),body=pixels(dock)
   check(art[key]&&base.some(v=>v)&&body.some(v=>v),'empty layer after switch')
   const stationary=[coastDraws,dockDraws]
   for(let j=0;j<39;j++)frames(33)
   check(coastDraws===stationary[0]&&dockDraws===stationary[1],'cached shore or actor repainted before refit')
   const front=pixels(canvas)
   fit();render()
   check(sameAfterRefit(front,pixels(canvas)),'stale pixels at '+spot)
   check(same(base,pixels(coast))&&sameAfterRefit(body,pixels(dock)),'unstable shore or actor after refit')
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
