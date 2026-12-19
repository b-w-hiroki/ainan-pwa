const cap=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u,smooth=x=>{x=cap(x);return x*x*(3-2*x)}
const pi=Math.PI,sin=Math.sin,cos=Math.cos,powerM=p=>Math.round(castM(p))
// Orthogonal axes on the water, projected onto the oblique view from the jetty.
const waterOrigin=190
function seaPoint(lateral,depth,h){
 return [waterOrigin+17*depth+25*lateral, h*(.896-.019*depth+.01292*lateral)]
}
// In a wide view keep both the windup and the release pivot above the boards.
function anglerScale(h){return Math.min(h/425,cap(h/623,.65,1.08))}
function camera(scene,h,still=false){
 const phase=scene.phase,a=scene.age
 const cast=phase==='cast',air=phase==='flight',result=phase==='result',fight=phase==='fight'||result&&scene.fromPhase==='fight'
 const u=cast?0:air?cap((a-158)/(scene.duration-158)):1
 const traveled=u*(1.17-.17*u)
 const fade=result?1-(scene.win?smooth((a-345)/540):smooth((a-(scene.fromPhase==='retrieve'?0:320))/1120)):1
 const zoomIn=cast||air?0:phase==='retrieve'?smooth(a/460):result&&scene.fromPhase==='retrieve'?smooth(scene.endAge/460):1
 const range=cast?0:scene.castDist
 const fighting=fight?smooth((scene.drawReel-48)/52):0
 const remain=cast?0:air?range*traveled:Math.hypot(scene.drawX,scene.drawY)/UNIT
 const dist=mix(remain,Math.min(5.2,remain),fighting)
 const f=Environment19.bearing(scene,cast,air),lat=dist*sin(f),dep=dist*cos(f)
 const [seaX,seaY]=seaPoint(lat,dep,h)
 const k=anglerScale(h),sx=83+127*k*.68+135*k*cos(-.985),sy=h*.90-241*k*.68+135*k*sin(-.985)
 const arc=4*u*(1-u),rise=h*(.065+.105*range/72)*arc
 const groundX=seaX+(sx-waterOrigin)*(1-traveled),groundY=seaY+(sy-.896*h)*(1-traveled)
 const floatX=groundX,floatY=groundY-rise
 // Follow the actual flight. Only the visual lift/bite is excluded from steady camera position.
 const ease=1-Math.pow(1-cap(u/.31),3)
 const aimX=195+mix(sx-195,0,ease)+sin(pi*u)*(still?3:10)
 const aimY=h*.5+mix(sy-h*.5,0,ease)-arc*h*(still?.018:.055)
 const zAir=still?-.34*arc:-.19*arc
 const fightView=fight?smooth((result?scene.endAge:a)/440):0
 const settle=zoomIn*(1-.9*fightView)
 // Keep enough pier in shot to read a near cast as an over-the-shoulder view.
 const baseZoom=1+zAir+(still?-.18:.205)*settle*smooth(dist/10)-.22*fightView
 const near=cast?0:air?smooth((u-.48)/.52)*(1-smooth((range-8)/11)):1-smooth((dist-8)/11)
 const z=mix(1,mix(baseZoom,still?.58:.64,near),fade)
 const tx=(aimX-z*floatX)*fade,ty=(aimY-z*floatY)*fade
 return {flight:u,traveled,arc,range,dist,dep,lat,fade,zoomIn,fighting,still,z,groundX,groundY,
 X:x=>x*z+tx,Y:y=>y*z+ty, fx:z*floatX+tx,fy:z*floatY+ty,
 project(l,d){let [x,y]=seaPoint(l,d,h);return [x*z+tx,y*z+ty]}}
}
