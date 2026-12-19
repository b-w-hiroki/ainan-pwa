// All surfaces share a 390-wide logical projection. The first DOM canvas owns
// every pointer. Use the original DPR cap for all layers, including reflections.
const Layers=(()=>{
 let base,life,dock,backKey='',dockKey='',hasBody=false
 let ambientTime=-Infinity,previous=null,stillResult=null
 function fit(width,height,dpr){
  base=$('coastPlane').getContext('2d')
  life=$('sprayPlane').getContext('2d')
  dock=$('dockPlane').getContext('2d')
  // A browser with a small canvas budget can play on the original surface.
  const flat=!base||!life||!dock
  $('coastPlane').hidden=$('sprayPlane').hidden=flat
  if(flat){
   $('dockPlane').hidden=true
   base=life=dock=previous=stillResult=null
   hasBody=false
   return
  }
  for(const layer of [base,life]){
   const plane=layer.canvas
   const w=Math.round(width*dpr),h=Math.round(height*dpr)
   if(plane.width!==w)plane.width=w
   if(plane.height!==h)plane.height=h
   layer.setTransform(w/390,0,0,h/viewHeight,0,0)
  }
  // The pier is only cached in the cast view. Its strip ends at the bottom
  // of the viewport and includes the complete Idle image, hat and bag.
  const y=Math.max(0,Math.floor((H*.90-394*.68*anglerScale(H)-3)*canvas.height/viewHeight))
  const strip=dock.canvas,edge=205+.35*(viewHeight-H*.90)
  const w=Math.min(canvas.width,Math.ceil(edge*canvas.width/390)),h=canvas.height-y
  if(strip.width!==w)strip.width=w
  if(strip.height!==h)strip.height=h
  strip.style.width=100*w/canvas.width+'%'
  strip.style.height=100*h/canvas.height+'%'
  dock.setTransform(canvas.width/390,0,0,canvas.height/viewHeight,0,-y)
  backKey=dockKey=''
  previous=stillResult=null
 }
 // Reuse drawing primitives, restoring the active brush even on a failed pass.
 function using(ctx,draw){
  const original=c
  ctx.save()
  try{c=ctx;c.lineJoin=c.lineCap='round';draw()}
  finally{ctx.restore();c=original}
 }
 function backdrop(key,time,background,water){
  if(!base){background();water();return}
  const changed=key!==backKey
  if(changed){
   using(base,background)
   backKey=key
  }
  // Use simulation time. Re-project water immediately when the camera moves.
  if(changed||Math.floor(time*.03)!==Math.floor(ambientTime*.03)){
   life.clearRect(0,0,390,viewHeight)
   using(life,water)
   ambientTime=time
  }
 }
 function scouting(){
  if(dock&&!dock.canvas.hidden)dock.canvas.hidden=true
  previous=stillResult=null
  dockKey=backKey=''
  hasBody=false
 }
 // At rest the photograph, seal and shadow have stopped moving. Its sea
 // remains live. Resizing, a new catch or a late sheet invalidates the image.
 function retainedResult(){
  const settled=dock&&g.phase==='result'&&!g.practice&&g.win&&g.age>=1500&&g.report
  if(!settled||!art[portraitName(g.target.fishDef)]){
   stillResult=null
   return false
  }
  const still=$('gentle').checked
  if(stillResult?.report===g.report&&stillResult.still===still)return true
  stillResult={report:g.report,still}
  return false
 }
 function foreground(m,h,po){
  const cast=g.phase==='cast'
  hasBody=!!(dock&&cast&&!g.held)
  if(!dock)return
  if(!cast){
   if(!dock.canvas.hidden)dock.canvas.hidden=true
   dockKey=''
  }else{
   const kit=g.kit,level=Growth.stats(g.score,kit,60).level
   const key=[g.spot,Harbor.view(g),hasBody,level,kit.cap,kit.bag].join(':')
   if(key!==dockKey){
    dock.clearRect(0,0,390,viewHeight)
    using(dock,()=>{
     pier(m,h)
     if(hasBody)Wardrobe.draw(c,art,'Idle',po.ox,po.oy,po.k,kit,level)
    })
    dock.canvas.hidden=false
    dockKey=key
   }
  }
  // While the rod rests only the shaft/float and the visible shoal move.
  // Erase the last bounds (including reel and rod caps) in physical pixels.
  const idle=hasBody&&!g.plan&&!detailed()
  if(idle&&previous){
   c.save();c.setTransform(1,0,0,1,0,0)
   for(const box of previous)c.clearRect(...box)
   c.restore()
  }else c.clearRect(0,0,390,viewHeight)
  previous=null
  if(idle){
   const sx=canvas.width/390,sy=canvas.height/viewHeight
   const bounds=(l,t,r,b)=>[Math.floor(l*sx),Math.floor(t*sy),Math.ceil((r-l)*sx)+2,Math.ceil((b-t)*sy)+2]
   const xs=[po.hx,po.bx,po.tx,po.floatX],ys=[po.hy,po.by,po.ty,po.floatY]
   previous=[bounds(Math.min(...xs)-30,Math.min(...ys)-32,Math.max(...xs)+30,Math.max(...ys)+32)]
   for(const f of g.fishies){
    const [x,y]=m.project(f.x/UNIT,-f.y/UNIT)
    if(x>=-80&&x<=470&&y>=-60&&y<=h+60)previous.push(bounds(x-95,y-58,x+95,y+58))
   }
  }
 }
 return {fit,backdrop,foreground,scouting,retainedResult,hasActor:()=>hasBody,hasPier:()=>!!dock&&g.phase==='cast'}
})()
