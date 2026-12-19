// Lift and release keep the existing 158 ms interval before line starts paying out.
// All offsets are in the local plane of the angler. Camera projection happens last.
const taps=[142,676]
function biteMotion(age){
 function tug(start,attack,returnMs,amount){
  const a=age-start
  return amount*(smooth(a/attack)-smooth((a-attack)/returnMs))
 }
 const one=tug(taps[0]-54,108,220,10), two=tug(taps[1]-64,130,271,22)
 const rebound=tug(398,65,111,2.6)+tug(1031,75,126,3)
 return {dip:one+two-rebound,roll:.011*(one-two),pull:one/24+two/28}
}
function rodPose(m,h,p,age,t,angry,mo){
 const sz=cap(h/623,.65,1.08), k=sz*.68,soft=m.still?.5:1
 const ox=83-159*k,oy=h*.90-394*k
 const held=p==='cast'&&g.held
 let pinX,pinY
 let pose='Idle',hx=206,hy=197,angle=-1.09+.019*soft*sin(t*2.4),flex=.07
 let sway=.16*sin(t*2.1)*soft, length=p==='flight'&&age>=158?0:45, spin=0, trail=0
 if(held||p==='flight'&&age<158){
  const u=held?0:age/158, pos=smooth(u), heldFor=held?age:g.chargeMs
  const wind=smooth(heldFor/215), start=t-u*.158
  const back=36-14*g.power+4*sin(start*3.7)*soft
  // Keep the endpoint continuous across sprite changes and partial windups.
  const rest=-1.09+.019*soft*sin(start*2.4), restLen=135*(1-.36*.07*.07)
  const firstX=mix(47*.68+restLen*cos(rest),back-83,wind)
  const firstY=mix(-197*.68+restLen*sin(rest),-249*.68-134,wind)-9*sin(wind*pi)
  pinX=83+sz*mix(firstX,127*.68+135*cos(-.985),pos)
  pinY=h*.90+sz*(mix(firstY,-241*.68+135*sin(-.985),pos)-14*soft*sin(pi*u)**2)
  if(heldFor>=112&&u<.412){pose='Windup';hx=84;hy=145}
  else if((heldFor>=49||u>=.202)&&u<.728){pose='CastMid';hx=236;hy=165}
  else if(u>=.728){pose='Release';hx=286;hy=153}
  flex=(.07+soft*(.22*sin(wind*pi)+.10*wind*g.power))*(1-pos)-.43*sin(u*pi)*soft+.08*pos
  sway=-.95*sin(pi*u)*soft+(.41*wind+.61*sin(wind*pi)+.16*sin(start*2.1)*soft)*(1-pos)
  length=45*(1-smooth((u-.22)/.78))
  trail=sin(u*pi)
 }else if(p==='fight'||p==='hit'){
  pose='FightMid';hx=252;hy=193
  let tension=mo?mo.tension:.6*smooth(age/140),pull=mo?mo.pull:0
  const snap=p==='fight'?Math.exp(-age/230)*sin(age*.016):0
  angle=-1.17+soft*(.38*tension-.38*snap-.24*pull+.045*sin(t*5))
  flex=.12+soft*(.53*tension+.08*snap)
  spin=p==='fight'&&g.last>=0?smooth((age-g.last)/225)*2*pi:0
 }else if(p==='result'){pose=g.win?'JoyHold':'SadSlump'}
 else if(p!=='cast'){
  pose='Release';hx=286;hy=153
  let snap=p==='flight'?Math.exp(-(age-158)/139)*sin((age-158)*.025):0
  let pull=p==='bite'?biteMotion(age).pull:0
  let turning=p==='retrieve'&&g.retrieveState.slowHeld
  angle=-.985+soft*(snap*.29+pull*.12+(p==='flight'?0:.021*sin(t*2))+(turning?.044*sin(t*12):0))
  flex=.08+.19*pull+.32*snap
  if(turning)spin=13*t
 }
 const x0=ox+hx*k,y0=oy+hy*k, len=135*sz, ll=len*(1-.36*flex*flex)
 // Lock the release point exactly to the camera's launch pivot.
 const radius=p==='flight'&&age>=158?len:ll
 const tipX=pinX??(x0+radius*cos(angle)),tipY=pinY??(y0+radius*sin(angle))
 if(pinX!==undefined)angle=Math.atan2(tipY-y0,tipX-x0)
 const tx=m.X(tipX),ty=m.Y(tipY)
 return {pose,ox,oy,k,hx:m.X(x0),hy:m.Y(y0),tx,ty,angle,
   bx:m.X((x0+tipX)*.5+sin(angle)*flex*len*.52),
   by:m.Y((y0+tipY)*.5-cos(angle)*flex*len*.52),
   floatX:tx+sin(sway)*length*sz*m.z,floatY:ty+cos(sway)*length*sz*m.z,
   sway,spin,trail,zoom:sz*m.z}
}
function drawActor(m,po,p,angry){
 const {pose,ox,oy,k,hx,hy,tx,ty,bx,by,zoom:z,angle}=po
 c.drawImage(art[pose],m.X(ox),m.Y(oy),320*k*m.z,420*k*m.z)
 if(p==='result')return
 c.save()
 if(po.trail>.1&&!m.still){
  c.globalAlpha=.64*po.trail
  for(let i=0;i<3;i++){
   const dx=(24+34*po.trail-i*5)*z
   curve(tx-dx,ty+12+i*4,tx-dx*.4,ty-8+i*5,tx-6,ty+i*3,'#fcfbe1',1.7-i*.35)
  }
  c.globalAlpha=1
 }
 const xy=u=>[(1-u)**2*hx+2*u*(1-u)*bx+u*u*tx,(1-u)**2*hy+2*u*(1-u)*by+u*u*ty]
 for(let i=0;i<18;i++){
  const [x,y]=xy(i/18),[X,Y]=xy((i+1)/18)
  line(x,y,X,Y,'#07293d',(4-i*.12)*z)
  line(x-.55*z,y,X-.55*z,Y,i%6===2?'#f8733a':'#ffe6a7',(1.45-i*.051)*z)
 }
 for(let u of [.28,.58,.81,1]){
  const [x,y]=xy(u)
  ellipse(x+1.26*z,y+.68*z,(2.05-.75*u)*z,(2.12-.8*u)*z,'#102f3e',1.1*z)
  ellipse(x+1.25*z,y+.69*z,.75*z,.75*z,'#fff9c8')
 }
 const [x,y]=xy(.042),[X,Y]=xy(.157)
 line(x,y,X,Y,'#2a2025',5.6*z)
 line(x-z,y,X-z,Y,'#ac6241',2.25*z)
 c.translate(x,y);c.rotate(angle);c.scale(z,z)
 line(7,0,2,8,'#092639',3.3)
 ellipse(2,9,5.3,5.4,'#0d2638');ellipse(2,9,3.6,3.6,'#ffca76')
 ellipse(2,9,2.5,2.5,'#35627a')
 line(2,9,2+cos(po.spin)*6,9+sin(po.spin)*6,'#faf3d8',1.35)
 ellipse(2+cos(po.spin)*6,9+sin(po.spin)*6,1.8,1.8,'#162c38')
 c.restore()
}
// One span follows the tip all the way to the mouth. Keep curvature perceptible in long shots.
function leader(po,x,y,p,t,m,mo){
 const dx=x-po.tx,dy=y-po.ty,d=Math.hypot(dx,dy)
 const paid=p==='flight'&&g.age>=158, taut=p==='hit'||p==='fight'
 const slack=mo?1-mo.tension:taut?0:p==='bite'?1-biteMotion(g.age).pull:p==='retrieve'&&g.retrieveState.slowHeld?.27:1
 const scale=Math.min(1,240/Math.max(d,1)),z=m.still?.48:1
 const sag=Math.min(55,.14*d)*(taut?.54:1)*slack
 const lateral=p==='cast'?.42:paid?m.arc*(15*sin(t*11)+19)*z:taut?0:slack*6*sin(t*2)*z
 const mx=(po.tx+x)*.5+lateral,my=(po.ty+y)*.5+sag/scale
 const color=mo&&g.b.isRaging?'#ffe096':'#fffdf2'
 const width=mo?1.3+.89*mo.tension:p==='cast'?1:1.2
 curve(po.tx,po.ty,mx,my,x,y,'#04334c66',width+1.34)
 curve(po.tx,po.ty,mx,my,x,y,color,width)
}
function surfaceTug(x,y,age,still){
 for(let i=0;i<2;i++){
  const u=(age-taps[i])/480
  if(u<0||u>=1)continue
  const r=8+Math.sqrt(u)*(i?55:35)
  c.save();c.globalAlpha=(1-u)*.85
  ellipse(x,y+1,r,r*.28,'#fffae9',2.48-u)
  for(let s of [-1,1]){
   const px=x+s*(8+r*.48)
   curve(px,y-1,px+s*4,y-5-3*i,px+s*8,y-5,'#c4ffff',1.62)
   if(!still)ellipse(px+s*7,y-2-4*u*(1-u)*(i?19:10),1.35,2,'white')
  }
  c.restore()
 }
}
