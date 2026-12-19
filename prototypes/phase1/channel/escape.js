// A lost fish departs from its last contact with the surface. Rebuild that
// pose from the loss clock, so a missed frame or a resize cannot teleport it.
// The cue is purely visual and never draws a new random number.
const Escape14=(()=>{
 function origin(scene,h,still){
  if(scene.phase!=='result'||scene.win||scene.practice||!scene.target||!scene.departure)return
  const phase=scene.fromPhase
  if(phase!=='hit'&&phase!=='fight')return
  const f=scene.target,d=scene.departure,age=scene.endAge,t=d.now*.001
  const frozen={...scene,phase,age,drawX:d.x,drawY:d.y,drawReel:d.reel,time:{now:d.now}}
  const m=camera(frozen,h,still),id=f.fishDef.id,tai=id==='tai',saba=id==='saba'
  const body={id,tai,saba,still,t,zoom:m.z,phase,m,age}
  if(phase==='fight'){
   const mo=fightMotion(frozen,m,t,age,h,scene.b.isRaging)
   const width=(tai?159:saba?158:138)*cap(h/560,.76,1.09)*mo.fishScale
   const image=saba?art.saba:art.catchSheet
   const sw=saba?(image?.width||2172):tai?1310:1450,sh=saba?(image?.height||724):tai?586:437
   const height=width*sh/sw
   return {...body,mo,image,sw,sh,width,height,dir:-1,x:mo.x,y:mo.y,depth:mo.depth*height,angle:mo.angle,tail:mo.tail}
  }
  // A missed bite reveals only the underwater silhouette, as in the hit view.
  const take=takeMotion(age,still,Bites[id]),dir=m.fx>m.project(f.x/UNIT,-f.y/UNIT)[0]?1:-1
  const x=m.fx+take.dx,y=m.fy+take.dy
  return {...body,dir,x:x-dir*(37-take.taut*8),y,depth:12-take.taut*6+take.pull*(tai?15:5),
   width:(tai?88:70)*cap(.86*m.z,.52,1.2),angle:dir*((tai?.58:.16)*take.pull-.21),
   tail:0,clock:t+scene.fishies.indexOf(f),contactX:x}
 }
 function path(o,a){
  const u=cap(a/(o.tai?486:o.saba?380:430)),flick=smooth(u/.75),deep=smooth((u-.09)/.91)
  const carry=o.still?0:sin(pi*u),turn=o.saba?sin(2*pi*u)*carry:0
  const stride=o.still?5:Math.min(o.dir<0?o.x-23:367-o.x,o.tai?32:o.saba?142:104)
  const dx=o.dir*stride*(.69*flick+.31*u*u),dy=o.still?3*deep:(o.tai?12:o.saba?-9:-15)*flick-17*turn
  const angle=o.angle+(o.still?0:o.dir*((o.tai?.78:.24)*smooth(u/.76)-.29*turn-.09*carry))
  return {dx,dy,angle,dive:deep,tail:o.tail*(1-flick)+.3*carry*sin(u*pi*(o.tai?3:6))}
 }
 // Reuse the battle's rigid body and pivoted tail. An underwater colour
 // wash rises past the flank as it dives. Only the wake stays at the surface.
 function plunge(o,p,a,t){
  const alpha=1-smooth((a-42)/(o.still?242:o.tai?422:365))
  if(alpha<=0)return
  const width=o.width*(1-.19*p.dive),depth=o.depth+p.dive*(o.still?4:o.tai?42:23)
  if(o.phase==='hit'){
   const glow=.186+(o.still?0:.29*sin(pi*cap(a/338)))
   fishShape(p.dx,p.dy+depth,width,o.clock+(o.still?0:a*.002),o.dir,glow*alpha,p.angle,o.id,.9,o.still)
   return
  }
  if(!o.image){fishShape(p.dx,p.dy+depth,width,t,-1,.8*alpha,p.angle,o.id,.9,o.still);return}
  const height=width*o.sh/o.sw,seam=o.tai?.734:o.saba?.826:.798
  const sx=o.saba?0:o.tai?122:46,sy=o.saba||o.tai?0:587
  const jointX=width*(seam-.5),jointY=height*(o.tai?.034:o.saba?0:.005)
  water.save()
  water.clearRect(0,0,tank.width,tank.height)
  water.setTransform(2,0,0,2,tank.width/2,tank.height/2)
  water.save();water.rotate(p.angle)
  water.save();water.translate(jointX,jointY);water.rotate(p.tail)
  const left=seam-.018
  water.drawImage(o.image,sx+left*o.sw,sy,(1-left)*o.sw,o.sh,-width*.018,-height/2-jointY,(1-left)*width,height)
  water.restore()
  water.drawImage(o.image,sx,sy,o.sw*seam,o.sh,-width/2,-height/2,width*seam,height)
  water.restore()
  const level=-depth-1+2.6*sin(t*3)-height*smooth(a/338)
  const wash=water.createLinearGradient(0,level-1,0,level+height)
  wash.addColorStop(0,'#36dbf100');wash.addColorStop(.05,'#31c4ed6e')
  wash.addColorStop(.58,'#077397dc');wash.addColorStop(1,'#003c60ed')
  water.globalCompositeOperation='source-atop';water.fillStyle=wash
  water.fillRect(-120,-90,240,180)
  const transparency=water.createLinearGradient(0,level,0,level+height*.67)
  transparency.addColorStop(0,'#fff');transparency.addColorStop(1,'#ffffff94')
  water.globalCompositeOperation='destination-in';water.fillStyle=transparency
  water.fillRect(-120,-90,240,180)
  water.restore()
  c.save();c.globalAlpha=alpha
  c.drawImage(tank,p.dx-tank.width/4,p.dy+depth-tank.height/4,tank.width/2,tank.height/2)
  c.restore()
 }
 function wake(o,a){
  const u=cap(a/875),fade=1-smooth((a-151)/724)
  const x=(o.contactX??o.x)-o.x,base=o.width*(o.phase==='hit'?.15:.41)
  c.save();c.translate(x,0)
  const pool=base+(o.tai?37:16)
  c.save();c.scale(1,.32);c.globalAlpha=fade*(o.phase==='hit'?1:smooth(a/156))
  const ink=c.createRadialGradient(0,0,0,0,0,pool)
  ink.addColorStop(0,'#002844ce');ink.addColorStop(1,'#00598900')
  ellipse(0,0,pool,pool,ink);c.restore()
  // Keep a thin glint where the surface intersected the fish. It breaks
  // into foam as the original bow wave gives way to the widening ring.
  if(o.mo&&a<159){
   c.globalAlpha=.84*(1-smooth(a/159))
   const w=o.width*.53,y=-1+2.6*sin(o.t*3)
   let px=-w,py=y
   for(let i=-w+3;i<=w;i+=3){
    const edge=y+sin(i*.139+o.t*5)*2.3+cos(i*.24+o.t*3)*1.1+o.mo.burst*2*sin(i*.21-o.mo.beat)
    line(px,py,i,edge,'#eeffffdf',1.55)
    px=i;py=edge
   }
   for(let j=0;j<11;j++){
    const u=j/11,drift=o.still?0:a*.039
    const dx=w*(2*u-1),dy=3+4*sin(6*j)+drift
    line(dx-5,dy,dx+4,dy-1,'#c9f8f9aa',1.6)
   }
  }
  for(let i=0;i<(o.tai?3:2);i++){
   const k=(a-i*109)/(o.tai?660:565)
   if(k<0||k>=1)continue
   const r=base+(o.still?12:o.tai?76:49)*(1-(1-k)**2)
   c.globalAlpha=(1-k)*.8*(o.phase==='hit'?1:smooth(a/111))
   ellipse(0,1,r,r*.28,'#0149729c',3.5)
   ellipse(0,0,r,r*.28,i?'#b6f6fb':'#f4fff8',2.1-k)
  }
  if(o.tai){
   // A heavy downward roll draws water into a deep central hollow.
   c.globalAlpha=fade*(o.phase==='hit'?1:smooth(a/164))
   const r=17+(o.still?0:10*sin(pi*u))
   ellipse(0,1,r,r*.32,'#002746ad')
   curve(-r-4,-1,0,14,r+4,-1,'#c2fcff',3.2)
   curve(-r,-2,-2,7,r,-2,'#fffde9',1.7)
  }else{
   // Aji slips straight out under a V. Saba leaves two bent silver seams.
   const head=path(o,a)
   for(const side of [-1,1]){
    let px=head.dx,py=head.dy
    for(let j=1;j<=16;j++){
     const f=j/16,old=path(o,a*(1-f))
     const tx=old.dx-o.dir*f*(o.still?24:41)
     const ty=old.dy+side*f*(o.still?9:13+u*16)
     c.globalAlpha=fade*(1-.74*f)*smooth(a/114)
     line(px,py+1,tx,ty+1,'#04395696',4.2-f)
     line(px,py,tx,ty,o.saba||side>0?'#fffdee':'#91f7ff',2.5-f)
     if(j%4===0)ellipse(tx,ty+side*4,1.7,.97,'#eeffff')
     px=tx;py=ty
    }
   }
  }
  if(!o.still)for(let i=0;i<(o.tai?24:16);i++){
   const k=(a-26-i%5*24)/(o.tai?446:334)
   if(k<0||k>=1)continue
   const side=i%2?-1:1,rise=(o.tai?46:29)*(.37+.63*sin(15*i)**2)
   const dx=side*(base*.68+k*(12+(i*17)%38))
   const dy=3*cos(i*13)+k*6-rise*4*k*(1-k)
   c.globalAlpha=(1-k*k)*smooth(k/.14)
   ellipse(dx,dy,.85+i%3*.52,1.3+(1-k)*1.8,'#f1fffd')
  }
  c.restore()
 }
 // Off the pier, let the bent tip unload before it clears the foreground.
 // In close shots the visible hand has already switched to the return pose.
 function recoil(scene,o,h){
  const a=scene.age
  if(a>=238||o.m.X(83)>-60)return
  const po=rodPose(o.m,h,o.phase,o.age,o.t,!!scene.b?.isRaging,o.mo)
  const release=o.still?0:smooth(a/126)+.13*sin(pi*cap(a/136))
  po.tx-=22*release;po.ty-=Math.min(56,h*.094)*release
  po.bx+=14*release;po.by+=7*release
  const end=o.mo?battling(o.x,o.y,o.t,o.age,h,scene.b.isRaging,scene.target.fishDef,o.mo):null
  const reach=o.still?0:smooth(a/204)
  const x=mix(end?end.mouthX:o.contactX,po.tx,reach),y=mix(end?end.mouthY:o.y,po.ty,reach)
  c.save();c.globalAlpha=1-smooth(a/238)
  Wardrobe.rod(c,scene.kit,po)
  const bend=(po.ty+y)/2+26*sin(pi*reach)
  curve(po.tx,po.ty,(po.tx+x)/2,bend,x,y,'#063256ab',3.1)
  curve(po.tx,po.ty,(po.tx+x)/2,bend,x,y,'#fffade',1.85)
  c.restore()
 }
 function paint(scene,m,h,t){
  if(scene.age>=875)return
  const o=origin(scene,h,m.still)
  if(!o)return
  recoil(scene,o,h)
  const z=m.z/o.zoom,p=path(o,scene.age)
  c.save()
  c.translate(m.fx+(o.x-195)*z,m.fy+(o.y-h*.5)*z)
  c.scale(z,z)
  plunge(o,p,scene.age,t)
  wake(o,scene.age)
  c.restore()
 }
 return {origin,path,paint}
})()
