// One provisional mark for both instruments. Editing never mutates the committed mark.
const scout={open:false,review:null,mode:'drone',zoom:2,draft:null,drag:null,spot:0,fishies:[]}
function scoutDetails(expanded){
 scout.drag=null
 $('scPanel').hidden=!expanded
 $('scDetails').setAttribute('aria-expanded',String(expanded))
}
function openScout(review=false){
 const revisit=review===true
 if(!ready||scout.open||g.held||ptr!==null||overlayOpen())return
 if(revisit?(g.phase!=='result'||g.fromPhase!=='retrieve'||g.practice||g.win):g.phase!=='cast')return
 scoutDetails(false)
 scout.open=true;scout.mode='drone';scout.zoom=2;scout.drag=null
 scout.spot=g.spot;scout.fishies=revisit?Spots.fish(g.spot):g.fishies
 const rate=Growth.stats(g.score,g.kit,60).rate
 scout.review=revisit?{d:g.castDist,theta:g.angle,rate}:null
 scout.draft=revisit?Aim6.select(g.castDist,g.angle,rate):g.plan?{...g.plan}:Aim6.select(60,0,rate)
 $('gearScout').hidden=revisit
 $('previousSplash').hidden=!revisit
 $('leave').setAttribute('aria-label',revisit?'変更せず結果に戻る':'変更せず港に戻る')
 render()
}
function closeScout(accept){
 if(!scout.open)return
 if(accept){
  if(!Spots.reachable(scout.draft))return
  if(scout.review){g.spot=scout.spot;g.reset();g.lastMark=null}
  else if(g.spot!==scout.spot){
   g.spot=scout.spot;g.fishies=scout.fishies;g.lastMark=null
  }
  g.plan={...scout.draft};g.aim=0;g.power=.55
 }
 scoutDetails(false)
 scout.open=false;scout.review=null;scout.drag=null;render()
}
function switchStance(){
 if(!scout.open||scout.drag||dialog.open||$('gearDialog').open)return
 const to=1-scout.spot
 scout.draft=Spots.convert(scout.draft,scout.spot,to)
 scout.spot=to;scout.fishies=to===g.spot&&!scout.review?g.fishies:Spots.fish(to)
 render()
}
function switchView(mode){
 scout.drag=null;scout.mode=mode;render()
}
function scoutLayout(){
 const {top,left,width}=canvas.getBoundingClientRect(),k=390/width
 const foot=$('finderFoot').getBoundingClientRect()
 const y1=($('viewHead').getBoundingClientRect().bottom-top)*k
 const y2=(foot.top-top)*k
 const high=Math.max(32,y2-y1), cy=(y1+y2)/2, r=Math.min(175,high*.475)
 const base=y2-Math.min(24,.072*high),s=cap((base-y1-Math.min(14,.085*high))/72,.1,14)
 const sx=cap(1.48*s,4.2,7.25)
 const lens=r*scout.zoom/26
 return {y1,y2,high,base,s,sx,cy,r,lens,k,left,top}
}
function mobilePoint(e,L){
 return {x:(e.clientX-L.left)*L.k,y:(e.clientY-L.top)*L.k}
}
function aimPos(plan){return [plan.d*sin(plan.theta),plan.d*cos(plan.theta)]}
function aerialPos(plan,L){
 const [x,y]=aimPos(plan);return [195+x*L.sx,L.base-y*L.s]
}
function sightPos(pt,plan,L){
 const angle=pt.theta-plan.theta
 return [195+pt.d*sin(angle)*L.lens,L.cy-(pt.d*cos(angle)-plan.d)*L.lens*.61]
}
function spotAt(x,y,L,anchor=null){
 const p=scout.draft
 let east,north
 if(scout.mode==='drone'){
  east=(x-195)/L.sx;north=(L.base-y)/L.s
 }else{
  const a=anchor||p
  const right=(x-195)/L.lens,forward=a.d+(L.cy-y)/(L.lens*.61)
  north=forward*cos(a.theta)-right*sin(a.theta)
  east=forward*sin(a.theta)+right*cos(a.theta)
 }
 scout.draft=Aim6.select(Math.hypot(east,north),Math.atan2(east,north),p.rate)
}
// Short taps borrow a larger touch target. Drags and lens adjustments stay exact.
function waveIndex(p){
 return scout.fishies.findIndex(f=>Aim6.error(p,atFish(f).d,atFish(f).theta)<.001)
}
function nearestWave(sign){
 const p=scout.draft,spots=scout.fishies.map(atFish)
 return spots.filter(q=>(q.d-p.d)*sign>.001).sort((a,b)=>sign*(a.d-b.d))[0]
}
function jumpWave(sign){
 if(!scout.open)return
 const q=nearestWave(sign)
 if(!q)return
 scout.drag=null;scout.draft=Aim6.select(q.d,q.theta,scout.draft.rate);render()
}
function tapWave(q,L){
 let near=24*L.k,p=null
 for(const f of scout.fishies){
  const spot=atFish(f),[x,y]=aerialPos(spot,L),d=Math.hypot(q.x-x,q.y-y)
  if(d<=near){near=d;p=spot}
 }
 if(p)scout.draft=Aim6.select(p.d,p.theta,scout.draft.rate)
}
function updateScoutChrome(){
 const on=scout.open,app=$('app')
 const tools=g.phase==='cast'&&!g.held&&!on
 if($('surveyUI').hidden===on){
  app.classList.toggle('scouting',on);fit()
 }
 app.classList.toggle('locked',!!g.plan)
 $('surveyUI').hidden=!on;$('surveyTools').hidden=$('survey').hidden=!tools
 $('unset').hidden=!tools||!g.plan
 if(!on)return
 const p=scout.draft,top=scout.mode==='drone',a=p.theta*180/pi
 const fill=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
 const toggle=(id,on)=>{if($(id).getAttribute('aria-pressed')!==String(on))$(id).setAttribute('aria-pressed',String(on))}
 toggle('drone',top);toggle('scope',!top)
 $('lens').hidden=top;fill('lens',scout.zoom+'×')
 $('lens').setAttribute('aria-label','現在'+scout.zoom+'倍、押すと'+(6-scout.zoom)+'倍')
 fill('scRange',p.d.toFixed(1));fill('scSize','±'+(Aim6.size(p.d,p.rate)/2).toFixed(2))
 fill('scSide',Math.abs(a)<.05?'正面':(a>0?'右 ':'左 ')+Math.abs(a).toFixed(1)+'°')
 const build=Growth.stats(g.score,g.kit,p.d)
 fill('scLevel',(build.trial?'体験 ':'')+'Lv.'+build.level)
 fill('scRod',Growth.rods[g.kit.rod]+' Lv.'+g.kit.levels[g.kit.rod])
 const n=waveIndex(p),valid=Spots.reachable(p)
 const spot=Spots.names[scout.spot],stance=$('stance')
 if(stance.dataset.spot!==String(scout.spot)){
  stance.dataset.spot=String(scout.spot)
  stance.setAttribute('aria-label','立ち位置を'+spot+'から'+Spots.names[1-scout.spot]+'へ切り替える')
  fill('stanceName',spot)
 }
 $('choose').disabled=!valid
 fill('chooseText',valid?'ここを狙う':'射程外')
 const ordinal=n<0?0:1+scout.fishies.filter(f=>atFish(f).d<p.d-.001).length
 const forecast=valid?Environment19.forecast(p,g.condition):null
 fill('tip',spot+'、'+p.d.toFixed(1)+' m'+(!valid?'、射程外。立ち位置か狙いを変更':n<0?'':'、波紋 '+ordinal+' / '+scout.fishies.length)+(forecast?'、'+Environment19.profile(g.condition).name+'、6秒後の流れ約'+forecast.metres.toFixed(1)+' m':''))
 $('nearWave').disabled=!nearestWave(-1)
 $('farWave').disabled=!nearestWave(1)
}
function wireScout(){
 $('survey').onclick=()=>openScout()
 $('stance').onclick=switchStance
 $('scDetails').onclick=()=>{scoutDetails($('scPanel').hidden);render()}
 $('nearWave').onclick=()=>jumpWave(-1);$('farWave').onclick=()=>jumpWave(1)
 $('unset').onclick=()=>{if(g.phase==='cast'&&!g.held&&!scout.open){g.plan=null;g.aim=0;g.power=.55;render()}}
 $('leave').onclick=()=>closeScout(false)
 $('choose').onclick=()=>closeScout(true)
 $('scHelp').onclick=()=>{
  scout.drag=null
  $('close').textContent='観察に戻る'
  $('scopeGuide').open=true
  dialog.showModal()
  $('scopeGuide').scrollIntoView({block:'start'})
 }
 $('drone').onclick=()=>switchView('drone');$('scope').onclick=()=>switchView('scope')
 $('lens').onclick=()=>{scout.zoom=6-scout.zoom;scout.drag=null;render()}
 const hit=canvas.onpointerdown
 canvas.onpointerdown=e=>{
  if(!scout.open){if(!dialog.open)hit(e);return}
  if(scout.drag||e.button!==0||dialog.open)return
  const L=scoutLayout(),q=mobilePoint(e,L)
  if(q.y<L.y1||q.y>L.y2)return
  if(scout.mode==='scope'&&Math.hypot(q.x-195,q.y-L.cy)>L.r)return
  e.preventDefault();canvas.setPointerCapture(e.pointerId)
  scout.drag={...q,L,anchor:{...scout.draft},id:e.pointerId,dragged:false}
  if(scout.mode==='drone')spotAt(q.x,q.y,L)
 }
 canvas.onpointermove=e=>{
  const a=scout.drag;if(!a||e.pointerId!==a.id)return
  const q=mobilePoint(e,a.L)
  if(!a.dragged&&Math.hypot(a.x-q.x,a.y-q.y)<4)return
  a.dragged=true
  if(scout.mode==='drone')spotAt(q.x,q.y,a.L)
  else spotAt(195+a.x-q.x,a.L.cy+a.y-q.y,a.L,a.anchor)
 }
 canvas.onpointerup=e=>{
  const a=scout.drag;if(!a||e.pointerId!==a.id)return
  canvas.onpointermove(e)
  if(scout.mode==='scope'&&!a.dragged)spotAt(a.x,a.y,a.L,a.anchor)
  if(scout.mode==='drone'&&!a.dragged)tapWave(a,a.L)
  scout.drag=null;render()
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(scout.drag&&scout.drag.id===e.pointerId){scout.draft=scout.drag.anchor;scout.drag=null}
 }
 window.onkeydown=e=>{
  if(!scout.open||dialog.open||$('logbook').open||$('gearDialog').open||scout.drag)return
  if(e.key==='Escape'){
   e.preventDefault()
   if(!$('scPanel').hidden){scoutDetails(false);$('scDetails').focus();render()}
   else closeScout(false)
   return
  }
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const p=scout.draft,unit=scout.mode==='scope'?.1:.5
  scout.draft=Aim6.select(p.d+(e.key==='ArrowUp'?unit:e.key==='ArrowDown'?-unit:0),
      p.theta+(e.key==='ArrowRight'?unit/p.d:e.key==='ArrowLeft'?-unit/p.d:0),p.rate)
  render()
 }
}
// All observation graphics are projected from the live map. The image behind them is decorative.
function scopeType(s,x,y,sz=13,col='#fff',align='center',font='sans-serif'){
 c.save();c.fillStyle=col;c.font='700 '+sz+'px '+font;c.textAlign=align;c.textBaseline='middle'
 c.shadowColor='#04294d';c.shadowBlur=4;c.shadowOffsetY=1.5;c.fillText(s,x,y);c.restore()
}
function atFish(f){
 return {d:Math.hypot(f.x,f.y)/UNIT,theta:Math.atan2(f.x,-f.y)}
}
function halo(px,py,r,a,b,col,l){
 c.beginPath();c.arc(px,py,r,a,b);c.strokeStyle=col;c.lineWidth=l;c.stroke()
}
// The turquoise ghost is the float after six seconds of waiting, not a
// change to the gold landing-error envelope or a promised fish location.
function driftGhost(p,convert,L){
 if(!Spots.reachable(p))return
 const next=Environment19.forecast(p,g.condition)
 if(!next||next.metres<.03)return
 const [x,y]=convert(p),[nx,ny]=convert(next),dx=nx-x,dy=ny-y,d=Math.hypot(dx,dy)
 if(d<2)return
 const ux=dx/d,uy=dy/d
 c.save()
 // Underlay keeps cyan readable on bright reflected clouds. No hit cue.
 line(x,y,nx,ny,'#062e45bd',3.6)
 c.setLineDash([3,3])
 line(x,y,nx,ny,'#98f9ef',1.5)
 c.setLineDash([])
 if(d>=7){
  for(const side of [-1,1])line(nx,ny,nx-ux*5+uy*side*3,ny-uy*5-ux*side*3,'#b8fff1',1.6)
 }
 ellipse(nx,ny,3.4,3.4,'#043c54')
 ellipse(nx,ny,2.4,2.4,'#a0ffee',1.2)
 if(!$('scPanel').hidden&&L.high>=120&&d>=8){
  const side=nx>195?-1:1
  label(cap(nx+side*33,42,348),cap(ny+16,L.y1+14,L.y2-13),'6秒後',10,'#bafff0','#06364ac9')
 }
 c.restore()
}
function markField(p,convert,bracket=8){
 const [x,y]=convert(p),w=Aim6.size(p.d,p.rate)/2
 if(!Spots.reachable(p)){
  c.save()
  c.setLineDash([4,4])
  halo(x,y,11,0,2*pi,'#ffdbb4',2)
  c.setLineDash([])
  for(const j of [-1,1])line(x-4,y-4*j,x+4,y+4*j,'#fff3df',2.2)
  c.restore()
  return
 }
 // Use the actual polar transform, intersected with both distance bounds.
 c.save()
 c.beginPath()
 for(let i=0;i<=112;i++){
  const a=i*pi/56,b=convert(Aim6.point(p,cos(a),sin(a)))
  c.lineTo(b[0],b[1])
 }
 c.closePath();c.fillStyle='#ffc73535';c.fill()
 c.strokeStyle='#72451d99';c.lineWidth=4;c.stroke()
 c.strokeStyle='#ffe66c';c.lineWidth=2.35;c.stroke()
 const [right]=convert(Aim6.point(p,1,0)),dx=Math.max(7,right-x)
 const [mx,top]=convert(Aim6.point(p,0,1)),[nx,bottom]=convert(Aim6.point(p,0,-1))
 for(let side of [-1,1]){
  const col='#ffefae',xx=x+side*(dx+4),yy=side<0?Math.min(y-7,top)-4:Math.max(y+7,bottom)+4
  line(xx,y,xx+side*bracket,y,col,1.65)
  line(x,yy,x,yy+side*bracket,col,1.65)
 }
 ellipse(x,y,3.4,3.4,'#533817');ellipse(x,y,2.5,2.5,'#ffea73')
 c.restore()
}
function shoalCue(x,y,t,i,detail,scale,still){
 const clock=t*(still?.33:1),dark='#033755',kind=scout.fishies[i].fishDef.id,large=kind==='tai'
 const k=scale,lean=sin(t*.94+2*i)*.19
 c.save();c.translate(x,y)
 if(kind==='saba'){
  // The silver trail ends just before the mark. Aim ahead of the school.
  const u=still?.65:(clock*.72)%1
  const head=(-22+15*u)*k
  Lure13.silver(head,0,36*k,clock,still)
  fishShape(head-9*k,0,21*k,clock,1,.7,0,kind,.5,still)
  for(let j=0;j<2;j++){
   const pulse=(u+.5*j)%1
   c.globalAlpha=1-pulse
   ellipse(0,0,(4+9*pulse)*k,(2+5*pulse)*k,'#f7ffff',1.3)
  }
  c.restore()
  return
 }
 // Subsurface shadows and small white boils give hints without naming the catch.
 for(let j=0;j<(detail?3:2);j++){
  const side=j%2?1:-1,px=k*((j?12.2*side:1)+3.7*sin(i+j+clock*1.7))
  const py=k*(j?j===1?6:-6:1)+1.5*cos(clock*1.2+i)
  fishShape(px,py,k*(j?13:large?28:21),clock+i*2+j,side,detail?(j?.48:.79):.5,lean+.22*cos(i*3+j),kind,.26,still)
 }
 c.globalAlpha=1
 for(let j=0;j<3;j++){
  const u=(i*.31+j/3+clock*.54)%1,rx=(4+u*18)*k,ry=rx*(detail?.32:.53)
  c.globalAlpha=(1-u)*.94
  ellipse(0,0,rx,ry,'#d4fcff',1.25)
  curve(-rx*.94,-ry*.28,-rx*.73,-ry*1.07,-rx*.16,-ry,'#fffceb',1.85)
  curve(rx*.93,ry*.36,rx*.68,ry*.94,rx*.1,ry,'#fff',1.35)
 }
 for(let j=0;j<11;j++){
  const u=(clock*1.3+j*.67+i)%1,b=(j-5)*1.36*k
  c.globalAlpha=.77*(1-u)
  ellipse(b,cos(j*2.1)*k*3-4*u*(1-u)*k*(1.3+1.6*cos(j)),1.5*k,.84*k,'#f6ffff')
 }
 c.restore()
}
function glimmer(t,L,still){
 c.save()
 for(let i=0;i<119;i++){
  const x=(17+47.41*i)%390,y=(i*.618%1)*L.high+L.y1
  const v=sin(t*(1.8+.36*(i%5))+i*7.84)
  if(v<.62)continue
  const r=(v-.62)*2.1
  c.globalAlpha=r*(still?.25:.65)
  line(x-5*r,y,x+5*r,y-1,'#e3fcff',1.23)
  if(i%5===2)line(x,y-5*r,x,y+4*r,'#fffcd8',1)
 }
 c.restore()
}
function droneWater(L,p,t,still){
 const {s,sx,base,y1,y2,high}=L,loc=q=>aerialPos(q,L)
 c.fillStyle='#042947';c.fillRect(0,0,390,viewHeight)
 // Pan in the same direction as the fish when moving along the shore.
 if(scout.spot===1)c.drawImage(art.aerial||shoreFallback,-4*sx,0,390+4*sx,y2+86+1.5*s)
 else c.drawImage(art.aerial||shoreFallback,0,0,390,y2+86)
 Harbor.aerial(c,Harbor.view(g),y2+86)
 glimmer(t,L,still)
 const [xx,yy]=loc(p)
 // Depth arcs are drawn at real ranges, not at equal positions in the UI.
 for(let d of $('scPanel').hidden?[72]:[8,20,40,60,72]){
  const y=base-s*d
  c.save();c.setLineDash(d===72?[]:[3,6])
  const b=d===72?'#def9ffc2':'#ddfcff8c'
  c.beginPath()
  for(let i=-24;i<=24;i++){
   const angle=.205*i/24
   const [x1,y1]=loc({d,theta:angle});c.lineTo(x1,y1)
  }
  c.strokeStyle=b;c.lineWidth=d===72?1.55:1;c.stroke()
  c.restore()
  if($('scPanel').hidden||high<270)continue
  const txt=d+' m'
  const ex=195-sx*d*sin(.205)
  const labelX=Math.min(ex-10,55)
  if(ex>labelX+10)line(labelX+7,y,ex-1,y,b,.8)
  scopeType(txt,labelX,y,high<320?12:14,'#f3ffff','right')
 }
 for(let side of [-1,1]){
  const [x,y]=loc({d:72,theta:side*.205})
  line(195,base,x,y,'#e6ffff68',1)
  line(x,y,x-side*6,y-4,'#edfffd',1.6)
 }
 c.save();c.setLineDash([4,5]);line(195,base,xx,yy,Spots.reachable(p)?'#ffefa2e0':'#ffb5a2',1.75);c.restore()
 for(const f of scout.fishies){
  const [x,y]=loc(atFish(f))
  shoalCue(x,y,t,f.id,false,cap(high/390,.33,1),still)
 }
 // Both structures stay attached to the same two points on the water.
 const planks=cap(high/440,.65,1)
 for(let i=0;i<2;i++){
  const [x,y]=loc(Spots.convert({d:0,theta:0,rate:0},i,scout.spot))
  c.save();c.translate(x,y);c.scale(planks,planks)
  if(i!==scout.spot)c.globalAlpha=.73
  box(-12,2,24,58,3,'#3c352f')
  if(!i){
   for(let j=0;j<9;j++){box(-11,3+j*6,22,5.3,.5,j%2?'#e7b775':'#d6a56f');line(-10,3.4+j*6,9,3.4+j*6,'#fff6be',.6)}
   for(let j of [-1,1])ellipse(j*9,6,2.2,2.2,'#4b3e36')
  }else{
   for(let j=0;j<5;j++)box(-11,3+j*12,22,11,.6,j%2?'#8da2b5':'#becccd')
   ellipse(0,12,9.5,9.5,'#364a5a');ellipse(0,12,8.4,8.4,'#fff3da')
   ellipse(0,12,6.2,6.2,'#da5245');ellipse(0,12,3,3,'#fff2b9')
  }
  c.restore()
 }
 ellipse(195,base,7.6*planks,7.6*planks,'#002e4f')
 ellipse(195,base,6.2*planks,6.2*planks,'#fffff3')
 ellipse(195,base,4.3*planks,4.3*planks,'#208cb1')
 const fade=c.createLinearGradient(0,y2-22,0,viewHeight)
 fade.addColorStop(0,'#00203500');fade.addColorStop(1,'#02233caf')
 c.fillStyle=fade;c.fillRect(0,y2-22,390,viewHeight-y2+22)
 markField(p,loc,6)
 driftGhost(p,loc,L)
 lastSplash(loc)
 // Draw one range tag, always on the open side of the landing ring.
 const font=cap(16*L.k,8,17),side=xx>195?-1:1
 const fy=cap(yy,y1+font,y2-font)
 const dx=Math.max(14,Aim6.size(p.d,p.rate)*sx/2+10)
 const x0=xx+side*(dx+2.5*font)
 label(x0,fy,p.d.toFixed(1)+' m',font,'#ffe687','#032a44c9')
}
function lensWater(L,p,t,still){
 const {cy,r,lens}=L,loc=pt=>sightPos(pt,p,L)
 const sw=(scout.zoom===2?906:571)*Math.min(1,195/r)
 const sx=cap(30+(1536-sw-56)*(.55*p.d/72+.21+p.theta*1.1),0,1536-sw)
 const sh=sw*.97,sy=cap(307-sh*.201+(.62-p.d/100)*59,0,1024-sh)
 // Keep the shore visible around the eyepiece, without duplicating the fish cues.
 const bgw=cap(1024*390/viewHeight,490,1536),bgh=Math.min(1024,bgw*viewHeight/390)
 Harbor.paint(c,art,Harbor.view(g),[cap(sx+sw/2-bgw/2,0,1536-bgw),0,bgw,bgh],[0,0,390,viewHeight],t,still,scout.spot)
 c.fillStyle='#03192bc7';c.fillRect(0,0,390,viewHeight)
 c.save();c.beginPath();c.arc(195,cy,r,0,2*pi);c.clip()
 Harbor.paint(c,art,Harbor.view(g),[sx,sy,sw,sh],[195-r,cy-r,2*r,2*r],t,still,scout.spot)
 glimmer(t,L,still)
 // A double scale in the eyepiece. Distant silhouettes fade into the horizon.
 for(const f of scout.fishies){
  const [x,y]=loc(atFish(f))
  if(y<cy-r*.54||y>cy+r+25)continue
  const scale=cap(r/155,.66,1.13)*(scout.zoom===2?1.69:2.55)
  shoalCue(x,y,t,f.id,true,scale,still)
 }
 const grad=c.createRadialGradient(195,cy,r*.32,195,cy,r)
 grad.addColorStop(0,'#001c3500');grad.addColorStop(.8,'#001e391c');grad.addColorStop(1,'#011a33a5')
 c.fillStyle=grad;c.fillRect(195-r,cy-r,2*r,2*r)
 for(let j=0;j<24;j++){
  const a=j*pi/12,l=j%6===0?8:3
  line(195+cos(a)*(r-4),cy+sin(a)*(r-4),195+cos(a)*(r-4-l),cy+sin(a)*(r-4-l),'#fffffaaf',j%6===0?1.5:.79)
 }
 if(!$('scPanel').hidden&&r>80)for(let sign of [-1,1]){
  const edge=Aim6.size(p.d,p.rate)/2*lens
  for(let u=1;u<12;u++){
   const dx=.071*u*r
   if(dx<edge+15)continue
   const y=cy,h=u%5===0?5:2.6
   line(195+dx*sign,y-h,195+dx*sign,y+h,'#e8fcffe0',1.35)
  }
  line(195+(r-15)*sign,cy,195+(edge+15)*sign,cy,'#f1ffff95',.85)
 }
 markField(p,loc,9)
 driftGhost(p,loc,L)
 lastSplash(loc)
 const txt=p.d.toFixed(1)+' m'
 scopeType(txt,195,cy-r*.67,cap(.126*r,8,20),'#fffce3','center','Georgia,serif')
 // Angular scale is converted back to metres for the active magnification.
 if(!$('scPanel').hidden&&r>80){
  const m=scout.zoom===2?5:2,w=lens*m
  const y=cy+r*.68
  line(195-w/2,y,195+w/2,y,'#efffff',1.5)
  for(let side of [-1,1])line(195+side*w/2,y,195+side*w/2,y-6,'white',1.5)
  scopeType(m+' m',195,y+10,11)
 }
 c.restore()
 // Physical rim, kept outside of the rectangular source.
 for(let [d,col,w] of [[4,'#608994',1],[2,'#00101c',4],[0,'#b1caca',1.4]])halo(195,cy,r+d,0,2*pi,col,w)
 for(let a of [0,pi/2,pi,1.5*pi])halo(195,cy,r+6,a-.11,a+.11,'#e0ae4d',2.3)

}
function paintScout(){
 const L=scoutLayout(),p=scout.draft,t=g.time.now/1000,still=$('gentle').checked
 c.save();c.lineJoin='round';c.lineCap='round'
 if(scout.mode==='drone')droneWater(L,p,t,still)
 else lensWater(L,p,t,still)
 c.restore()
}
function selectedTarget(po,h,t){
 const p=g.plan,x=cap(225+1.13*p.d+168*p.theta,188,338),y=h*(.713-.00392*p.d)
 const w=16+2.48*Aim6.size(p.d,p.rate)
 const [u,raw]=g.held?Aim6.inputs(g.age,g.aim):[0,0]
 const half=Aim6.size(p.d,p.rate)/2,v=cap(raw,(8-p.d)/half,(72-p.d)/half)
 c.save()
 c.setLineDash([3,6])
 for(let [col,width] of [['#042c4199',3.5],['#fff7cb',1.6]])
  curve(po.tx,po.ty,(po.tx+x)/2,Math.min(po.ty,y)-Math.min(60,h*.08),x,y,col,width)
 c.setLineDash([])
 const pulse=(t*.9)%1
 c.save()
 const top=y-w*.39*cap((72-p.d)/half),bottom=y+w*.39*cap((p.d-8)/half)
 c.beginPath();c.rect(x-w-18,top-1,2*w+36,bottom-top+2);c.clip()
 ellipse(x,y,w+13*pulse,w*.39+5*pulse,'rgba(255,241,175,'+(.81*(1-pulse))+')',1.3)
 ellipse(x,y,w,w*.39,'#fcbd234f')
 ellipse(x,y,w,w*.39,'#063755a6',3.8)
 ellipse(x,y,w,w*.39,'#ffe675',2.1)
 c.restore()
 for(let edge of [top,bottom])if(Math.abs(edge-y)<w*.39-.01){
  const cut=w*Math.sqrt(1-((edge-y)/(w*.39))**2)
  line(x-cut,edge,x+cut,edge,'#ffe675',2)
 }
 for(let s of [-1,1])line(x+s*(w-3),y,x+s*(w+6),y,'#fff0ac',1.4)
 ellipse(x,y,2.5,2.5,'#ffe9a2')
 const xx=x+w*u,yy=y-w*.39*v
 ellipse(xx,yy,5.7,5.7,'#003150');ellipse(xx,yy,4,4,'#fffdeb')
 if($('detailToggle').checked)label(x,y-w*.39-24,p.d.toFixed(1)+' m',13,'#fff1a8')
 c.restore()
}
