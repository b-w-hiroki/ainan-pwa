// Scenic layers are cosmetic. Their only inputs are the existing rank and the local view choice.
const Harbor=(()=>{
 const names=['昼の港','帰り船','夕映え','灯まつり']
 const levels=[1,3,5,8]
 const stage=(count,kit)=>{
  const lv=Growth.stats(count,kit,60).level
  return lv>=levels[3]?3:lv>=levels[2]?2:lv>=levels[1]?1:0
 }
 // A scene choice lasts for this page, until the next unlock. It never enters the save.
 let selected=null
 function view(scene){
  // A catch changes the port on return, not while the fish is being lifted.
  const caught=scene.phase==='result'&&scene.win?1:0
  const top=stage(scene.score-caught,scene.kit)
  const trial=Growth.stats(scene.score-caught,scene.kit,60).trial
  return selected?.top===top&&trial===selected.trial?selected.id:top
 }
 function select(scene,id){
  const top=stage(scene.score,scene.kit)
  selected=Number.isInteger(id)&&id>=0&&id<top?{id,top,trial:Growth.stats(scene.score,scene.kit,60).trial}:null
 }
 function stroke(ctx,color,width,...xy){
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1])
  ctx.stroke()
 }
 function shape(ctx,color,...xy){
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1])
  ctx.closePath();ctx.fill()
 }
 function oval(ctx,x,y,w,h,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
 }
 function light(ctx,x,y,r,intensity){
  const color=ctx.createRadialGradient(x,y,0,x,y,r)
  color.addColorStop(0,'rgba(255,232,129,'+intensity+')')
  color.addColorStop(.32,'rgba(255,151,52,'+intensity*.65+')')
  color.addColorStop(1,'rgba(255,108,22,0)')
  ctx.fillStyle=color;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 // A small working boat on the far side of the bay, well behind the casting range.
 function boat(ctx,x,y,k,t,dusk){
  ctx.save();ctx.translate(x,y+1.2*sin(t*1.6));ctx.scale(k,k)
  const white=dusk?'#f9c78b':'#fffcde',side=dusk?'#735b70':'#7db8d5'
  for(let j=0;j<12;j++){
   const u=j*1.19+t*1.32,w=(13-j)*3.7
   stroke(ctx,j%3?'#05285466':dusk?'#ffd279a0':'#cbfaf8a0',1.7,
    3+sin(u)*4-w,2+j*2.5,7+sin(u)*4+w,2+j*2.5)
  }
  for(let j=0;j<7;j++){
   const a=(t*.41+j/7)%1
   ctx.globalAlpha=(1-a)*.77
   stroke(ctx,white,1.36,42+92*a,-1+8*a+sin(28*a),30+83*a,6*a)
  }
  ctx.globalAlpha=1
  ctx.rotate(.016*sin(t*1.78))
  stroke(ctx,'#303547',2,9,-14,9,-61)
  stroke(ctx,white,1,8,-61,8,-14)
  stroke(ctx,'#232f48',1,-43,-18,9,-54,37,-18)
  shape(ctx,'#103551',-54,-22,-38,-15,46,-17,42,-4,27,1,-36,0)
  shape(ctx,white,-52,-20,-30,-14,44,-15,42,-8,-32,-6,-43,-9)
  shape(ctx,'#df5639',-43,-6,41,-6,31,-3,-36,-2)
  shape(ctx,side,-23,-16,-20,-31,11,-31,16,-15)
  shape(ctx,white,-23,-15,-20,-31,-9,-31,-9,-15)
  shape(ctx,'#183958',-20,-22,-18,-29,-11,-29,-11,-22)
  shape(ctx,'#223556',-7,-29,9,-29,12,-22,-7,-22)
  stroke(ctx,white,2,-1,-30,-1,-22)
  stroke(ctx,'#153347',4,-24,-32,16,-32)
  stroke(ctx,white,2.4,-24,-33,16,-33)
  for(const bx of [-31,19,32]){oval(ctx,bx,-12,3.6,5,'#133343');oval(ctx,bx,-13,1.8,3,side)}
  // The split tail and sun disc give the pennant a distinct silhouette as it ripples.
  const wave=3*sin(t*2.7)
  shape(ctx,'#ad332b',10,-60,25,-57,46,-57+wave,40,-50+wave,47,-44+wave,27,-44,10,-45)
  shape(ctx,'#ff7441',10,-60,24,-58,46,-57+wave,40,-51+wave,22,-55,10,-51)
  oval(ctx,22,-52,5,5,'#ffed9e')
  stroke(ctx,white,1,11,-61,25,-58,46,-58+wave)
  for(let i=0;i<5;i++){
   const xx=-36+i*8,yy=-23-i*5.5
   shape(ctx,['#ffcb49','#ec6542','#36b7ae'][i%3],xx,yy,xx+6,yy-4,xx+4,yy+6+sin(t*3+i)*2)
  }
  if(dusk){light(ctx,-3,-25,20,.86);oval(ctx,-3,-25,2.4,2,'#fff5a0')}
  ctx.restore()
 }
 // Same source rectangle in the normal view and telescope so features don't drift.
 function paint(ctx,images,id,src,dst,t,still,spot=0){
  background(ctx,images,id,src,dst,spot)
  movement(ctx,id,src,dst,t,still,spot)
 }
 function background(ctx,images,id,src,dst,spot){
  const [x,y,w,h]=dst
  ctx.drawImage(images[shoreName(id,spot)]||shoreFallback,...src,...dst)
  if(id!==3)return
  const start=y-src[1]*h/src[3],tint=ctx.createLinearGradient(0,start,0,start+1024*h/src[3])
  tint.addColorStop(0,'#21175b8a');tint.addColorStop(.26,'#5926664a')
  tint.addColorStop(.57,'#180d5155');tint.addColorStop(1,'#03173a33')
  ctx.fillStyle=tint;ctx.fillRect(x,y,w,h)
 }
 function movement(ctx,id,src,dst,t,still,spot){
  if(!id)return
  const [sx,sy,sw,sh]=src,[x,y,w,h]=dst,dusk=id>=2
  if(still)t=0
  ctx.save()
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  ctx.translate(x,y);ctx.scale(w/sw,h/sh);ctx.translate(-sx,-sy)
  ctx.lineCap='round';ctx.lineJoin='round'
  if(id===3){
   for(let i=0;i<28;i++){
    const xx=8+i*14,yy=(spot?345:290)-5*cos(i*.8)
    if(xx<sx-14||xx>sx+sw+14)continue
    light(ctx,xx,yy,12,.72)
    oval(ctx,xx,yy,2.5,3.1,i%2?'#ff9c43':'#ffefa3')
    for(let j=0;j<6;j++){
     const a=sin(i+1.5*t+4*j),ry=(spot?380:325)+4*j+j*j*.48+2*a
     stroke(ctx,i%2?'#ff963a90':'#ffd86e80',1.38,xx+a*4-5,ry,xx+a*4+2+j,ry)
    }
   }
  }
  if(dusk&&sx<(spot?318:431)+36&&sx+sw>(spot?318:431)-36){
   light(ctx,spot?318:431,spot?186:252,35,.48+.18*sin(t*1.4))
   for(let j=0;j<16;j++){
    const a=sin(1.7*t+j*7),xx=(spot?318:431)+4*a,yy=(spot?378:332)+j*6+3*a
    stroke(ctx,'#ffbd5a82',1.2,xx-3-j*.26,yy,xx+5,yy)
   }
  }
  const xpos=352+42*cos(t*.068)
  if(sx<xpos+165&&sx+sw>xpos-60)boat(ctx,xpos,spot?413:363,1.05,t,dusk)
  if(id===3&&sx+sw>750&&sx<1000)boat(ctx,845+51*cos(t*.079),340,.72,t+3,true)
  ctx.restore()
 }
 // Lanterns hang above the fishing pier only. Fade the foreground away as the camera departs.
 function festival(ctx,width,y,s,t,still,opacity=1){
  if(opacity<=0)return
  if(still)t=0
  ctx.save();ctx.globalAlpha*=opacity
  ctx.translate(0,y);ctx.scale(s,s)
  const w=width/s,drop=Math.min(39,w*.103)
  ctx.beginPath();ctx.moveTo(-5,-6);ctx.quadraticCurveTo(w*.49,2*drop+5,w+5,-8)
  ctx.strokeStyle='#401f2bee';ctx.lineWidth=1.8;ctx.stroke()
  const total=Math.max(5,Math.round(w/49))
  for(let i=0;i<total;i++){
   const u=(i+.48)/total,x=w*u,y0=4*u*(1-u)*(drop+6)-6-2*u
   ctx.save();ctx.translate(x,y0);ctx.rotate(.082*sin(1.69*t+i*.84))
   const pale=i%3===1
   const l=8+4*(i%2)
   stroke(ctx,'#311c2e',1.6,0,0,0,l)
   ctx.translate(0,l+12)
   light(ctx,0,0,34,.68)
   oval(ctx,0,0,10,13,'#623043')
   const glow=ctx.createLinearGradient(-10,0,10,0)
   const cols=pale?['#ef9144','#fff2ae','#fff9d1','#f2963e']:['#b72832','#ff7332','#ffbf55','#db3126']
   for(let j=0;j<4;j++)glow.addColorStop(j/3,cols[j])
   oval(ctx,0,0,9.5,12.1,glow)
   for(let i=-3;i<=3;i++){
    const r=9*Math.sqrt(1-(i/4)**2)
    stroke(ctx,'#992c274f',.6,-r,i*3,r,i*3)
   }
   for(const j of [-12,10]){ctx.fillStyle='#371935';ctx.fillRect(-5,j,10,3)}
   if(!pale){
    shape(ctx,'#fff4ba',-6,-1,-2,-3,3,0,6,-2,6,2,3,1,-2,3)
    oval(ctx,-3,-.3,.86,.86,'#af3937')
   }else oval(ctx,0,0,3.65,3.65,'#e54a2d')
   stroke(ctx,'#f2a342',1.6,0,13,0,17)
   shape(ctx,'#d5372b',0,16,-2.2,22,2.2,22)
   ctx.restore()
  }
  ctx.restore()
 }
 // Drone view uses a warm western reflection outside the sighting fan.
 function aerial(ctx,id,h){
  if(id<2)return
  const grad=ctx.createLinearGradient(0,0,390,h*.28)
  grad.addColorStop(0,'#46246183');grad.addColorStop(.59,'#e6574c53')
  grad.addColorStop(.81,'#ffb04877');grad.addColorStop(1,'#371a5077')
  ctx.save();ctx.fillStyle=grad;ctx.fillRect(0,0,390,h)
  if(id===3){ctx.fillStyle='#21094144';ctx.fillRect(0,0,390,h)}
  ctx.restore()
 }
 return {stage,names,levels,select,view,paint,background,movement,festival,aerial}
})()
