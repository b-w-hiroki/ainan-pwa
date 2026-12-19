// Append to a disposable single-file build with an isolated journal. Exercise
// the real phase clock and pointer handlers, not hardware sound or touch.
window.paused=true
;(()=>{
 const check=(v,msg)=>{if(!v)throw Error(g.phase+' '+g.age+'ms: '+msg)}
 const visible=id=>$(id).getClientRects().length>0&&getComputedStyle($(id)).visibility!=='hidden'
 const advance=ms=>{while(ms>0){const dt=Math.min(10,ms);g.step(dt);ms-=dt}render()}
 function pointer(el){
  const b=el.getBoundingClientRect(),clientX=b.left+b.width/2,clientY=b.top+b.height/2
  check(el.contains(document.elementFromPoint(clientX,clientY)),'blocked '+el.tagName)
  return {button:0,pointerId:4,clientX,clientY,preventDefault(){}}
 }
 function dial(){
  for(const id of ['act','liftIcon'])check(visible(id),'missing '+id)
  for(const id of ['copy','patience','strikeIcon','verb','dialRing'])check(!visible(id),'unexpected '+id)
  check($('acttext').getBoundingClientRect().width<=1,'exposed action caption')
  const b=act.getBoundingClientRect(),style=getComputedStyle(act)
  return [b.left,b.top,b.width,b.height,style.background,style.color,style.opacity,style.boxShadow].join('|')
 }
 // Count warm red pixels in the narrow strip around the bobber, avoiding
 // the angler's orange sleeve, even with the short-cast camera.
 function stemPixels(){
  const sx=canvas.width/390,sy=canvas.height/viewHeight
  const {data}=c.getImageData(178*sx,(H/2-60)*sy,34*sx,59*sy)
  let count=0
  for(let j=0;j<data.length;j+=4)if(data[j]>178&&data[j+1]<122&&data[j+2]<90)count++
  return count
 }
 function tip(){
  const m=camera(g,H,$('gentle').checked),po=rodPose(m,H,g.phase,g.age,g.time.now/1000,false,null)
  check(po.tx>0&&po.tx<390&&po.ty>0&&po.ty<H,'rod out of frame')
  return po
 }
 function run(){
  $('sounding').checked=false
  $('sounding').onchange()
  Math.random=()=>.34
  act.setPointerCapture=()=>{}
  for(const name of ['fillText','strokeText']){
   const draw=c[name].bind(c)
   c[name]=(str,...args)=>{
    if(g.phase==='bite'||g.phase==='hit')check(!/今[！!]/.test(str),'canvas timing prompt')
    draw(str,...args)
   }
  }
  for(const [i,id,limit] of [[0,'aji',1200],[4,'tai',923],[5,'saba',1200]])for(const late of [false,true]){
   g.reset()
   $('gentle').checked=late
   const target=atFish(g.fishies[i])
   g.plan={...target,rate:Growth.stats(g.score,g.kit,target.d).rate}
   g.charge();advance(500);g.launch();advance(g.duration+350)
   g.slow();advance(500);g.stop('up')
   for(let n=0;n<1000&&g.phase==='retrieve';n++)g.step(10)
   check(g.phase==='bite'&&g.age===0&&g.target.fishDef.id===id,'wrong approach')
   render()
   const before=dial()
   for(const peak of id==='aji'?[184,443,772]:id==='saba'?[267,555]:[554,700]){
    advance(peak-g.age)
    check(stemPixels()>4,'red stem missing at '+peak)
    canvas.onpointerdown(pointer(canvas))
    check(g.phase==='bite','tap hooked early')
    check(act.disabled&&dial()===before,'dial changed on a tug')
   }
   $('menuToggle').click();$('detailToggle').click()
   check(visible('patience')&&!visible('act'),'detailed wait cue')
   $('detailToggle').click();$('resume').click()
   advance(1249-g.age)
   const unloaded=tip()
   const held=pointer(act)
   act.onpointerdown(held)
   check(g.phase==='bite','early press accepted')
   advance(1)
   act.onpointerup(held)
   check(g.phase==='hit'&&g.age===0,'press carried across boundary')
   check(dial()===before,'dial signalled the strike')
   $('menuToggle').click();$('detailToggle').click()
   check(!visible('patience')&&visible('act')&&visible('dialRing')&&visible('acttext'),'detailed strike cue')
   $('detailToggle').click();$('resume').click()
   advance(150)
   const bent=tip()
   check(bent.ty-unloaded.ty>3,'tip did not bend')
   check(stemPixels()===0,'red stem remains after take')
   advance(limit-151)
   check(stemPixels()===0&&tip().ty>unloaded.ty+3,'take did not hold')
   check(g.phase==='hit'&&g.age===limit-1&&!act.disabled&&dial()===before,'early timeout or changing dial')
   if(late){
    advance(1)
    canvas.onpointerdown(pointer(canvas))
    check(g.phase==='result'&&!g.win&&g.fromPhase==='hit','late tap did not miss')
   }else{
    if(i===0)canvas.onpointerdown(pointer(canvas))
    else{const e=pointer(act);act.onpointerdown(e);act.onpointerup(e)}
    check(g.phase==='fight','last valid tap missed')
   }
   check(!$('sounding').checked&&!audio,'sound re-enabled')
  }
  console.error('STRIKE-OK',innerWidth,innerHeight,'red stem, tip, mute, compact dial, optional details, early press, water 1199/1200, dial 922/923 and 1199/1200, timeout')
 }
 let tries=0
 function start(){
  if(!ready&&tries++<50)return setTimeout(start,45)
  try{check(ready,'assets');run()}
  catch(e){console.error('STRIKE-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(start,120)
})()
