// Cosmetic surface field in the painted bay's source coordinates.
// No random draws, simulation state or input changes. One bounded pass on the
// 30 Hz environment layer; the unmodified background provides the fine detail.
const Water16=(()=>{
 const hash=(x,y)=>{const f=Math.sin(x*127.1+y*311.7)*43758.5453;return f-Math.floor(f)}
 const wind=(spot,scene)=> (spot?1.15:.76)*(scene===3?.72:1)
 function ribbons(src,dst,t,still,spot,scene,focus,waveSpeed=1){
  const [sx,sy,sw,sh]=src,[dx,dy,dw,dh]=dst,scaleX=dw/sw,scaleY=dh/sh
  const time=still?0:t, speed=wind(spot,scene)*waveSpeed,warm=scene>=2, sun=warm?(spot?1182:1275):1465
  const rows=[]
  // Each cell is fixed in the shoreline painting. Parallel crests travel
  // together, with a gentle diagonal and widening spacing toward the camera.
  for(let j=0;j<14;j++){
   const f=(j+.5)/14,wy=365+654*f**1.52
   if(wy<sy-20||wy>sy+sh+20)continue
   const stride=94+50*f
   for(let i=Math.floor(sx/stride)-1;i<=Math.ceil((sx+sw)/stride);i++){
    const r=hash(i,j),wx=(i+.46)*stride+(r-.5)*stride*.53
    const phase=wy*.031-wx*.007-time*speed*1.55
    const crest=.5+.5*Math.sin(phase)
    const yy=wy+(4+8*f)*Math.sin(phase)+(r-.5)*13
    const xx=wx+(5+11*f)*Math.sin(phase*.51+r)
    const x=dx+(xx-sx)*scaleX,y=dy+(yy-sy)*scaleY
    const half=(13+31*f)*(0.54+.46*r)*scaleX
    // Placing a complete stroke outside the float's quiet area avoids
    // distracting from the subtle nibble and the submerged red stem.
    if(x<-half-3||x>dw+half+3||y<dy||y>dy+dh||Math.hypot(x-focus[0],y-focus[1])<82+half)continue
    const light=Math.exp(-(((xx-sun)/(82+185*f))**2))+.45*Math.exp(-(((xx-650)/(185+160*f))**2))
    rows.push({x,y,half,bend:(.8+2.5*f)*scaleY,slope:(spot?-.8:-.4)*scaleY,crest,light})
   }
  }
  return rows
 }
 function paint(ctx,src,dst,t,still,spot,scene,focus,waveSpeed=1){
  const rows=ribbons(src,dst,t,still,spot,scene,focus,waveSpeed),warm=scene>=2
  ctx.save();ctx.lineCap='round'
  // Batch paths by weight; retain fine painted waves underneath, no filters,
  // extra bitmap, full-screen alpha tint or per-cell gradient allocation.
  for(let pass=0;pass<3;pass++){
   ctx.beginPath()
   for(const r of rows){
    if(pass===1&&r.crest<.23||pass===2&&(r.crest<.72||r.light<.16))continue
    const {x,y,half,bend,slope}=r
    const n=pass===2?half*.42:half
    const yy=y+(pass===0?bend*1.17:0)
    ctx.moveTo(x-n,yy+slope)
    ctx.quadraticCurveTo(x,yy-bend,x+n,yy-slope)
   }
   ctx.strokeStyle=pass===0?'#073e6633':pass===1?(warm?'#f4c59539':'#c6f4f52f'):(warm?'#ffe3a48a':'#f8fff080')
   ctx.lineWidth=pass===0?1.55:pass===1?.82:1.18
   ctx.globalAlpha=still?.54:1
   ctx.stroke()
  }
  ctx.restore()
 }
 return {wind,ribbons,paint}
})()
