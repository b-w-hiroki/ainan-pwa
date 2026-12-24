function ellipse(x,y,w,h,col,stroke=0){c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}}
function line(x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function curve(x,y,bx,by,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(bx,by,X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function poly(list,col){c.fillStyle=col;c.beginPath();for(let i=0;i<list.length;i+=2)c.lineTo(list[i],list[i+1]);c.closePath();c.fill()}
function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill()}
function label(x,y,str,size=14,col='#fff',bg='#032b40db'){
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px system-ui, sans-serif'
 const w=Math.ceil(c.measureText(str).width)+20;x=cap(x,w/2+5,385-w/2)
 if(bg)box(x-w/2,y-size*.5-6,w,size+13,12,bg)
 c.fillStyle=col;c.fillText(str,x,y);c.restore()
}
function spray(x,y,dt,radius){
 if(dt<0||dt>=1)return
 c.save();c.globalAlpha=(1-dt)**1.4
 for(let i=0;i<3;i++){let a=dt-i*.085;if(a>0)ellipse(x,y,radius*a,radius*a*.36,i===0?'white':'#b6ffff',3-i*.7)}
 for(let j=0;j<21;j++){
 let a=j*2.4,rx=cos(a)*radius*dt*.89,ry=sin(a)*radius*.27*dt-(19+(j*17)%42)*4*dt*(1-dt)
 ellipse(x+rx,y+ry,1+j%3,1.8+j%4,'#efffff')
 }
 c.restore()
}
// v18: recognizable underwater species silhouettes. The existing surface
// gate defines position and timing; the animal's tail and fins only decorate it.
function swim18(id,t,drive=0,still=false){
 const tai=id==='tai',saba=id==='saba',f=still?.28:1
 const phase=t*(tai?5.6:saba?12.8:8.9)
 return {depth:tai?15.5:saba?7.3:10.2,
  tail:sin(phase)*(.14+.24*cap(drive))*f,
  fin:sin(phase*.63+1.2)*(.1+.14*cap(drive))*f,
  pulse:sin(phase*.5)*f}
}
function fishShape(x,y,w,t,dir,opacity,tilt=0,id='aji',drive=0,still=false){
 const swim=swim18(id,t,drive,still),d=swim.depth,tai=id==='tai',saba=id==='saba'
 const ink=tai?'#173c51':saba?'#063651':'#073e54'
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(-dir*w/70,w/70);c.globalAlpha=opacity
 // Tail beat pivots around the caudal peduncle, not around the fish centre.
 c.save();c.translate(21,0);c.rotate(swim.tail)
 const fork=saba?10:tai?6.7:9
 poly([-3,-2,14,-fork,10,0,14,fork,-3,2],ink)
 c.restore()
 c.fillStyle=ink;c.beginPath();c.moveTo(-31,0)
 c.bezierCurveTo(-26,-d*.83,-13,-d,1,-d*.87)
 c.bezierCurveTo(10,-d*.66,17,-d*.26,23,-1.9)
 c.lineTo(23,1.9)
 c.bezierCurveTo(11,d*.49,4,d*.93,-10,d*.79)
 c.bezierCurveTo(-23,d*.73,-30,d*.32,-31,0);c.fill()
 if(w>=26){
  // Species-specific contours: bream dorsal spines, mackerel long fin,
  // horse mackerel high front dorsal and narrow fork.
  if(tai)poly([-20,-d*.6,-16,-d*1.14,-12,-d*.81,-9,-d*1.24,-5,-d*.86,0,-d*1.16,7,-d*.6],ink)
  else if(saba)poly([-12,-d*.76,-4,-d*1.56,4,-d*.79,11,-d*.4,16,-d*.65,19,-d*.19],ink)
  else poly([-13,-d*.82,-5,-d*1.42,3,-d*.73,12,-d*.34],ink)
  c.save();c.translate(-7,2);c.rotate(swim.fin)
  poly([-2,-1,13,6.5,9,1],tai?'#405665':'#246279')
  c.restore()
  // A subtle lateral line, not a flashing bite cue. No gradients or new images.
  curve(-22,2,-2,d*.31,17,1,tai?'#79909970':'#8bd5df65',saba?1.1:.8)
  ellipse(-23,-d*.18,1.15,1.12,'#9ecece9e')
 }
 c.restore()
}
// One painted bay, with a separate projection for objects on the water plane.
function sea(m,t,h){
 const vh=viewHeight, q=cap(m.dist/72)*m.fade, glide=m.still?.43:1
 const zoom=m.zoomIn*m.fade
 const horizon=.287-.058*q+.019*m.arc*glide-.072*zoom
 const sw=cap(1024*390/vh*(1.13+.22*m.arc*glide-.1*zoom),492,1120)
 const sh=vh<300?Math.min(1024,sw*vh/390):1024
 const sy=cap(307-horizon*sh,0,260)
 const crop=Math.min(1024-sy,sh)
 const sx=cap(30+(1536-sw-42)*smooth(q)*(.98+m.lat*.002)*glide,0,1536-sw)
 const scene=Harbor.view(g)
 const coast=(307-sy)/crop*vh
 const src=[sx,sy,sw,crop],dst=[0,0,390,vh]
 // Ignore subpixel drift after the camera settles. The projection and the
 // actual source rectangle are never rounded, only the repaint comparison.
 const key=[scene,g.spot,m.still,artRevision,h,...src.map(n=>Math.round(n*16)),Math.round(q*2048)].join(':')
 Layers.backdrop(key,g.time.now,()=>{
  Harbor.background(c,art,scene,src,dst,g.spot)
  let tone=c.createLinearGradient(0,coast,0,vh)
  tone.addColorStop(0,'rgba(4,61,135,0)');tone.addColorStop(.4,'rgba(1,80,130,'+(.045+q*.17)+')')
  tone.addColorStop(1,'rgba(0,67,105,'+(.015+q*.43)+')')
  c.fillStyle=tone;c.fillRect(0,coast,390,vh-coast)
 },()=>{
  Harbor.movement(c,scene,src,dst,t,m.still,g.spot)
  surface(m,t,h,vh,coast,scene,q,src,dst)
 })
}
function surface(m,t,h,vh,coast,scene,q,src,dst){
 if(scene===3){
  const opacity=g.phase==='cast'?1:g.phase==='flight'?1-smooth(m.flight/.2):g.phase==='result'?1-m.fade:0
  Harbor.festival(c,390,Math.min(68,vh*.093),cap(vh/825,.64,1),t,m.still,opacity)
 }
 // Wake pinpricks outside the float's reading area.
 for(let i=0;i<3;i++){
  let x=319-i*23-((t*3.2)%505)-q*109,y=coast-vh*(.10+i*.023)+5*sin(t*.65+i)
  if(x<-11||x>401||y<-10)continue
  for(let j of [-1,1])curve(x,y,x+j*2,y-4,x+j*(7+i),y-1+sin(t*3+i)*2,'#ffffffed',1.45)
 }
 // The moving wave field shares the exact source crop with the bay.
 Water16.paint(c,src,dst,t,m.still,g.spot,scene,[m.fx,m.fy],Environment19.profile(g.condition).waves)
 for(let j=0;j<8;j++){
  const d=5+10*j,side=j%2===0?-4.8:4.5
  let [x,y]=m.project(side,d)
  if(y<coast+32||y>h+22||x<-66||x>456||Math.hypot(x-m.fx,y-m.fy)<93)continue
  for(let i=0;i<6;i++){
   c.save();c.translate(x+sin(i*9.1+j)*33+14*sin(t*.61+j)+i*3,y+17*sin(18*i+t*.54));c.rotate(.28*sin(t*.7+i*.42));c.scale(m.z,m.z)
   poly([-9,0,-4,-1.7,5,0,8,-2,8,2,4,0,-4,1.6],'#0238534f');c.restore()
  }
 }

}
function floatBody(x,y,t,m,dip,air,hit,po){
 const waiting=g.phase==="cast"||air&&g.age<158,tug=g.phase==="bite"?biteMotion(g.age):hit?takeMotion(g.age,m.still):null
 c.save();c.translate(x,y)
 const k=(waiting?po.zoom*.72:air?mix(.72*po.zoom,1.08,smooth(m.flight/.19)):1.12+.47*m.zoomIn)*cap(H/500,.87,1)
 if(!air&&!hit){
  ellipse(0,1,16,4,'#03365e73')
  for(let i=0;i<3;i++){
   let u=(t*.62+i/3)%1
   c.globalAlpha=(1-u)*(tug?.32:.91)
   const rx=13+u*49,ry=4+u*12
   ellipse(0,2,rx,ry,'#cdfdff',1.9-1.4*u)
   curve(-rx*.8,ry*.58+1,-rx*.48,ry*1.1,-rx*.24,ry+1,'#fffcea',1.7)
  }
  c.globalAlpha=1
  // A low-contrast downstream tail reads as continuous current, not a bite.
  // The new drift ceases at the bounded displacement; the strike still
  // starts only from the held fish and the red stem's existing motion.
  if(g.phase==='retrieve'&&!g.practice&&g.driftCarry<Environment19.maxCarry){
   const flow=Environment19.profile(g.condition)
   if(flow.dx||flow.dy){
    const [ux,uy]=m.project(flow.dx,-flow.dy),[zx,zy]=m.project(0,0)
    const angle=Math.atan2(uy-zy,ux-zx)
    c.save();c.rotate(angle)
    const u=m.still?.4:(t*.65)%1
    c.globalAlpha=.32*(1-u)
    curve(-12-u*12,-3,-29-u*18,-7,-44-u*16,-4,'#b2e9ec',1.1)
    curve(-12-u*12,3,-28-u*16,7,-42-u*14,4,'#b2e9ec',1.1)
    c.restore()
   }
  }
  for(let i=0;i<9;i++){
   c.globalAlpha=cap(1-dip/45-i*.04)
   const v=sin(t*6+i)*3
   line(v-4+i*.29,5+3*i,v+5-i*.34,5+3*i,i<3?'#fff4d497':'#ff83618a',1.5)
  }
  c.globalAlpha=1
 }
 c.save()
 if(!air){c.beginPath();c.rect(-80,-120,160,121);c.clip()}
 c.translate(0,dip);c.rotate(waiting?-po.sway:air?(.88-.94*m.flight)*smooth(m.flight/.12):tug?tug.roll:.063*sin(t*3))
 c.scale(k,k)
 if(air)c.translate(0,waiting?14:14*(1-smooth((m.flight-.85)/.15)))
 line(0,-3,0,-34,'#0b263d',4.6)
 line(0,-32,0,-17,'#ffffe7',2.45);line(0,-34,0,-27,'#ff3d1a',3.5)
 line(0,-25,0,-24,'#142b3c',2.5)
 if(Harbor.view(g)>=2)ellipse(0,-8,8.2,14,'#fff9ce')
 ellipse(0,-8,6.8,12.7,'#082f43')
 let shine=c.createLinearGradient(-6,0,6,0)
 shine.addColorStop(0,'#a92c24');shine.addColorStop(.24,'#ff9260');shine.addColorStop(.52,'#ff4822');shine.addColorStop(1,'#ab211b')
 ellipse(0,-8,5.8,11.4,'#fff8da');ellipse(0,-12,5.8,7.4,shine)
 ellipse(-1.9,-15,1.05,2.5,'#fff0d9');line(-5.55,-6,5.55,-6,'#122f45',1.8)
 line(-5.2,-4,5.2,-4,'#ffbe40',1.35)
 c.restore()
 if(hit)takeWake(g.age,m.still,tug)
 else if(!air){curve(-11,0,0,3,11,0,'#fff',1.8);if(tug)surfaceTug(0,0,g.age,m.still)}
 c.restore()
}
function fishCue(f,m,h,t){
 if(f.spooked)return '警戒中'
 let [x,y]=m.project(f.x/UNIT,-f.y/UNIT)
 x+=sin(t*1.4+3*f.id)*5;y+=cos(t*2+f.id)*3
 if(x<5)return '◀ 左から接近'
 if(x>385)return '右から接近 ▶'
 if(y<h*.225)return '沖から接近'
 if(y>h-8)return '手前から接近'
 return f.interest>=65?'じっと見ている':f.interest>43?'追ってきた':'気づいた'
}
// Replace explanatory water labels with a short ripple at the edge the fish approaches from.
function approachCue(f,m,h,t,x,y){
 if(f.spooked)return
 const [u,v]=m.project(f.x/UNIT,-f.y/UNIT)
 if(u>=5&&u<=385&&v>=h*.225&&v<=h-8)return
 const angle=Math.atan2(v-y,u-x)
 c.save()
 c.translate(x,y);c.rotate(angle)
 for(let i=0;i<2;i++){
  const phase=m.still?.5:(t*1.3+i*.5)%1
  const a=m.still?54+i*7:65-14*phase
  c.globalAlpha=m.still?.86:Math.sin(Math.PI*phase)
  curve(a,-7,a-11,0,a,7,'#043958aa',4)
  curve(a,-7,a-11,0,a,7,'#fff4b4',2)
 }
 c.restore()
}
function target(po,h,t){
 if(g.plan)return selectedTarget(po,h,t)
 const d=castM(g.power),x=210+d*1.62+g.aim*1.38,y=h*(.701-.00342*d)
 const pulse=(t*1.1)%1
 c.save()
 c.setLineDash([2.8,6])
 curve(po.tx,po.ty,(po.tx+x)/2,Math.min(po.ty,y)-Math.min(57,h*.08),x,y,'#063c5b85',3.3)
 curve(po.tx,po.ty,(po.tx+x)/2,Math.min(po.ty,y)-Math.min(57,h*.08),x,y,'#fff9d8ef',1.65)
 c.setLineDash([])
 ellipse(x,y,28,10,'#05395326')
 ellipse(x,y,21+pulse*19,8+pulse*7,'rgba(225,255,255,'+(1-pulse)*.86+')',1.6)
 ellipse(x,y,24,9,'#fffef2',1.75);ellipse(x,y,13,4.7,'#fffef2c2',1.1)
 ellipse(x,y,3.3,1.95,'#ffdf76')
 c.translate(x,y-9+sin(t*3)*2)
 poly([-7,-12,0,-9,7,-12,0,-1],'#0a3753')
 poly([-6,-12,0,-10,6,-12,0,-3],'#ffdc5a')
 c.restore()
}
function notice(x,y,str){
 c.save()
 c.font='bold 14px "Noto Sans CJK JP", sans-serif'
 c.textAlign='center';c.textBaseline='middle'
 const w=c.measureText(str).width+28
 x=cap(x,w/2+5,385-w/2)
 c.translate(x,y)
 c.shadowColor='#023452';c.shadowBlur=5;c.shadowOffsetY=1.6
 c.strokeStyle='#003f69a0';c.lineWidth=3.7;c.strokeText(str,0,0)
 c.fillStyle='#fffce5'
 c.fillText(str,0,0)
 c.restore()
}
function souvenir(h,fish,a,still){
 if(!art[portraitName(fish)]){
  // The catch is already recorded, even when an optional picture is missing.
  if(a>470)label(195,h*.41,fish.name+'　'+g.castDist.toFixed(1)+' m',20)
  return
 }
 const k=smooth((a-92)/(still?110:470)),top=cap(60*390/(canvas.clientWidth||390),49,75)
 const margin=viewHeight===h?8:Math.max(h*.023,(viewHeight<720?139:168)*390/(canvas.clientWidth||390)-(viewHeight-h))
 const wide=viewHeight===h&&h<330
 const room=wide?h*.86:Math.max(178,h-top-margin)
 const factor=wide?room/500:Math.min(1,room/487,(viewHeight-92)/487)
 const scale=factor*(still?1:.93+.07*k)
 const w=335,ph=420,fh=486
 const y=(wide?h*.50:top+room*.5)+(still?0:wide?10:35)*(1-k)
 c.save();c.globalAlpha=k
 c.fillStyle='#002c4a75';c.fillRect(0,0,390,viewHeight)
 c.translate(195,y);c.scale(scale,scale);c.rotate(still?0:-.035-(1-k)*.06)
 c.shadowColor='#00223eb0';c.shadowBlur=28;c.shadowOffsetY=9
 box(-w/2-9,-fh/2,w+18,fh,3,'#fffbef');c.shadowColor='transparent'
 const tai=fish.id==='tai'
 // Select the outfit worn on this cast, before the just-earned promotion.
 if(g.kit.cap&&Growth.stats(Math.max(0,g.score-1),g.kit,60).level>=5){
  const im=art.masters,col=tai?0:fish.id==='aji'?1:2
  const panel=im.width/3,sw=panel-6,sh=sw*ph/w
  c.drawImage(im,col*panel+3,(im.height-sh)/2,sw,sh,-w/2,-fh/2+9,w,ph)
 }else if(fish.id==='saba'){
  const im=art.sabaPortrait,sw=Math.min(im.width,im.height*w/ph),sh=sw*ph/w
  c.drawImage(im,(im.width-sw)*.5,(im.height-sh)*.5,sw,sh,-w/2,-fh/2+9,w,ph)
 }else c.drawImage(art.portrait,tai?3:771,0,762,955,-w/2,-fh/2+9,w,ph)
 c.textBaseline='middle';c.fillStyle='#123851';c.font='900 27px "Noto Serif CJK JP",serif'
 c.fillText(fish.name,-w/2+7,211)
 c.fillStyle='#346076';c.font='bold 16px "Noto Sans CJK JP",sans-serif'
 c.textAlign='right';c.fillText(Spots.names[g.spot]+'  '+g.castDist.toFixed(1)+' m',95,211)
 c.save();c.translate(136,206);c.rotate(-.12)
 ellipse(0,0,24,24,'#d94a2b',2.2);ellipse(0,0,20,20,'#d94a2b',1)
 c.fillStyle='#c84227';c.textAlign='center';c.font='900 15px "Noto Serif CJK JP", serif';c.fillText('釣果',0,0)
 c.restore();c.restore()
}
function paint(){
 const h=H,t=g.time.now*.001,p=g.phase,a=g.age,f=g.target,fight=p==='fight',res=p==='result',cast=p==='cast',ret=p==='retrieve',air=p==='flight',angry=fight&&g.b.isRaging
 const landing=res&&g.win&&g.fromPhase==='fight'&&a<940
 const motionAge=landing?g.endAge+a:a, motionPhase=landing?'fight':p
 const m=camera(g,h,$('gentle').checked),mo=fight||landing?fightMotion(g,m,t,motionAge,h,angry):null
 if(landing)Fight13.land(g,mo,m,h)
 const po=rodPose(m,h,motionPhase,motionAge,t,angry,mo)
 c.save();c.lineCap='round';c.lineJoin='round'
 sea(m,t,h)
 if(Layers.retainedResult()){
  c.restore()
  return {x:m.fx,y:m.fy,m}
 }
 Layers.foreground(m,h,po)
 const tug=p==='bite'?biteMotion(a):null
 const take=p==='hit'?takeMotion(a,m.still):null
 let x=m.fx+(take?take.dx:tug&&!m.still?tug.dx:0),y=m.fy+(take?take.dy:0)
 if(air&&a<158){x=po.floatX;y=po.floatY}
 if(mo){x=mo.x;y=mo.y}
 const focus=g.fishies.reduce((a,b)=>a.interest>=b.interest?a:b)
 if(!res&&!fight)for(let i=0;i<g.fishies.length;i++){
  const q=g.fishies[i];if(f&&q!==f)continue
  let [fx,fy]=m.project(q.x/UNIT,-q.y/UNIT)
  const baseX=fx
  fx+=sin(t*1.4+3*i)*5;fy+=cos(t*2+i)*3
  if(fx<-70||fx>460||fy<h*(air||cast?.33:.242)||fy>h+48)continue
  const interested=q.interest>=20,large=q.fishDef.id==='tai',dir=interested?(m.fx>baseX?1:-1):q.fishDef.id==='saba'?(q.crossDir||1):i%2?1:-1
  let tilt=interested?Math.atan2(y-fy,Math.abs(x-fx))*dir*.7:.18*sin(t+i)
  let w=(large?88:70)*cap(.86*m.z,.52,1.2)
  if(p==='bite'||p==='hit'){
   const u=take?1:smooth(a/(large?362:153)),peck=take?take.taut:tug.pull
   fx=mix(fx,x-dir*(37-peck*8),u);fy=mix(fy,y+12-peck*6,u)
   tilt=mix(tilt,-.21*dir,u)
   if(take){
    fy+=take.pull*(large?15:5);tilt+=(large?.58:.16)*dir*take.pull
   }
  }
  c.save()
  const drive=q.spooked?1:q.dashUntil>g.time.now?.96:take?.82:tug?.45+.5*tug.pull:cap(q.interest/100)
  fishShape(fx,fy,w,t+i,dir,(interested?.62:.38)*cap((fy/h-.22)*9)*(take?1-.70*take.taut:1),tilt,q.fishDef.id,drive,m.still)
  if(!f)Lure13.paint(g,q,fx,fy,w,t,dir,tilt,m)
  if(interested&&ret&&!m.still&&!q.spooked)pursuitWake(fx,fy,w,dir,tilt,t+i,q.interest/100)
  if(interested&&ret){let u=(t*1.37+i)%1;ellipse(fx,fy-6,9+u*15,2+u*5,'rgba(212,253,255,'+(.58*(1-u))+')',1.3)}
  c.restore()
 }
 if(res&&!g.win)Escape14.paint(g,m,h,t)
 if(!Layers.hasPier())pier(m,h)
 if(!res||!g.win||landing)drawActor(m,po,motionPhase,angry)
 if(landing){
  const lastFish=battling(x,y,t,motionAge,h,false,f.fishDef,mo)
  leader(po,lastFish.mouthX,lastFish.mouthY,motionPhase,t,m,mo)
  lastFish.draw()
 }
 if(cast){
  if(g.held||g.plan||detailed())target(po,h,t)
  leader(po,po.floatX,po.floatY,p,t,m,null)
  floatBody(po.floatX,po.floatY,t,m,0,true,false,po)
 }
 else if(!res){
  const dip=air?0:take?take.dip:tug?tug.dip:
      ret?1.5*sin(t*3)+13*Math.exp(-a/205)*sin(a*.023):0
  const opponent=fight?battling(x,y,t,a,h,angry,f.fishDef,mo):null
  // As the fish breaks the surface, move the line from its last contact
  // on the water to the emerging jaw. Avoid jumping the full fish length.
  let attachX=fight?opponent.mouthX:x,attachY=fight?opponent.mouthY:y
  if(fight&&a<190){
   const entry=takeMotion(g.strikeAge,m.still),lift=smooth(a/190)
   attachX=mix(m.fx+entry.dx,attachX,lift);attachY=mix(m.fy+entry.dy,attachY,lift)
  }
  leader(po,attachX,attachY,p,t,m,mo)
  if(fight){
   opponent.draw()
   if(a<380){
    const entry=takeMotion(g.strikeAge,m.still)
    spray(m.fx+entry.dx,m.fy+entry.dy,a/380,m.still?39:74)
   }
  }
  else{
   if(air&&a>=158){
    const by=m.Y(m.groundY)
    ellipse(x,by,10,3,'#002e4a60')
    const len=16+31*m.arc, slope=.87-m.flight*1.31
    c.save();c.globalAlpha=m.arc*(m.still?.24:.84)
    for(let i=0;i<3;i++){
     const a0=x-11-i*4, b0=y+5+i*5
     curve(a0,b0,a0-len*.41,b0+slope*len*.37,a0-len+9*i,b0+slope*(len-8*i)+1,'#dcf9ff',1.6-i*.3)
    }
    c.restore()
   }
   if(ret){
    spray(x,y,a/680,89)
    if(g.retrieveState.slowHeld||g.time.now-g.swirlAt<315){
     for(let i=0;i<5;i++){let u=(t*2+i/5)%1;ellipse(x+37*u,y-24*u,7+9*u,3+3*u,'rgba(223,253,255,'+(.88*(1-u))+')',1.4)}
    }
    if(a>650&&focus.interest>=20){
     if(detailed())notice(x,y-86*cap(H/500,.84,1),fishCue(focus,m,h,t))
     else approachCue(focus,m,h,t,x,y)
    }
   }
   floatBody(x,y,t,m,dip,air,p==='hit',po)
   if(ret&&a<620&&detailed()){c.globalAlpha=1-smooth((a-390)/230);notice(x,y-90,g.plan?g.castDist.toFixed(1)+' m 着水　ずれ '+missText(g.deviation):powerM(g.power)+(g.landedClose?' m　魚のそばに着水':' m　着水'))}
  }
 }
 if(res){
  if(g.win)souvenir(h,f.fishDef,Math.max(0,a-(m.still?280:485)),m.still)
  else if(detailed()&&a>760){c.globalAlpha=smooth((a-760)/380);notice(216,h*.43,g.fromPhase==='retrieve'?'仕掛けを回収':'逃げられた…')}
 }
 c.restore()
 return {x,y,m}
}
