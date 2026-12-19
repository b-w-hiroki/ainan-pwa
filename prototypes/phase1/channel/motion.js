// Lift and release keep the existing 158 ms interval before line starts paying out.
// All offsets are in the local plane of the angler. Camera projection happens last.
// Match the same fish the gameplay selected, including the first frame of
// the fight. No new draw from the encounter or battle random streams.
function biteProfile(){
 return Bites[g.target?.fishDef.id]||Bites.aji
}
function biteMotion(age,profile=biteProfile()){
 let dip=0,roll=0,pull=0,dx=0
 for(const tap of profile.taps){
  const release=tap.peak+tap.hold
  const weight=smooth((age-tap.start)/(tap.peak-tap.start))-smooth((age-release)/(tap.end-release))
  // Upward recovery is never a fourth downward peck.
  const recovery=(age-tap.end)/(tap.hold?153:92)
  const rebound=recovery>0&&recovery<1?sin(pi*recovery)**2:0
  dip+=tap.depth*weight-(tap.hold?3:1.6)*rebound
  roll+=tap.lean*weight
  pull+=tap.depth*weight/32
  dx+=tap.side*weight
 }
 return {dip,roll,pull,dx}
}
// Saba changes direction twice. Draw the trail from this same path so
// a turn on a phone with dropped frames still identifies the fish.
function sabaTrack(age){
 const out=smooth(age/260),back=smooth((age-272)/392),again=smooth((age-690)/385)
 return {dx:49*out-72*back+84*again,dy:-9*out-15*back+14*again}
}
// Aji runs across the water, tai bears down in one spot. In all cases the
// red stem disappears within 132 ms and stays submerged up to the timeout.
function takeMotion(age,still,profile=biteProfile()){
 const deep=profile===Bites.tai,saba=profile===Bites.saba
 const fall=smooth(age/(deep?132:114)),set=smooth(age/(deep?116:95))
 const wobble=still?0:Math.exp(-age/(deep?300:425))*sin((age-80)*(deep?.026:.038))
 if(saba){
  const {dx,dy}=still?{dx:0,dy:0}:sabaTrack(age)
  const surge=still?0:.21*sin(pi*cap((age-215)/312))**2+.19*sin(pi*cap((age-590)/300))**2
  return {dip:64*fall,roll:.34*set,dx,dy,pull:set*(.91+.12*wobble+surge),taut:smooth(age/98),deep,saba}
 }
 const pull=set*(deep?1.04+.16*wobble:.80+.19*wobble)
 const dx=still?0:deep?3*set:17*smooth(age/137)+36*smooth(age/592)+9*smooth((age-660)/470)
 const dy=still?0:deep?6*set:-.165*dx
 return {dip:64*fall,roll:(deep?-.06:.46)*set,dx,dy,pull,taut:smooth(age/98),deep}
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
 const force=hit?hit.pull:tug?tug.pull*.29:mo?mix(mo.tension*.86,held?held.pull:0,lifting):0
 const soft=m.still?.58:1
 const sway=soft*(p==='retrieve'&&g.retrieveState.slowHeld?sin(t*12)*.12:sin(t*2)*.047)
 const lift=mo?soft*(.52*mo.pull+.87*sin(pi*cap(a/300))+.31*(mo.clear||0)):0
 const flex=force-lift
 const s=cap(h/480,.48,1)
 // Near the pier the angler's hand stays attached. At longer range the
 // hidden butt can be brought closer, keeping the last three guides visible.
 const out=smooth(-po.hx/65)
 const edge=mix(po.hx,-78,out),base=mix(po.hy,h*.73,out)
 const endX=91+21*flex+8*sway
 const endY=h*.45+s*(59*flex+28*sway)
 const bendX=mix(edge,endX,.52)-s*(11+14*force)
 const bendY=mix(base,endY,.50)-s*(19+71*force)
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
// v17: rotate the whole original, fully dressed pose around the seated
// contact point. The rod's grip uses the same transform, while the existing
// rod tip / launch camera are maintained. Never stretch or crossfade the art.
function castBodyTurn(wind,u,still){
 const ease=smooth(u),soft=still?.33:1
 return soft*(-.092*wind*(1-ease)+.075*sin(pi*u)**2)
}
function bodyGrip(x,y,rootX,rootY,turn){
 const dx=x-rootX,dy=y-rootY
 return [rootX+dx*cos(turn)-dy*sin(turn),rootY+dx*sin(turn)+dy*cos(turn)]
}
function rodPose(m,h,p,age,t,angry,mo){
 const sz=anglerScale(h), k=sz*.68,soft=m.still?.5:1
 const ox=83-159*k,oy=h*.90-394*k
 const held=p==='cast'&&g.held
 let pinX,pinY,bodyTurn=0
 let pose='Idle',hx=206,hy=197,angle=-1.09+.019*soft*sin(t*2.4),flex=.07
 let sway=.16*sin(t*2.1)*soft, length=p==='flight'&&age>=158?0:45, spin=0, trail=0
 if(held||p==='flight'&&age<158){
  const u=held?0:age/158, pos=smooth(u), heldFor=held?age:g.chargeMs
  const wind=smooth(heldFor/215), start=t-u*.158
  bodyTurn=castBodyTurn(wind,u,m.still)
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
  angle=-1.17+soft*(.49*tension-.38*snap-.36*pull+.045*sin(t*5))
  flex=.10+soft*(.64*tension+.08*snap)
  spin=p==='fight'&&g.last>=0?smooth((age-g.last)/225)*2*pi:0
 }else if(p==='result'){pose=g.win?'JoyHold':'SadSlump'}
 else if(p!=='cast'){
  pose='Release';hx=286;hy=153
  let snap=p==='flight'?Math.exp(-(age-158)/139)*sin((age-158)*.025):0
  if(p==='flight')bodyTurn=(m.still?.33:1)*.056*sin(pi*cap((age-158)/320))**2
  const pull=p==='bite'?biteMotion(age).pull:p==='hit'?takeMotion(age,m.still).pull:0
  let turning=p==='retrieve'&&g.retrieveState.slowHeld
  angle=-.985+soft*(snap*.29+pull*(p==='hit'?.35:.085)+(p==='flight'?0:.021*sin(t*2))+(turning?.044*sin(t*12):0))
  flex=.08+(p==='hit'?.56:.13)*pull+.32*snap
  if(turning)spin=13*t
 }
 const rawX=ox+hx*k,rawY=oy+hy*k, len=135*sz, ll=len*(1-.36*flex*flex)
 const rootX=ox+159*k,rootY=oy+394*k
 const [x0,y0]=bodyGrip(rawX,rawY,rootX,rootY,bodyTurn)
 // Lock the release point exactly to the camera's launch pivot.
 const radius=p==='flight'&&age>=158?len:ll
 const tipX=pinX??(rawX+radius*cos(angle)),tipY=pinY??(rawY+radius*sin(angle))
 if(pinX!==undefined||bodyTurn!==0)angle=Math.atan2(tipY-y0,tipX-x0)
 const tx=m.X(tipX),ty=m.Y(tipY)
 const po={pose,ox,oy,k,bodyTurn,rootX,rootY,hx:m.X(x0),hy:m.Y(y0),tx,ty,angle,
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
 const x=m.X(ox),y=m.Y(oy),s=k*m.z
 if(!Layers.hasActor()&&x<420&&y<viewHeight&&x+320*s> -30&&y+420*s>0){
  c.save()
  // A real joint transform: both outfit and hand rotate around the hip.
  // Keep a little offscreen margin for the tilted hair and rod-side hand.
  if(po.bodyTurn){
   c.translate(m.X(po.rootX),m.Y(po.rootY))
   c.rotate(po.bodyTurn)
   c.translate(-m.X(po.rootX),-m.Y(po.rootY))
  }
  Wardrobe.draw(c,art,art[pose]?pose:'Idle',x,y,s,g.kit,Growth.stats(g.score,g.kit,60).level)
  c.restore()
 }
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
 const sag=Math.min(55,.14*d)*(taut?.75:1)*slack
 const lateral=p==='cast'?.42:paid?m.arc*(15*sin(t*11)+19)*z:taut?0:slack*6*sin(t*2)*z
 const mx=(po.tx+x)*.5+lateral,my=(po.ty+y)*.5+sag/scale
 const high=mo&&(g.b.isRaging||mo.warning>.15)
 const color=high?g.b.isRaging?'#ffd27b':'#ffeca9':'#fffdf2'
 const width=mo?1.3+.89*mo.tension:take?1.2+.85*take.taut:p==='cast'?1:1.2
 curve(po.tx,po.ty,mx,my,x,y,'#04334c66',width+1.34)
 curve(po.tx,po.ty,mx,my,x,y,color,width)
 if(mo&&!m.still&&mo.pull>.04){
  // A quick moving specular reflection travels from fish to rod.
  const u=cap((g.age-g.last)/220),v=1-u
  const px=u*u*po.tx+2*u*v*mx+v*v*x,py=u*u*po.ty+2*u*v*my+v*v*y
  c.save();c.globalAlpha=mo.pull
  ellipse(px,py,4.8,4.8,'#f7fff759');ellipse(px,py,2.1,2.1,'#ffffed')
  c.restore()
 }
}
function surfaceTug(x,y,age,still){
 const profile=biteProfile(),heavy=profile===Bites.tai
 for(const tap of profile.taps){
  const u=(age-tap.ms)/(heavy?826:318)
  if(u<0||u>=1)continue
  const r=8+(heavy?1-(1-u)**2:Math.sqrt(u))*tap.radius
  c.save()
  // Older water stays where it was displaced as the light rig skips.
  if(!still)c.translate((tap.side-biteMotion(age,profile).dx)*smooth(u*3),0)
  c.globalAlpha=(1-u)*.89
  ellipse(x,y+1,r,r*(heavy?.32:.24),'#03425fa3',3.8-u)
  ellipse(x,y,r,r*(heavy?.32:.24),'#fffde9',2.35-u)
  if(heavy){
   // A slow compression around the body of the float. The red tip remains clear.
   const lip=13+13*sin(pi*u)
   curve(-lip,0,-3,9,lip,0,'#d8ffff',2.9)
   for(const s of [-1,1]){
    curve(lip*s,0,lip*s*1.23,2,lip*s*1.61,0,'#8debf6',1.7)
    if(!still)ellipse((lip+4)*s,5,1.6,1.2,'white')
   }
  }else{
   const side=Math.sign(tap.side),px=x+side*(7+r*.34)
   curve(px,y,px+side*5,y-6,px+side*10,y-5,'#c4ffff',1.7)
   if(!still)ellipse(px+side*7,y-3-42*u*(1-u),1.35,2,'white')
  }
  c.restore()
 }
}
// Tai leaves a dark dimple with bright, broken foam around its edge.
// The far side of each ring is thinner and the near edge catches the light.
function deepWake(age,still,fade){
 const breath=still?0:sin(age*.014)
 c.save()
 c.globalAlpha=fade
 const pool=c.createRadialGradient(0,1,1,0,1,51)
 pool.addColorStop(0,'#001931ed')
 pool.addColorStop(.44,'#00395bbe')
 pool.addColorStop(1,'#00527100')
 c.save();c.scale(1,.38);ellipse(0,1,51,51,pool);c.restore()
 for(let j=0;j<3;j++){
  const u=still?.15+j*.29:(age/810+j/3)%1
  const r=15+u*50
  c.globalAlpha=fade*(1-u)*.85
  for(let side of [-1,1]){
   const shift=side*(.37+.17*breath)
   c.beginPath();c.ellipse(0,0,r,.32*r,0,shift+(side<0?pi:0),shift+2.66+(side<0?pi:0))
   c.lineWidth=1.3+(1-u)*1.6;c.strokeStyle=side>0?'#fff9dd':'#8feefd';c.stroke()
  }
 }
 c.globalAlpha=fade
 const r=15+breath*2
 ellipse(0,0,r,5,'#00213bc4')
 curve(-r-5,-1,-3,13,r+5,0,'#a5f8ff',3.2)
 curve(-r,-2,0,6,r,0,'#ffffec',1.75)
 for(let i=0;i<12;i++){
  const a=i*2.4+breath*.13,d=19+(i*13)%22
  ellipse(d*cos(a),d*.30*sin(a),i%3===0?2.4:1.15,1.05,'#e8ffffdc')
 }
 c.restore()
}
// Broken double wake for the fast reversing fish. Reduced motion keeps
// a static zigzag at the water contact, rather than moving the camera.
function sabaWake(age,still,fade){
 c.save()
 const head=still?sabaTrack(1075):sabaTrack(age)
 for(const side of [-1,1]){
  let px=0,py=0
  for(let i=1;i<=24;i++){
   const u=i/24,at=still?1075*(1-u):age-u*690
   if(at<0)break
   const tail=sabaTrack(at),width=side*(2.8+u*8)
   const x=tail.dx-head.dx-u*7,y=tail.dy-head.dy+width
   c.globalAlpha=fade*(1-u*u)
   line(px,py,x,y,'#083a65ab',4.4-2*u)
   line(px,py-1,x,y-1,side<0?'#d1faff':'#fffce0',2.7-1.5*u)
   if(i%4===2)ellipse(x-3,y+side*3,1.5,.9,'white')
   px=x;py=y
  }
 }
 c.globalAlpha=fade
 ellipse(0,0,12,4,'#002e46')
 ellipse(0,-1,13,4,'#abfbff',2)
 curve(-14,0,0,7,15,-1,'#fffff2',2)
 c.restore()
}
// A wake trails behind the moving point where line enters water. Unlike
// the brief pre-bite ripples, it persists for the entire open window.
function takeWake(a,still,motion){
 const {dx,dy,deep}=motion
 const fade=smooth(a/92),k=still?.76:1
 c.save()
 c.translate(-dx,-dy)
 for(let j=0;j<(deep?3:2);j++){
  const u=(a-j*79)/(still?520:694)
  if(u<0||u>=1)continue
  const r=9+(deep?(j?82:109):(j?42:58))*k*(1-(1-u)**2)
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
   const py=-4*u*(1-u)*((deep?19:6)+(j*17)%(deep?25:15))+8*u*sin(j*5)
   c.globalAlpha=(1-u*u)*.96
   ellipse(px,py,1.2+j%3*.60,1.7+j%4*.57,'#ebffff')
  }
 }
 c.translate(dx,dy)
 if(deep){deepWake(a,still,fade);c.restore();return}
 if(motion.saba){sabaWake(a,still,fade);c.restore();return}
 c.globalAlpha=fade
 ellipse(-2,2,15,5,'#00324fd9')
 ellipse(-2,1,13,3.4,'#7eeaf8',2)
 ellipse(0,0,8,2.2,'#e5ffff',1.7)
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const u=still?i/3:(i/3+a/560)%1
   const len=(28+66*u)*k
   c.globalAlpha=fade*(1-u*u)*.98
   const y=side*(4+8*u)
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
