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
// All visible signs share the game's hit clock. The red stem clears the
// surface even in the tallest view. The tip stays loaded until the player lifts.
function takeMotion(age,still){
 const fall=smooth(age/132),set=smooth(age/116)
 const wobble=still?0:Math.exp(-age/320)*sin((age-82)*.032)
 const pull=set*(.91+.21*wobble)
 const drift=still?0:8*smooth(age/150)+23*smooth(age/960)
 return {dip:64*fall,roll:.31*set,dx:drift,dy:-drift*.20,pull,taut:smooth(age/98)}
}
// Continue to project the bank-side tip at short range. Far offshore, as
// the wrist leaves the frame, blend to the same rig in the left foreground.
// Both projections use the same quadratic rod, line attachment and equipment.
function waterRod(po,m,h,p,a,t,mo){
 const nearX=m.X(83+(127*.68+135*cos(-.985))*anglerScale(h))
 const framed=smooth((113-nearX)/90)
 // Ease in from the frame edge even when the world-space wrist is a
 // thousand pixels offshore. Start the transition during late flight.
 const arrival=p==='flight'?smooth((m.flight-.79)/.38):p==='retrieve'?smooth(.21/.38+a/510):1
 const view=framed*arrival*m.fade
 const tug=p==='bite'?biteMotion(a):null,hit=p==='hit'?takeMotion(a,m.still):null
 const lifting=mo?1-smooth(a/240):0
 const held=lifting?takeMotion(g.strikeAge||0,m.still):null
 const force=hit?hit.pull:tug?tug.pull*.29:mo?mix(mo.tension*.75,held?held.pull:0,lifting):0
 const soft=m.still?.58:1
 const sway=soft*(p==='retrieve'&&g.retrieveState.slowHeld?sin(t*12)*.12:sin(t*2)*.047)
 const lift=mo?soft*(.38*mo.pull+.87*sin(pi*cap(a/300))):0
 const flex=force-lift
 const s=cap(h/480,.48,1)
 // Near the pier the angler's hand stays attached. At longer range the
 // hidden butt can be brought closer, keeping the last three guides visible.
 const out=smooth(-po.hx/65)
 const edge=mix(po.hx,-78,out),base=mix(po.hy,h*.73,out)
 const endX=91+21*flex+8*sway
 const endY=h*.45+s*(59*flex+28*sway)
 const bendX=mix(edge,endX,.52)-s*(11+14*force)
 const bendY=mix(base,endY,.50)-s*(21+53*force)
 // Trim only the offscreen part of the line along its original ray.
 const crop=po.tx<-120?(m.fx+120)/(m.fx-po.tx):1
 const join=(key,to)=>{
  const origin=key.endsWith('x')?m.fx:key.endsWith('y')?m.fy:po[key]
  return mix(mix(origin,po[key],crop),to,view)
 }
 return {...po,hx:join('hx',edge),hy:join('hy',base),
  bx:join('bx',bendX),by:join('by',bendY),tx:join('tx',endX),ty:join('ty',endY),
  zoom:join('zoom',1.51*s),angle:join('angle',Math.atan2(endY-base,endX-edge))}
}
function rodPose(m,h,p,age,t,angry,mo){
 const sz=anglerScale(h), k=sz*.68,soft=m.still?.5:1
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
 }else if(p==='fight'){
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
  const pull=p==='bite'?biteMotion(age).pull:p==='hit'?takeMotion(age,m.still).pull:0
  let turning=p==='retrieve'&&g.retrieveState.slowHeld
  angle=-.985+soft*(snap*.29+pull*(p==='hit'?.35:.085)+(p==='flight'?0:.021*sin(t*2))+(turning?.044*sin(t*12):0))
  flex=.08+(p==='hit'?.56:.13)*pull+.32*snap
  if(turning)spin=13*t
 }
 const x0=ox+hx*k,y0=oy+hy*k, len=135*sz, ll=len*(1-.36*flex*flex)
 // Lock the release point exactly to the camera's launch pivot.
 const radius=p==='flight'&&age>=158?len:ll
 const tipX=pinX??(x0+radius*cos(angle)),tipY=pinY??(y0+radius*sin(angle))
 if(pinX!==undefined)angle=Math.atan2(tipY-y0,tipX-x0)
 const tx=m.X(tipX),ty=m.Y(tipY)
 const po={pose,ox,oy,k,hx:m.X(x0),hy:m.Y(y0),tx,ty,angle,
   bx:m.X((x0+tipX)*.5+sin(angle)*flex*len*.52),
   by:m.Y((y0+tipY)*.5-cos(angle)*flex*len*.52),
   floatX:tx+sin(sway)*length*sz*m.z,floatY:ty+cos(sway)*length*sz*m.z,
   sway,spin,trail,zoom:sz*m.z}
 if(p==='cast'||p==='result'||p==='flight'&&age<158)return po
 const rig=waterRod(po,m,h,p,age,t,mo)
 if(p==='fight'&&age<120){
  // The sprite changes its grip as soon as the hook sets. Let the shaft
  // follow from its loaded position without teleporting the near tip.
  const loaded=rodPose(m,h,'hit',g.strikeAge||0,t-age*.001,false,null)
  const u=smooth(age/120)
  for(const key of ['bx','by','tx','ty'])rig[key]=mix(loaded[key],rig[key],u)
 }
 return rig
}
function drawActor(m,po,p,angry){
 const {pose,ox,oy,k,tx,ty,zoom:z}=po
 Wardrobe.draw(c,art,pose,m.X(ox),m.Y(oy),k*m.z,g.kit,Growth.stats(g.score,g.kit,60).level)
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
 Wardrobe.rod(c,g.kit,po)
 c.restore()
}
// One span follows the tip all the way to the mouth. Keep curvature perceptible in long shots.
function leader(po,x,y,p,t,m,mo){
 const dx=x-po.tx,dy=y-po.ty,d=Math.hypot(dx,dy)
 const paid=p==='flight'&&g.age>=158, taut=p==='fight',take=p==='hit'?takeMotion(g.age,m.still):null
 const slack=mo?(1-mo.tension)*smooth(g.age/190):take?1-take.taut:taut?0:p==='bite'?1-biteMotion(g.age).pull*.47:p==='retrieve'&&g.retrieveState.slowHeld?.27:1
 const scale=Math.min(1,240/Math.max(d,1)),z=m.still?.48:1
 const sag=Math.min(55,.14*d)*(taut?.54:1)*slack
 const lateral=p==='cast'?.42:paid?m.arc*(15*sin(t*11)+19)*z:taut?0:slack*6*sin(t*2)*z
 const mx=(po.tx+x)*.5+lateral,my=(po.ty+y)*.5+sag/scale
 const color=mo&&g.b.isRaging?'#ffe096':'#fffdf2'
 const width=mo?1.3+.89*mo.tension:take?1.2+.85*take.taut:p==='cast'?1:1.2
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
// A wake trails behind the moving point where line enters water. Unlike
// the two short round ripples, it persists for the entire open window.
function takeWake(a,still,motion){
 const {dx,dy}=motion
 const fade=smooth(a/92),k=still?.76:1
 c.save()
 c.translate(-dx,-dy)
 for(let j=0;j<3;j++){
  const u=(a-j*79)/(still?520:694)
  if(u<0||u>=1)continue
  const r=9+(j?75:95)*k*(1-(1-u)**2)
  c.globalAlpha=(1-u)*.94
  ellipse(0,0,r,r*.29,'#00395399',3.8-u)
  ellipse(0,-1,r,r*.29,'#eaffff',2.3-u)
  for(const side of [-1,1]){
   c.globalAlpha=(1-u)**1.4
   curve(r*side*.96,0,r*side*.98,r*.19,r*side*.43,r*.28,'#fffdeb',3-u)
  }
 }
 if(!still&&a<384){
  for(let j=0;j<16;j++){
   const u=cap((a-j%4*18)/318)
   const side=j%2?1:-1,px=side*(4+u*(13+(j*11)%38))
   const py=-4*u*(1-u)*(10+(j*17)%23)+8*u*sin(j*5)
   c.globalAlpha=(1-u*u)*.96
   ellipse(px,py,1.2+j%3*.60,1.7+j%4*.57,'#ebffff')
  }
 }
 c.translate(dx,dy)
 c.globalAlpha=fade
 ellipse(-2,2,15,5,'#00324fd9')
 ellipse(-2,1,13,3.4,'#7eeaf8',2)
 ellipse(0,0,8,2.2,'#e5ffff',1.7)
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const u=still?i/3:(i/3+a/560)%1
   const len=(23+56*u)*k
   c.globalAlpha=fade*(1-u*u)*.98
   const y=side*(4+11*u)
   curve(6,y,-len*.27,2+y*1.4,-len,7+y*1.9,'#003f6999',4.4)
   curve(6,y-1,-len*.27,1+y*1.4,-len,6+y*1.9,i?'#a1fbff':'#fffbea',2.7-u)
   if(!still){
    ellipse(-len*.74,4+y*2.15,2.5,1.1,'#ebffff')
    ellipse(-len*.57,4+y*1.8,1.2,1,'#fff6dc')
   }
  }
 }
 c.restore()
}
