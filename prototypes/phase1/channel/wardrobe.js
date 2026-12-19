// All garment paths use the pose artist's 320 x 420 coordinates. No DOM or save access.
const Wardrobe=(()=>{
 // [button, emblem, brim piping], crown with the ponytail opening, jacket, hood,
 // lower seam of hood, bag centre and tilt, shoulder origin of the sling.
 const poses={
  Idle:{
   cap:'M118 142 Q113 115 134 97 Q153 79 178 83 Q189 84 194 95 Q217 89 220 105 Q222 130 199 131 Q189 154 158 161 Q143 164 134 160 L134 155 L149 155 Q142 129 123 141Z',
   pin:[154,94,155,125,-.24], bill:'M196 96 Q206 109 200 129 Q218 128 219 108',
   coat:'M133 186 Q136 182 142 190 Q127 211 154 212 Q167 193 185 201 L191 207 Q198 206 201 216 L210 230 Q223 253 201 278 L188 275 Q192 284 186 298 Q194 318 179 329 Q151 346 107 310 Q102 298 114 283 L110 260 L104 256 L101 242 L114 223 L126 205Z',
   hood:'M133 186 Q137 182 142 190 Q127 211 154 212 Q169 196 186 203 L192 208 Q175 229 149 256 Q129 278 111 238 L117 223 L127 205Z',
   hem:'M114 237 Q130 273 148 253 Q175 226 189 208',
   patch:[136,238,-.15], bag:[131,355,.29], strap:[187,208,106,332]
  },
  Windup:{
   cap:'M110 126 Q104 103 127 82 Q149 63 175 66 Q185 67 192 80 Q217 74 224 91 Q228 115 199 115 Q179 141 144 146 L128 145 L128 139 L142 140 Q137 116 119 123 L118 125Z',
   pin:[147,77,148,107,-.18],bill:'M196 82 Q204 98 199 113 Q222 112 223 98',
   coat:'M121 208 L126 187 L136 185 L144 182 Q121 206 174 181 Q200 168 213 185 Q226 195 220 221 Q208 274 217 292 Q224 307 209 315 Q161 337 121 302 Q118 290 134 274 L125 255 Q117 257 105 266 Q87 269 82 245 L82 229 Q104 228 121 208Z',
   hood:'M131 206 L134 186 L144 182 Q121 206 174 181 Q191 168 206 181 Q205 218 185 240 Q168 256 127 212Z',
   hem:'M130 208 Q169 252 183 236 Q201 218 203 182',
   patch:[169,217,.18], bag:[143,350,.21], strap:[203,182,116,326]
  },
  CastMid:{
   cap:'M121 146 Q117 124 132 109 Q154 84 183 87 Q197 87 206 102 Q236 99 236 116 Q235 136 208 135 Q176 165 143 162 L136 160 L136 155 L151 156 Q146 132 129 140 L126 144Z',
   pin:[158,96,161,126,-.24],bill:'M209 105 Q215 120 209 133 Q231 134 235 119',
   coat:'M126 218 L135 186 L149 187 Q131 211 167 203 Q187 189 199 193 Q208 192 223 198 Q244 200 253 218 Q258 237 236 253 L217 247 Q214 266 206 279 L208 309 Q181 345 126 315 L115 303 Q113 292 129 275 L126 253 L119 234Z',
   hood:'M126 216 L135 186 L149 187 Q131 211 167 203 Q187 188 210 195 Q189 210 172 239 Q143 276 125 231Z',
   hem:'M127 225 Q141 274 173 232 Q194 205 207 196',
   patch:[152,229,-.16],bag:[136,352,.25],strap:[206,197,112,330]
  },
  Release:{
   cap:'M130 144 Q127 121 143 105 Q167 82 196 89 Q204 91 214 105 Q241 102 242 121 Q241 140 213 139 Q177 167 144 161 L141 154 L157 157 Q151 130 132 143Z',
   pin:[166,99,167,128,-.24],bill:'M216 107 Q223 122 215 137 Q237 138 241 124',
   coat:'M119 220 L133 194 L150 192 Q136 210 174 202 Q198 188 216 197 Q240 193 241 216 Q240 246 222 246 L211 250 Q215 263 194 284 L190 300 Q197 321 177 324 Q120 337 100 300 Q96 286 123 275 L112 223Z',
   hood:'M120 220 L133 194 L150 192 Q136 210 174 202 Q190 189 206 195 Q184 212 162 239 Q127 275 120 220Z',
   hem:'M121 221 Q127 274 164 232 L198 198',
   patch:[145,229,-.15],bag:[118,353,.23],strap:[202,196,98,332]
  },
  FightMid:{
   cap:'M130 135 Q126 114 142 97 Q170 68 200 76 Q212 78 219 91 Q244 88 249 104 Q252 125 223 125 Q197 151 158 154 L146 152 L145 146 L160 148 Q156 125 136 132Z',
   pin:[169,87,170,118,-.23],bill:'M222 93 Q228 106 223 122 Q247 123 248 108',
   coat:'M111 230 L128 219 L135 210 L142 184 L154 184 Q134 215 178 201 Q199 184 220 195 Q248 193 256 220 Q260 241 237 253 L221 250 Q211 273 209 294 Q220 319 185 323 Q127 332 113 305 Q108 296 126 279 L121 256 Q113 254 111 244Z',
   hood:'M124 223 L135 210 L142 184 L154 184 Q134 215 178 201 Q199 184 218 194 L171 245 Q132 274 124 223Z',
   hem:'M126 222 Q132 273 171 241 L212 195',
   patch:[154,231,-.14],bag:[138,351,.27],strap:[210,193,112,332]
  },
  JoyHold:{
   cap:'M80 143 Q76 113 101 92 Q131 61 161 96 Q191 79 196 91 Q202 102 182 117 L171 110 Q157 118 143 120 Q116 148 92 158 L89 152 L96 152 Q92 132 82 143Z',
   pin:[102,92,116,119,-.53],bill:'M141 119 Q166 93 191 88 Q184 105 164 114',
   coat:'M90 232 L100 193 L120 190 Q97 211 138 199 Q167 186 179 206 Q197 210 209 238 Q210 264 188 274 L184 296 L190 312 Q164 344 97 316 Q87 299 109 283 L100 257Z',
   hood:'M94 230 L103 196 L120 190 Q97 211 138 199 Q159 188 174 203 Q147 210 126 251 Q100 276 94 230Z',
   hem:'M96 232 Q100 271 126 246 Q147 210 169 204',
   patch:[118,229,-.24],bag:[116,355,.32],strap:[164,204,94,331]
  },
  SadSlump:{
   cap:'M129 70 Q151 39 195 55 Q243 81 222 130 Q250 171 231 160 Q220 155 215 129 L135 94 L136 87 L157 94 Q163 60 136 72Z',
   pin:[194,57,203,91,.49],bill:'M218 130 Q223 154 239 161',
   coat:'M67 219 L82 186 L101 167 L110 165 Q96 177 135 165 Q173 148 190 179 L205 239 Q188 264 158 260 L159 266 Q164 282 180 291 Q169 334 79 310 Q60 299 76 272 L63 229Z',
   hood:'M77 211 L97 176 L110 165 Q96 177 135 165 Q156 149 172 171 Q149 173 119 212 Q88 244 77 211Z',
   hem:'M80 211 Q88 239 120 207 Q151 170 168 171',
   patch:[104,201,-.2],bag:[108,345,.25],strap:[163,171,85,315]
  }
 }

 // The light and dark folds of the original sprite remain visible through the fabric dyes.
 const paths=new Map()
 function path(d){
  if(!paths.has(d))paths.set(d,new Path2D(d))
  return paths.get(d)
 }
 function dye(ctx,d,hue,shade){
  ctx.save()
  ctx.globalCompositeOperation='color'
  if(ctx.globalCompositeOperation==='color'){ctx.fillStyle=hue;ctx.fill(path(d))}
  ctx.globalCompositeOperation='multiply'
  ctx.fillStyle=shade;ctx.fill(path(d))
  ctx.restore()
 }
 function seam(ctx,d,col,w){
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(path(d))
 }
 function disk(ctx,x,y,r,col){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()
 }
 function patch(ctx,[x,y,angle],size){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size)
  disk(ctx,0,0,13,'#0d304a')
  disk(ctx,0,0,11.5,'#ffcf64')
  disk(ctx,0,1,9.5,'#075464')
  disk(ctx,2,-2,5.3,'#ffc130')
  seam(ctx,'M-10 1 Q-4 5 0 1 Q4 -3 9 1 M-8 6 Q-4 8 0 6 Q4 3 7 5','#fff8dc',2.5)
  ctx.restore()
 }
 function uniform(ctx,p,level){
  if(level>=3){
   if(level>=5)dye(ctx,p.coat,'#019bbc',level>=8?'#435687':'#76adc9')
   dye(ctx,p.hood,'#0690ad',level>=8?'#4278a6':'#52f2f6')
   seam(ctx,p.hem,'#052942',5)
   seam(ctx,p.hem,level>=8?'#ffbd45':'#edfffa',2.8)
   if(level>=8){
    ctx.save()
    const [x,y,a]=p.patch
    ctx.translate(x,y);ctx.rotate(a)
    // Golden sea bream stitched on the hood.
    ctx.fillStyle='#ffe18b'
    ctx.fill(path('M-14 0 Q-5 -9 5 -3 L11 -7 L10 -1 L13 5 L5 3 Q-4 10 -14 0 M-5 -5 L-1 -9 L4 -4Z'))
    disk(ctx,-9,-.5,1.5,'#113659')
    seam(ctx,'M-7 8 Q-2 10 5 7','#ffe8a7',2)
    ctx.restore()
   }
  }
 }
 function hat(ctx,p){
  dye(ctx,p.cap,'#007884','#127788')
  const [bx,by,x,y,a]=p.pin
  ctx.save()
  ctx.clip(path(p.cap))
  const shine=ctx.createLinearGradient(bx-12,by,bx+9,by+57)
  shine.addColorStop(0,'#8effea6b')
  shine.addColorStop(.38,'#18bec745')
  shine.addColorStop(1,'#09204d75')
  ctx.fillStyle=shine;ctx.fillRect(bx-85,by-30,180,130)
  ctx.translate(bx,by);ctx.rotate(a)
  seam(ctx,'M-3 1 Q-31 16 -33 61 M4 1 Q25 19 20 82 M1 -1 Q44 -1 48 34','#0a5364',1.8)
  seam(ctx,'M6 1 Q27 19 22 82 M1 -2 Q44 -2 48 33','#89eadc',.88)
  ctx.restore()
  seam(ctx,p.bill,'#0f3343',4)
  seam(ctx,p.bill,'#f6bd4a',2.2)
  disk(ctx,bx,by,4.3,'#16304c');disk(ctx,bx,by,3,'#ffbe52')
  disk(ctx,bx-1,by-1,1.35,'#fff8b5')
  patch(ctx,[x,y,a],1.02)
 }
 function tackle(ctx,p){
  const [x,y,a]=p.bag,[u,v,l,b]=p.strap
  ctx.save()
  // Strap follows the back to the existing waist pouch.
  const end=l+5
  ctx.beginPath();ctx.moveTo(u,v);ctx.quadraticCurveTo(u-13,v+43,end,b)
  const ribbon=(ink,w)=>{ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke()}
  ribbon('#311e31b8',17);ribbon('#0b3648',14);ribbon('#216078',9);ribbon('#76a6aa',1.5)
  ctx.save();ctx.translate(u-9,v+19);ctx.rotate(.51)
  ctx.fillStyle='#182135';ctx.fillRect(-8,-6,16,12)
  ctx.fillStyle='#ffbc42';ctx.fillRect(-7,-5,14,8)
  ctx.fillStyle='#5a3b23';ctx.fillRect(-5,-2,10,2)
  ctx.restore()
  ctx.translate(x,y);ctx.rotate(a)
  const body=ctx.createLinearGradient(-37,-35,41,28)
  body.addColorStop(0,'#0d687b');body.addColorStop(.42,'#1a8798');body.addColorStop(1,'#0c566e')
  const cover=ctx.createLinearGradient(-26,-30,31,4)
  cover.addColorStop(0,'#249898');cover.addColorStop(.64,'#2fb5ad');cover.addColorStop(1,'#1d7b84')
  function fill(d,col,outline='#132334',w=2){
   ctx.fillStyle=col;ctx.fill(path(d));if(outline)seam(ctx,d,outline,w)
  }
  fill('M-42 -17 Q-41 -34 -27 -34 L33 -34 Q44 -34 46 -22 L46 17 Q46 32 33 34 L-31 34 Q-44 34 -44 17Z','#08455e','#201a2a',3)
  fill('M-43 -22 Q-42 -31 -32 -31 L19 -31 Q31 -30 31 -20 L31 19 Q31 31 19 31 L-31 31 Q-42 31 -43 18Z',body)
  fill('M-35 2 Q-35 -2 -29 -2 H18 Q24 -2 24 4 L23 19 Q23 24 18 24 H-29 Q-35 24 -35 18Z','#105269')
  fill('M-44 -22 Q-44 -35 -31 -35 L21 -35 Q32 -35 32 -24 L31 -9 Q30 1 22 2 L-34 2 Q-44 2 -44 -8Z',cover)
  fill('M-42 -15 Q-17 -7 31 -18 L31 -8 Q31 0 22 0 H-34 Q-42 0 -42 -9Z','#198490',null)
  seam(ctx,'M-40 -24 Q-39 -31 -31 -31 H21 Q27 -31 29 -26','#93edda',2.5)
  seam(ctx,'M34 -26 Q42 -26 42 -18 V10','#427890',2.8)
  for(const dx of [-27,12]){
   ctx.save();ctx.translate(dx,1)
   ctx.fillStyle='#152c38';ctx.fillRect(-6,-14,12,27)
   ctx.fillStyle='#fdbb3f';ctx.fillRect(-5,-8,10,15)
   ctx.fillStyle='#ffe99f';ctx.fillRect(-5,-8,10,3)
   ctx.fillStyle='#7a401e';ctx.fillRect(-3,-2,6,2)
   ctx.restore()
  }
  fill('M-18 -18 Q-10 -26 -3 -19 L2 -23 L2 -14 L-3 -17 Q-11 -10 -18 -18Z','#fffbca',null)
  disk(ctx,-14,-19,1.3,'#13485b')
  seam(ctx,'M-29 17 H12','#6ea2ab',1.6)
  seam(ctx,'M-30 21 H-19 M-15 21 H4 M10 21 H19','#97bcbc',.8)
  ctx.restore()
 }
 // Cache the current outfit per pose. A private surface keeps the dye blend
 // inside the sprite's alpha silhouette even when it is drawn over water.
 const cache=new Map()
 function draw(ctx,images,pose,x,y,scale,kit,level){
  const image=images[pose],p=poses[pose],w=320*scale,h=420*scale
  if(!p||typeof Path2D==='undefined'||(!kit.cap&&!kit.bag&&level<3)){
   ctx.drawImage(image,x,y,w,h)
   return
  }
  const tier=level>=8?8:level>=5?5:level>=3?3:1
  const key=tier*4+(kit.cap?2:0)+(kit.bag?1:0)
  let item=cache.get(pose)
  if(!item||item.image!==image){
   const doc=ctx.canvas?.ownerDocument
   const layer=doc?doc.createElement('canvas'):typeof OffscreenCanvas==='function'?new OffscreenCanvas(320,420):null
   if(!layer){ctx.drawImage(image,x,y,w,h);return}
   layer.width=320;layer.height=420
   item={image,layer};cache.set(pose,item)
  }
  if(item.key!==key){
   const pen=item.layer.getContext('2d')
   pen.save()
   pen.clearRect(0,0,320,420);pen.drawImage(image,0,0,320,420)
   pen.lineJoin='round';pen.lineCap='round'
   uniform(pen,p,tier)
   if(kit.cap)hat(pen,p)
   pen.globalCompositeOperation='destination-in'
   pen.drawImage(image,0,0,320,420)
   pen.globalCompositeOperation='source-over'
   if(kit.bag)tackle(pen,p)
   pen.restore()
   item.key=key
  }
  ctx.drawImage(item.layer,x,y,w,h)
 }
 // Colours match the three rod icons. Decorative bindings never move the physical tip.
 const rods=[
  ['#41292a','#e99248','#fff2b4','#815648','#f2b660'],
  ['#071f36','#23b7ce','#e1fff7','#105575','#66eee2'],
  ['#411637','#e83133','#fff2b0','#a81936','#ffbf2b']
 ]
 function rod(ctx,kit,po){
  const {hx,hy,tx,ty,bx,by,zoom:z,angle,spin}=po
  const [dark,face,light,grip,trim]=rods[kit.rod]
  const tier=kit.levels[kit.rod]
  const xy=u=>[(1-u)**2*hx+2*u*(1-u)*bx+u*u*tx,(1-u)**2*hy+2*u*(1-u)*by+u*u*ty]
  function line(a,b,col,width){
   ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
  }
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
  const points=Array.from({length:19},(_,i)=>xy(i/18))
  function taper(color,width,falloff){
   for(let i=0;i<18;i++)line(points[i],points[i+1],color,(width-i*falloff)*z)
  }
  taper(dark,5.1,.166);taper(face,3.3,.122)
  ctx.save();ctx.translate(-.83*z,0);taper(light,.97,.035);ctx.restore()
  for(const u of [.28,.58,.81,1]){
   const [x,y]=xy(u)
   disk(ctx,x+1.26*z,y+.68*z,(2.4-.75*u)*z,dark)
   disk(ctx,x+1.26*z,y+.68*z,1.03*z,tier>=4?'#ffd45b':trim)
  }
  ctx.lineCap='butt'
  for(let i=0;i<tier;i++){
   const u=.34+i*.042
   line(xy(u),xy(u+.032),dark,4.9*z)
   line(xy(u+.005),xy(u+.027),'#ffd055',3.5*z)
  }
  ctx.lineCap='round'
  const base=xy(.035),end=xy(.178)
  line(base,end,dark,6.9*z);line(base,end,grip,4.7*z)
  line(xy(.155),xy(.169),trim,6.3*z)
  ctx.translate(...base);ctx.rotate(angle);ctx.scale(z,z)
  line([7,0],[2,9],dark,3.3)
  const size=5.3+(kit.rod===2 ? .85 : 0)+tier*.2
  disk(ctx,2,9,size+1.3,dark);disk(ctx,2,9,size,trim)
  disk(ctx,2,9,size-1.9,grip)
  if(tier>=3)disk(ctx,2,9,size-3,face)
  const knob=[2+Math.cos(spin)*7,9+Math.sin(spin)*7]
  line([2,9],knob,light,1.8);disk(ctx,2,9,1.55,light)
  disk(ctx,...knob,2.1,dark);disk(ctx,...knob,1.3,tier===5?'#ffb833':trim)
  ctx.restore()
 }
 function idle(ctx,images,x,y,scale,kit,level){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
  draw(ctx,images,'Idle',0,0,1,kit,level)
  rod(ctx,kit,{hx:206,hy:197,bx:246,by:105,tx:298,ty:21,zoom:1/.68,angle:-1.09,spin:0})
  ctx.restore()
 }
 return {draw,rod,idle}
})()
