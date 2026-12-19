// Positions are analytic in battle time. Old samples describe the trail even after a dropped frame.
function fightMotion(g,m,t,a,h,angry){
 const b=g.b, now=g.time.now, id=g.target.fishDef.id,tai=id==='tai',saba=id==='saba'
 const gain=m.still?.49:1, stamina=1-.32*smooth((g.drawReel-48)/52)
 const start=b.nextRageAt, end=b.rageEndAt, span=Math.max(1,end-start)
 const hooked=smooth(a/250), opening=b.lastOpeningSwipeAt>0&&now-b.lastOpeningSwipeAt<300
 const easeOff=b.rageEndAt>0&&!angry?1-smooth((now-b.rageEndAt)/460):0
 // Complete one pump before the next accepted reel. A slipping drag
 // makes the rod dip rather than pumping a fish towards the player.
 const swing=ms=>b.lastGain?sin(pi*cap(ms/220))**2:0
 // During a run nextRageAt is the time at which the warning expired, until tryExitRage.
 const dash=ms=>{
  if(!angry||end<=start)return 0
  const u=cap((ms-start)/span)
  if(tai)return 48*smooth(u/.24)-77*smooth((u-.277)/.31)+54*smooth((u-.601)/.214)-25*smooth((u-.818)/.182)
  if(saba)return 84*smooth(u/.18)-156*smooth((u-.195)/.315)+130*smooth((u-.53)/.268)-58*smooth((u-.804)/.196)
  return 71*smooth(u/.171)-123*smooth((u-.184)/.224)+97*smooth((u-.424)/.164)-62*smooth((u-.61)/.173)+17*smooth((u-.823)/.177)
 }
 const warn=ms=>smooth((ms-start+620)/480)*(1-smooth((ms-start)/163))
 const pulse=(u,mid,r)=>{const q=cap(1-Math.abs((u-mid)/r));return smooth(q)}
 const run=ms=>angry&&end>start?smooth((ms-start)/113)*smooth((end-ms)/260):0
 const size=cap(h/560,.76,1.09), banks=smooth((m.dist-5)/13)
 const pos=ago=>{
  const age=Math.max(0,a-ago), ms=now-ago, s=age*.001, p=s*(tai?2.4:saba?5.1:3.96)
  const pull=swing(age-g.last), kick=run(ms), w=warn(ms)
  const dx=(dash(ms)+sin(p)*9+sin(p*1.71)*3-9*w-(opening?18:11)*pull)*stamina
  const along=sin(2*pi*(ms-start)/span)
  const dy=cos(p*1.22)*5+sin(p*.58)*4-12*w-(tai?16:10)*kick*along+5*pull
  const k=smooth(age/250)*gain
  return {x:m.fx+k*(mix(16,0,banks)+dx*mix(.64,1,banks)),y:m.fy+k*size*dy}
 }
 const {x,y}=pos(0),pr=pos(42),vx=(x-pr.x)/.042
 const u=angry?cap((now-start)/span):0, pull=swing(a-g.last), w=warn(now), kick=run(now)
 const leap=tai?pulse(u,.137,.129)+.68*pulse(u,.625,.136):pulse(u,.12,.11)+.7*pulse(u,.45,.1)+.55*pulse(u,.702,.096)
 const slap=tai?pulse(u,.27,.085)+.79*pulse(u,.774,.082):pulse(u,.231,.07)+pulse(u,.545,.069)+pulse(u,.808,.05)
 const speed=cap(Math.abs(vx)/310), burst=cap(.43*kick+.71*slap+.54*pulse(a,260,153)+.23*pull+.31*speed)*gain
 const strain=tai?slap*.21+kick*.18:saba?speed*.21:kick*.12
 const tension=cap(.24+.26*w+.21*kick+.31*b.load+strain+.25*pull+.42*(1-hooked)-.14*easeOff)
 const open=!b.rageOpeningUsed&&now<b.rageOpeningUntil?Math.min(1,(b.rageOpeningUntil-now)/210):0
 const beat=a*.001*(tai?11:saba?21:17)+Math.max(0,now-start)*.001*(tai?8:12)*kick
 const angle=.067+gain*(.069*sin(a*.0035)+.17*leap-(tai?.30:.129)*slap+.12*pull-.16*w+.065*kick*sin(beat*.68))
 const tail=sin(beat)*(.062+.092*w+.19*kick+.06*pull)*gain
 const depth=.54*(1-hooked)-.15*pulse(a,227,161)+gain*(.064*sin(a*.005)+.12*w-.33*leap+(tai?.31:.14)*slap-.09*pull)
 const submerge=tai?.21*kick:0
 return {x,y,vx,pull,burst,tension,angle,tail,depth:depth+submerge,beat,trail:pos,gain,open,warning:w,still:m.still,fishScale:mix(.57,1,smooth((m.dist-6)/14))}
}
// Draw two rigid pieces pivoting on the caudal peduncle. The sheet itself stays unchanged.
const fishRig=document.createElement('canvas')
fishRig.width=480;fishRig.height=224
const fishLayer=fishRig.getContext('2d')
function battling(x,y,t,a,h,angry,fish,motion){
 const tai=fish.id==='tai',saba=fish.id==='saba'
 const w=(tai?159:saba?158:138)*cap(h/560,.76,1.09)*motion.fishScale
 const image=saba?art.saba:art.catchSheet
 const sy=saba||tai?0:587,sw=saba?image?.width||2172:tai?1310:1450
 const sx=saba?0:tai?122:46,sh=saba?image?.height||724:tai?586:437
 const {angle,tail,depth,beat,burst,trail,vx,gain,clear=0,still}=motion
 const landing=motion.landAge!==undefined
 const height=w*sh/sw, dy=y+height*depth
 const fx=-w*(tai?.478:saba?.475:.489), fy=height*(tai?.147:saba?.04:.047)
 const mouthX=x+fx*cos(angle)-fy*sin(angle), mouthY=dy+fx*sin(angle)+fy*cos(angle)
 const seam=tai?.734:saba?.826:.798, jointX=w*(seam-.5), jointY=height*(tai?.034:saba?0:.005)
 const tipX=x+jointX*cos(angle)-jointY*sin(angle)+w*(.976-seam)*cos(angle+tail)
 const tipY=dy+jointX*sin(angle)+jointY*cos(angle)+w*(.976-seam)*sin(angle+tail)
 const contact=1-smooth((Math.abs(tipY-y)/height-.12)/.33), thrust=contact*(.32+.68*burst)
 return {mouthX,mouthY,draw(){
  if(!image){
   fishShape(x,dy,w,t,-1,.8,angle,fish.id,burst,still)
   return
  }
  c.save()
  // A translucent submerged shadow stays on the surface when the fish lifts.
  c.globalAlpha=1-.7*clear
  ellipse(x+4,y+6,w*.45,height*.23,'#00324c64')
  c.save()
  c.translate(x,y);c.scale(1,.32)
  const halo=c.createRadialGradient(0,0,3,0,0,w*.72)
  halo.addColorStop(0,'#03335895');halo.addColorStop(.65,'#007daa86');halo.addColorStop(1,'#17dbc000')
  ellipse(0,0,w*.72,w*.72,halo)
  c.restore()
  // Older foam is advected towards the back of the fish instead of translating with its head.
  for(let i=0;i<4;i++){
   const u=(a*.00145+i*.25)%1, old=trail(u*670)
   c.globalAlpha=(1-u)*.68*smooth((a-u*670)/85)*(1-clear)
   ellipse(old.x+u*(saba?22:10),old.y+4,w*(.42+.24*u)*(saba?1.08:tai?1.03:1), (8+16*u)*(tai?1.29:saba?.71:1),'#c6faff',1.8-u)
  }
  for(const side of [-1,1]){
   let px=tipX,py=y+side*3
   for(let k=1;k<=14;k++){
    const u=k/14,old=trail(u*480)
    const fx=old.x+w*.464+u*(saba?49:tai?29:38)*gain, fy=old.y+side*(4+u*(13+17*burst)*(tai?1.22:saba?.77:1))+sin(beat-u*8)*2
    c.globalAlpha=(1-u)*(.39+.55*burst)*smooth((a-u*480)/80)*(1-clear)
    curve(px,py,(px+fx)*.5,fy,fx,fy,'#c9ffff',1.15+(1-u)*1.95*burst)
    if(k%2===0)ellipse(fx+2,fy+side*3,1.65,.93,'#e5fffd')
    px=fx;py=fy
   }
  }
  c.globalAlpha=1
  const rh=480*sh/sw
  fishLayer.clearRect(0,0,480,224)
  fishLayer.drawImage(image,sx,sy,sw,sh,0,0,480,rh)
  // A silver glancing reflection shears over the actual silhouette on
  // a roll or a strong reel. Never bake a bright rectangle into the sea.
  const flash=cap(.21*motion.pull+.28*burst+.19*clear)
  if(!still&&flash>.025){
   const drift=((beat*.083)%1)*650-80
   const scale=fishLayer.createLinearGradient(drift-82,0,drift+45,rh)
   scale.addColorStop(0,'#fffde600');scale.addColorStop(.49,'#fffed2ff')
   scale.addColorStop(.55,'#fffbd2b0');scale.addColorStop(1,'#d2fcff00')
   fishLayer.save();fishLayer.globalCompositeOperation='source-atop'
   fishLayer.globalAlpha=flash;fishLayer.fillStyle=scale;fishLayer.fillRect(0,0,480,rh)
   fishLayer.restore()
  }
  water.save();water.clearRect(0,0,tank.width,tank.height)
  water.setTransform(2,0,0,2,tank.width/2-2*x,tank.height/2-2*y)
  water.save();water.translate(x,dy);water.rotate(angle)
  water.save();water.translate(jointX,jointY);water.rotate(tail)
  const left=seam-.018
  water.drawImage(fishRig,left*480,0,(1-left)*480,rh,-w*.018,-height/2-jointY,(1-left)*w,height)
  water.restore()
  water.drawImage(fishRig,0,0,480*seam,rh,-w/2,-height/2,w*seam,height)
  water.restore()
  const mid=y-1+2.6*sin(t*3)
  const wavePath=ctx=>{
   ctx.beginPath()
   for(let i=-w*.55;i<=w*.55;i+=2){
    const yy=mid+sin(i*.139+t*5)*2.3+cos(i*.24+t*3)*1.1+burst*2*sin(i*.21-beat)
    ctx.lineTo(x+i,yy)
   }
  }
  wavePath(water)
  water.lineTo(x+w*.55,y+height*1.65);water.lineTo(x-w*.55,y+height*1.65);water.closePath();water.clip()
  const wash=water.createLinearGradient(0,mid,0,y+height*.7)
  wash.addColorStop(0,'#2fcad949');wash.addColorStop(.16,'#169bbb91');wash.addColorStop(.6,'#0a7fabb4');wash.addColorStop(1,'#0373a5be')
  water.globalCompositeOperation='source-atop'
  water.fillStyle=wash;water.fillRect(x-w,mid-8,w*2,2*height)
  water.globalCompositeOperation='destination-in'
  const alpha=water.createLinearGradient(0,mid,0,y+height*.67)
  alpha.addColorStop(0,'#000e');alpha.addColorStop(1,'#0008')
  water.fillStyle=alpha;water.fillRect(x-w,mid-8,w*2,2*height)
  water.restore()
  c.drawImage(tank,x-tank.width/4,y-tank.height/4,tank.width/2,tank.height/2)
  c.globalAlpha=.74*smooth(a/185)*(1-clear)
  wavePath(c)
  c.strokeStyle='#eeffffdf';c.lineWidth=1.55;c.stroke()
  for(const side of [-1,1]){
   const ox=side===1?tipX-13:mouthX+8
   const foam=side===1?thrust:burst*.67
   for(let k=0;k<5;k++){
    const u=(t*1.83+k*.213)%1, xx=ox+side*(u*24-6), r=sin(pi*u)
    c.globalAlpha=(.62+.32*burst)*(1-u)*smooth(a/100)*(1-clear)
    curve(xx-6*side,y+1,xx+side*1,y-r*(2+foam*9),xx+side*9,y+sin(k)*3,'#d3ffff',2.2-u)
   }
   for(let i=0;i<(still?0:16);i++){
    const u=(a*.0024+i*.415)%1, old=trail(u*415)
    const dx=side*u*(14+29*foam)*sin(i*8)-vx*.034*u, rise=(4+38*foam)*(.35+.65*Math.abs(sin(i*3.8)))
    c.globalAlpha=(1-u*u)*(.26+.73*foam)*smooth((a-u*415)/60)*(1-clear)
    ellipse(ox+dx+old.x-x,old.y+2+4*cos(i)-4*u*(1-u)*rise,1.1+sin(i)*.65,1.9+cos(i)*1.2,'#f4ffff')
   }
   c.globalAlpha=1
  }
  for(let i=0;i<20;i++){
   const u=(i*.317+t*.9)%1,xx=x+w*(.5-i*.052)+4*sin(t*3+i),yy=y+u*12+2*cos(t*3+i*.7)
   c.globalAlpha=(1-u)*.62*(1-clear)
   line(xx-7,yy,xx+(i%5),yy-1,'#d4fcfa',1.2+u)
  }
  c.restore()
  if(landing)liftWater(motion,x,y,w,height,dy)
  else if(motion.open>0){
   // The bow wave loosens as the rod recovers. A pale foam curl
   // marks the single stronger pump just after the fish's run.
   c.save()
   c.globalAlpha=motion.open*(still?.72:.8+.16*cos(9*t))
   const reach=w*(.26+.08*motion.open)
   curve(mouthX-5,y-1,mouthX+reach*.3,y+14,mouthX+reach,y+7,'#54e5c3',4)
   curve(mouthX-5,y-2,mouthX+reach*.3,y+12,mouthX+reach,y+6,'#fffde6',2)
   c.restore()
  }
  // A warning at the fish lets the player stop without looking down at the controls.
  if(g.phase==='fight'&&Fight13.warning(g)){
   const u=cap(1-(g.b.nextRageAt-g.time.now)/620), r=1-smooth((u-.73)/.27)
   c.save();c.translate(mouthX+14,Math.max(34,y-height*.52-6))
   c.globalAlpha=.95*smooth(u/.19);c.rotate(-.24)
   for(let i=-1;i<=1;i++){
    c.save();c.rotate(i*.59)
    const reach=(i?13:19)*(1+.16*r*gain)
    poly([-2,-6,-3.8,-reach-5,3,-reach-6,1,-6],'#07304e')
    poly([-1,-7,-2.5,-reach-4,1.7,-reach-4,0,-7],'#ffde68')
    c.restore()
   }
   c.restore()
  }
 }}
}
// Two spreading rings stay at the lift point. Water briefly clings to the
// lower edge, then separates into drops travelling on ballistic arcs.
function liftWater(motion,x,y,w,height,dy){
 const {landAge:a,clear,still,angle}=motion
 c.save()
 for(let j=0;j<2;j++){
  const u=(a-50-j*92)/640
  if(u<0||u>1)continue
  const wide=w*(.41+.54*smooth(u))
  c.globalAlpha=.84*sin(pi*u)
  ellipse(x,y,wide,wide*.26,'#02487285',3.2)
  ellipse(x,y-1,wide,wide*.26,'#f7fff6',2)
 }
 if(!still){
  for(let i=0;i<25;i++){
   const u=(a-55-i%5*27)/420
   if(u<0||u>=1)continue
   const side=i%2?1:-1
   const cx=x+w*(.14+u*(.19+.37*sin(i*6.87)**2))*side
   const cy=y+cos(i*8)*6-4*u*(1-u)*(9+(i*23)%31)
   c.globalAlpha=1-u*u
   ellipse(cx,cy,1.2+i%3*.55,1.4+(1-u)*2,'#f5fffc')
  }
  for(let i=0;i<13;i++){
   const u=(a-198-(i*71)%230)/277
   if(u<=0||u>=1)continue
   const across=w*(i/17-.38)
   const xx=x+across*cos(angle),yy=dy+height*(.23+.15*sin(i*2))+across*sin(angle)
   if(yy>=y-1)continue
   const at=mix(yy,y,u*u)
   c.globalAlpha=clear*(1-u*u)
   line(xx,at-2-6*u,xx,at,'#c0effd',1.4)
   ellipse(xx,at,1.35,1.9,'#fffde4')
  }
 }
 c.restore()
}
