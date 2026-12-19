// Aji darts after a twitch, tai turns when the lure rests, saba crosses
// the line of the cast. All distances are in the same plane as the cast.
// These responses never bypass the original two-decision gate.
const Lure13=(()=>{
 const lane=4.2, legMs=3200, halfBand=3.5
 function position(scene){
  const f=scene.fishies.find(q=>q.fishDef.id==='saba')
  if(!f||f.lane)return
  // Keep the chosen mark at the centre of the lane. The school itself
  // starts west of that mark and stays there through the cast animation.
  const [x,y]=Spots.local(0,0,scene.spot),[east,north]=Spots.local(1,0,scene.spot)
  f.lane={x:f.x,y:f.y,dx:east-x,dy:y-north}
  cross(f,0)
 }
 function enter(scene){
  if(scene.practice)return
  position(scene)
  const f=scene.fishies.find(q=>q.lane)
  if(f)scene.retrieveState.lane=f.lane
 }
 function cross(f,age){
  const l=f.lane
  const v=age/legMs%2
  f.offset=lane*(1-2*Math.abs(v-1))
  f.x=l.x+f.offset*UNIT*l.dx;f.y=l.y+f.offset*UNIT*l.dy
  f.crossDir=v<1?1:-1
 }
 function track(scene){
  const l=scene.retrieveState.lane
  if(!l)return
  const x=(scene.x-l.x)/UNIT,y=(scene.y-l.y)/UNIT
  const depth=Math.abs(y*l.dx-x*l.dy),along=x*l.dx+y*l.dy
  l.active=depth<=halfBand&&Math.abs(along)<=lane+.35
  l.along=along
 }
 function move(scene,ms){
  const s=scene.retrieveState
  track(scene)
  s.rest=s.action==='idle'?(s.rest||0)+ms:0
  for(const f of scene.fishies){
   if(f.crossDir&&!f.intercept){
    // Patrol the same shoal after a miss. A stopped lure can catch the
    // return pass. Neither rendering nor the frame rate rolls a new heading.
    cross(f,scene.age)
    continue
   }
   const dx=scene.x-f.x,dy=scene.y-f.y,d=Math.hypot(dx,dy)
   if(d<=UNIT||f.interest<20||f.spooked)continue
   const speed=f.fishDef.retrieve.followSpeed
   const dash=f.dashUntil>scene.time.now?1.65:1
   const step=Math.min(1,speed*dash*ms/1000/d)
   f.x+=dx*step;f.y+=dy*step
  }
 }
 function respond(scene,f,d,visible){
  const s=scene.retrieveState,id=f.fishDef.id,now=scene.time.now
  // Keep distant idle fish from stealing a lure parked in the passing
  // school's path. An already engaged fish always gets to finish its chase.
  if(id!=='saba'&&s.lane?.active&&d>4.75*UNIT&&f.interest<20)visible=false
  const before=f.interest
  updateFishInterest(f,{distance:visible?d:Infinity,action:s.action,appeal:s.appeal,baitType:'worm',env:{}})
  if(f.spooked||!visible)return
  if(id==='saba'&&!f.intercept){
   // The light streak has to reach the lure, not the other way around.
   const lead=(s.lane.along-f.offset)*f.crossDir
   const near=s.lane.active
   if(near&&lead>=-.35&&lead<=lane&&s.decisionCount>=2&&s.action==='idle'){
    f.intercept=true
    f.interest=Math.max(48,f.interest)
    f.dashUntil=now+430
    s.crossed=false
   }else{
    if(near&&lead<-.35&&s.decisionCount>0)s.crossed=true
    f.interest=Math.min(18,f.interest)
    f.state='cruise'
    return
   }
  }
  if(id==='aji'&&s.twitchUntil>now&&s.twitchUntil!==f.lastTwitch){
   // One burst per distinct flick, independent of the interest tick.
   f.lastTwitch=s.twitchUntil
   f.dashUntil=now+480
   f.interest+=17
  }
  if(id==='tai'){
   // A moving lure can attract a tai but it needs a quiet moment to turn.
   if(s.rest<600){
    f.turnAt=0
    f.interest=Math.min(70,f.interest)
   }else if(before>=20&&s.decisionCount>=2&&!f.turnAt){
    f.turnAt=now
    f.interest+=9
   }
  }
  f.interest=Math.min(100,f.interest)
  f.state=f.interest>=f.fishDef.retrieve.biteThreshold?'biteReady':
   f.interest>=70?'inspect':f.interest>=45?'follow':f.interest>=20?'noticed':'cruise'
  if(f.state==='biteReady'&&s.decisionCount>=2&&d<=48)s.lured=id
 }
 function hint(scene){
  const s=scene.retrieveState
  if(scene.time.now<scene.warnUntil)return
  if(s.decisionCount===1&&scene.time.now-s.lastMoveDecisionAt>1800)return
  const f=s.lane?.active&&scene.fishies.find(q=>q.crossDir&&!q.intercept)
  if(f){
   if(!s.decisionCount)return {title:'銀の筋が横切る',sub:'少し巻いて、進む先で止めよう'}
   if(s.slowHeld||s.decisionCount<2)return {title:'銀の筋を待つ',sub:scene.mode==='A'||!s.slowHeld?'「待つ」で進路の先に止めよう':'指を離して進路の先に止めよう'}
   return {title:s.crossed?'折り返しを待とう':'銀の筋が近づく',sub:'動かさずにウキを見よう'}
  }
  const focus=scene.fishies.reduce((a,b)=>a.interest>=b.interest?a:b)
  if(focus.interest<20||s.decisionCount===0)return
  if(focus.fishDef.id==='tai'&&s.slowHeld)return {title:'大きな影が寄った',sub:scene.mode==='A'?'「待つ」を押そう':'指を離して反転を待とう'}
  if(focus.dashUntil>scene.time.now&&s.decisionCount>=2)return {title:'魚が走った',sub:'止めてウキの赤い先を見よう'}
 }
 // x,y mark the bright head of a diagonal glint with a tapered silver tail.
 // In both the lens and the fishing view the streak trails behind the fish.
 function silver(x,y,width,t,still,dir=1){
  const u=still?.6:.5+.5*sin(t*6)
  c.save()
  c.translate(x,y);c.scale(dir,1)
  const h=cap(width*.22,7,12)
  // A cool dark edge separates this mark from the fine white fishing line.
  // Tapered flecks run back from the head rather than pulsing like a bite.
  poly([-width,3,-width*.36,-h*.4,0,-h*.45,4,0,0,h*.4,-width*.27,h*.27],'#033960b5')
  curve(-width,2,-width*.53,-2,0,0,'#44dffcbf',h*.48)
  curve(-width*.82,1,-width*.4,-1,0,0,'#f6ffff',2.25)
  for(const sign of [-1,1]){
   curve(-width*.57,sign*h,-width*.3,sign*h*.21,-1,sign*2,'#084a74ab',3.1)
   curve(-width*.57,sign*h,-width*.3,sign*h*.21,-1,sign*2,'#d2fbff',1.55)
   const slide=still?.37:(t*1.7+(sign+1)*.25)%1
   ellipse(-width*(.49+.41*slide),sign*h*(.46+.49*slide),3.2-slide*2,.92,'#d3feff')
  }
  const tip=h*(.45+.26*u)
  ellipse(0,0,tip*1.52,tip*.58,'#035282aa')
  poly([-tip*2.4,0,-tip*.4,-1.2,0,-tip,tip*.4,-1.2,tip*1.7,0,tip*.3,1.2,0,tip,-1,1.2],'#fffeea')
  c.restore()
 }
 function paint(scene,f,x,y,w,t,dir,tilt,m){
  if(scene.phase!=='retrieve'&&!(scene.phase==='flight'&&f.lane&&m.flight>.68))return
  if(f.spooked)return
  c.save()
  if(f.fishDef.id==='saba'){
   if(!f.intercept){
    c.translate(x,y-9)
    if(scene.phase==='flight')c.globalAlpha=smooth((m.flight-.68)/.28)
    const {dx,dy}=f.lane
    c.rotate(Math.atan2(H*(.01292*dx+.019*dy),25*dx-17*dy))
    silver(f.crossDir*w*.39,-2,w*1.38,t,m.still,f.crossDir)
   }else if(f.dashUntil>scene.time.now){
    c.globalAlpha=cap((f.dashUntil-scene.time.now)/430)
    silver(x,y-9,w*.92,t,m.still,dir)
   }
  }else if(f.dashUntil>scene.time.now){
   const u=1-(f.dashUntil-scene.time.now)/480
   c.translate(x,y);c.rotate(tilt);c.scale(dir,1)
   for(let j=0;j<3;j++){
    const k=m.still?0:u*13
    ellipse(-w*(.42+.13*j)-k,(j%2?1:-1)*(j*3+1+k*.25),3.8-j,1.7-j*.23,'rgba(220,255,250,'+(.84*(1-u))+')',1.3)
   }
  }else if(f.turnAt&&scene.time.now-f.turnAt<780){
   const u=(scene.time.now-f.turnAt)/780,k=m.still?.52:smooth(u)
   c.translate(x,y);c.rotate(tilt);c.scale(dir,1)
   c.globalAlpha=sin(pi*u)*.89
   curve(-w*.46,-7,-w*.74,-9-17*k,-w*.09,-12-24*k,'#bdf6ff',1.6)
   curve(-w*.46,-4,-w*.6,-6-12*k,-w*.07,-12-14*k,'#ffdfab',1.32)
   curve(-w*.21,0,-w*.05,-10,w*.29,-2,'#ffc49f',2.1)
  }
  c.restore()
 }
 return {position,enter,move,respond,hint,silver,paint}
})()
