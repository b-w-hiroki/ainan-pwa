// Positions are analytic in battle time. Old samples describe the trail even after a dropped frame.
function fightMotion(g,m,t,a,h,angry){
 const b=g.b, now=g.time.now, tai=g.target.fishDef.id==='tai'
 const gain=m.still?.49:1, stamina=1-.32*smooth((g.drawReel-48)/52)
 const start=b.nextRageAt, end=b.rageEndAt, span=Math.max(1,end-start)
 const hooked=smooth(a/250), opening=b.lastOpeningSwipeAt>0&&now-b.lastOpeningSwipeAt<300
 const swing=ms=>sin(pi*cap(ms/((tai?306:237))))**2
 // During a run nextRageAt is the time at which the warning expired, until tryExitRage.
 const dash=ms=>{
  if(!angry||end<=start)return 0
  const u=cap((ms-start)/span)
  if(tai)return 67*smooth(u/.212)-111*smooth((u-.238)/.31)+76*smooth((u-.573)/.206)-32*smooth((u-.818)/.182)
  return 71*smooth(u/.171)-123*smooth((u-.184)/.224)+97*smooth((u-.424)/.164)-62*smooth((u-.61)/.173)+17*smooth((u-.823)/.177)
 }
 const warn=ms=>smooth((ms-start+620)/480)*(1-smooth((ms-start)/163))
 const pulse=(u,mid,r)=>{const q=cap(1-Math.abs((u-mid)/r));return smooth(q)}
 const run=ms=>angry&&end>start?smooth((ms-start)/113)*smooth((end-ms)/260):0
 const size=cap(h/560,.76,1.09), banks=smooth((m.dist-5)/13)
 const pos=ago=>{
  const age=Math.max(0,a-ago), ms=now-ago, s=age*.001, p=s*(tai?2.4:3.96)
  const pull=swing(age-g.last), kick=run(ms), w=warn(ms)
  const dx=(dash(ms)+sin(p)*9+sin(p*1.71)*3-9*w-(opening?18:11)*pull)*stamina
  const dy=cos(p*1.22)*5+sin(p*.58)*4-12*w-13*kick*sin(2*pi*(ms-start)/span)+5*pull
  const k=smooth(age/250)*gain
  return {x:m.fx+k*(mix(16,0,banks)+dx*mix(.64,1,banks)),y:m.fy+k*size*dy}
 }
 const {x,y}=pos(0),pr=pos(42),vx=(x-pr.x)/.042
 const u=angry?cap((now-start)/span):0, pull=swing(a-g.last), w=warn(now), kick=run(now)
 const leap=tai?pulse(u,.137,.129)+.68*pulse(u,.625,.136):pulse(u,.12,.11)+.7*pulse(u,.45,.1)+.55*pulse(u,.702,.096)
 const slap=tai?pulse(u,.27,.085)+.79*pulse(u,.774,.082):pulse(u,.231,.07)+pulse(u,.545,.069)+pulse(u,.808,.05)
 const speed=cap(Math.abs(vx)/310), burst=cap(.43*kick+.71*slap+.54*pulse(a,260,153)+.23*pull+.31*speed)*gain
 const tension=cap(.28+.26*w+.41*kick+.22*speed+.44*pull+.42*(1-hooked))
 const beat=a*.001*(tai?11:17)+Math.max(0,now-start)*.001*(tai?8:12)*(angry?1:0)
 const angle=.067+gain*(.069*sin(a*.0035)+.17*leap-.129*slap+.095*pull-.148*w+.057*kick*sin(beat*.68))
 const tail=sin(beat)*(.062+.092*w+.19*kick+.06*pull)*gain
 const depth=.54*(1-hooked)-.15*pulse(a,227,161)+gain*(.064*sin(a*.005)+.12*w-.33*leap+.14*slap-.075*pull)
 return {x,y,vx,pull,burst,tension,angle,tail,depth,beat,trail:pos,gain,fishScale:mix(.47,1,smooth((m.dist-6)/14))}
}
// Draw two rigid pieces pivoting on the caudal peduncle. The sheet itself stays unchanged.
const fishRig=document.createElement('canvas')
fishRig.width=480;fishRig.height=224
const fishLayer=fishRig.getContext('2d')
function battling(x,y,t,a,h,angry,fish,motion){
 const tai=fish.id==='tai', w=(tai?159:138)*cap(h/560,.76,1.09)*motion.fishScale
 const sy=tai?0:587, sw=tai?1310:1450, sx=tai?122:46, sh=tai?586:437
 const {angle,tail,depth,beat,burst,trail,vx,gain}=motion
 const height=w*sh/sw, dy=y+height*depth
 const fx=-w*(tai?.478:.489), fy=height*(tai?.147:.047)
 const mouthX=x+fx*cos(angle)-fy*sin(angle), mouthY=dy+fx*sin(angle)+fy*cos(angle)
 const seam=tai?.734:.798, jointX=w*(seam-.5), jointY=height*(tai?.034:.005)
 const tipX=x+jointX*cos(angle)-jointY*sin(angle)+w*(.976-seam)*cos(angle+tail)
 const tipY=dy+jointX*sin(angle)+jointY*cos(angle)+w*(.976-seam)*sin(angle+tail)
 const contact=1-smooth((Math.abs(tipY-y)/height-.12)/.33), thrust=contact*(.32+.68*burst)
 return {mouthX,mouthY,draw(){
  c.save()
  ellipse(x+4,y+6,w*.45,height*.23,'#00324c64')
  // Older foam is advected towards the back of the fish instead of translating with its head.
  for(let i=0;i<4;i++){
   const u=(a*.00145+i*.25)%1, old=trail(u*670)
   c.globalAlpha=(1-u)*.68*smooth((a-u*670)/85)
   ellipse(old.x+u*10,old.y+4,w*(.42+.24*u),8+16*u,'#c6faff',1.8-u)
  }
  for(const side of [-1,1]){
   let px=tipX,py=y+side*3
   for(let k=1;k<=14;k++){
    const u=k/14,old=trail(u*480)
    const fx=old.x+w*.464+u*38*gain, fy=old.y+side*(4+u*(13+17*burst))+sin(beat-u*8)*2
    c.globalAlpha=(1-u)*(.39+.55*burst)*smooth((a-u*480)/80)
    curve(px,py,(px+fx)*.5,fy,fx,fy,'#c9ffff',1.15+(1-u)*1.95*burst)
    if(k%2===0)ellipse(fx+2,fy+side*3,1.65,.93,'#e5fffd')
    px=fx;py=fy
   }
  }
  c.globalAlpha=1
  const rh=480*sh/sw
  fishLayer.clearRect(0,0,480,224)
  fishLayer.drawImage(art.catchSheet,sx,sy,sw,sh,0,0,480,rh)
  water.save();water.clearRect(0,0,480,360)
  water.setTransform(2,0,0,2,240-2*x,180-2*y)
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
  c.drawImage(tank,x-120,y-90,240,180)
  c.globalAlpha=.74*smooth(a/185)
  wavePath(c)
  c.strokeStyle='#eeffffdf';c.lineWidth=1.55;c.stroke()
  for(const side of [-1,1]){
   const ox=side===1?tipX-13:mouthX+8
   const foam=side===1?thrust:burst*.67
   for(let k=0;k<5;k++){
    const u=(t*1.83+k*.213)%1, xx=ox+side*(u*24-6), r=sin(pi*u)
    c.globalAlpha=(.62+.32*burst)*(1-u)*smooth(a/100)
    curve(xx-6*side,y+1,xx+side*1,y-r*(2+foam*9),xx+side*9,y+sin(k)*3,'#d3ffff',2.2-u)
   }
   for(let i=0;i<16;i++){
    const u=(a*.0024+i*.415)%1, old=trail(u*415)
    const dx=side*u*(14+29*foam)*sin(i*8)-vx*.034*u, rise=(4+38*foam)*(.35+.65*Math.abs(sin(i*3.8)))
    c.globalAlpha=(1-u*u)*(.26+.73*foam)*smooth((a-u*415)/60)
    ellipse(ox+dx+old.x-x,old.y+2+4*cos(i)-4*u*(1-u)*rise,1.1+sin(i)*.65,1.9+cos(i)*1.2,'#f4ffff')
   }
   c.globalAlpha=1
  }
  for(let i=0;i<20;i++){
   const u=(i*.317+t*.9)%1,xx=x+w*(.5-i*.052)+4*sin(t*3+i),yy=y+u*12+2*cos(t*3+i*.7)
   c.globalAlpha=(1-u)*.62
   line(xx-7,yy,xx+(i%5),yy-1,'#d4fcfa',1.2+u)
  }
  c.restore()
  // A warning at the fish lets the player stop without looking down at the controls.
  if(g.phase==='fight'&&!angry&&g.b.nextRageAt-g.time.now<620){
   const u=cap(1-(g.b.nextRageAt-g.time.now)/620), r=1-smooth((u-.73)/.27)
   c.save();c.translate(mouthX+14,y-height*.52-6)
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
