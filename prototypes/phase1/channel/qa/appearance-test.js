// Append inside the script of a disposable, self-contained game with empty test storage.
// Freeze the clock so moving water and the rod's idle sway cannot explain pixel changes.
window.paused=true
;(()=>{
 const check=(ok,why)=>{if(!ok)throw Error(why)}
 function tap(id){
  if(id==='gearPort'){
   tap('menuToggle')
   check($('quickMenu').open,'menu failed to open')
   const active=Harbor.view(g)
   if(active)check($('sceneName').textContent===Harbor.names[active],'wrong menu scenery '+active)
  }
  const el=$(id)
  if(el.closest('#gearBody,#quickMenu'))el.scrollIntoView({block:'center'})
  const r=el.getBoundingClientRect()
  check(!el.disabled&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),'unreachable '+id)
  // Modal controls redraw their preview synchronously. Use the real game repaint
  // on Apply and on leaving observation instead of repainting after every tap.
  el.click()
  if(id==='gearPort')check(!$('quickMenu').open&&$('gearDialog').open,'menu to gear')
 }
 function pixels(el,x=0,y=0,w=1,h=1){
  const ctx=el.getContext('2d')
  return new Uint32Array(ctx.getImageData(x*el.width,y*el.height,w*el.width,h*el.height).data.buffer)
 }
 function changes(a,b){
  check(a.length===b.length,'canvas resized')
  let n=0
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++
  return n
 }
 // Composite the four actual surfaces at their registered pixel positions.
 const composite=document.createElement('canvas')
 function frame(){
  composite.width=canvas.width;composite.height=canvas.height
  const ctx=composite.getContext('2d'),strip=$('dockPlane')
  ctx.drawImage($('coastPlane'),0,0)
  ctx.drawImage($('sprayPlane'),0,0,canvas.width,canvas.height)
  if(!strip.hidden)ctx.drawImage(strip,0,canvas.height-strip.height)
  ctx.drawImage(canvas,0,0)
  return composite
 }
 const actor=()=>pixels(frame(),0,.25,.55,.65)
 const coast=()=>pixels(frame(),0,0,1,.35)
 const preview=()=>pixels($('gearPreview'))
 const stage=scene=>Harbor.stage(scene.score,scene.kit)
 function ports(max,selected){
  for(let i=0;i<4;i++){
   const option=$('port'+i)
   check(option.disabled===(i>max),'port '+i+' lock at '+max)
   check(option.getAttribute('aria-pressed')===String(i===selected),'port '+i+' selection at '+max)
  }
  check($('gearTitle').textContent===Harbor.names[selected],'preview title '+selected)
 }
 function run(){
  check(g.saveStatus==='new'&&g.score===0&&stage(g)===0,'requires empty test storage')
  $('sounding').checked=false
  render()
  const home=actor(),day=coast(),initial=JSON.stringify(g.kit)
  tap('gearPort')
  ports(0,0)
  $('port3').click()
  ports(0,0)
  const box=$('gearPreview').getBoundingClientRect()
  check(box.width>0&&box.height>0&&box.top>=0&&box.bottom<=innerHeight+1,'preview not visible')
  const carbon=preview()
  function change(id){
   const before=preview()
   tap(id)
   check(changes(before,preview())>(id==='equipCap'?2000:3),'unchanged preview '+id)
  }
  change('rod0')
  change('rod2')
  check(changes(carbon,preview())>3,'premium looks like carbon')
  for(let i=0;i<4;i++)change('stronger')
  change('equipCap');change('equipBag');change('tryMaster')
  ports(3,3)
  const radius=$('newRadius').textContent
  for(const i of [0,1,2]){
   change('port'+i);ports(3,i)
   check($('newRadius').textContent===radius,'scenery changed accuracy')
  }
  check(JSON.stringify(g.kit)===initial&&Harbor.view(g)===0,'preview leaked into game')
  tap('gearCancel')
  render()
  check(new GameScene().saveStatus==='new'&&JSON.stringify(g.kit)===initial,'cancel mutated storage or kit')
  check(!changes(home,actor())&&!changes(day,coast()),'cancel changed game image')

  tap('survey');tap('stance');tap('scDetails');tap('gearScout')
  check(fitting.spot===1&&changes(carbon,preview())>100,'alternate scenery missing from fitting')
  check($('port0').querySelector('canvas').dataset.spot==='1','stale thumbnails')
  tap('gearCancel');tap('leave')
  tap('gearPort')
  check(fitting.spot===0&&!changes(carbon,preview()),'scout preview leaked')
  check($('port0').querySelector('canvas').dataset.spot==='0','stale thumbnails after cancel')
  for(const id of ['rod2','stronger','equipCap','equipBag','gearApply'])tap(id)
  check(scout.open,'expected observation after fitting')
  tap('leave')
  check(changes(home,actor())>20&&stage(g)===0,'missing equipped look')
  const equipped=coast()
  tap('gearPort');tap('tryMaster');tap('gearApply');tap('leave')
  check(Harbor.view(g)===3&&g.score===0&&changes(equipped,coast())>20,'master trial harbor')
  const saved=new GameScene(),k=saved.kit
  check(saved.saveStatus==='saved'&&k.cap&&k.bag&&k.rod===2&&k.levels[2]===2,'lost gear')
  check(!k.trial&&saved.score===0&&stage(saved)===0,'persisted trial')
  tap('gearPort');tap('tryMaster');ports(0,0);tap('gearApply');tap('leave')
  check(Harbor.view(g)===0&&!changes(equipped,coast()),'trial did not revert')

  // Inject catches at the result boundary. The normal save, reset and paint paths run.
  let previous=equipped,selected=0
  for(let n=1;n<=22;n++){
   g.charge();g.launch();g.target=g.fishies[0];g.finish(true,'QA')
   check(Harbor.view(g)===selected,'port changed during result '+n)
   g.reset()
   const expected=n>=21?3:n>=12?2:n>=6?1:0
   check(g.score===n&&stage(g)===expected,'stage at catch '+n)
   if([6,12,21].includes(n)){
    selected=expected
    render()
    const current=coast(),restored=new GameScene()
    check(changes(previous,current)>20,'no harbor change at '+n)
    check(restored.score===n&&stage(restored)===expected,'lost progress at '+n)
    check(Harbor.view(g)===expected,'new port not active '+n)
    tap('gearPort');ports(expected,expected);change('port0');ports(expected,0)
    if(n===21){
     tap('gearCancel')
     check(Harbor.view(g)===3,'cancel lost festival')
    }else{
     // Keep a lower view until the next unlock overrides it.
     tap('gearApply');tap('leave')
     selected=0
     previous=coast()
     check(changes(previous,current)>20,'port selection not drawn '+n)
    }
   }
   check(Harbor.view(g)===selected,'wrong active scene at '+n)
  }
  console.error('APPEARANCE-OK',innerWidth,innerHeight,'3 rods, 5 levels, cap, bag, cancel, trial, restored kit, 4 ports, locks, selection, unlock at 6/12/21')
 }
 let tries=0
 function start(){
  if(!ready&&tries++<80)return setTimeout(start,40)
  try{check(ready,'art load timeout');run()}
  catch(e){console.error('APPEARANCE-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(start,40)
})()
