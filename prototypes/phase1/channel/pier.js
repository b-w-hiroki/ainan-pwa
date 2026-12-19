function pier(m,h){
 const x0=m.X(0),y0=m.Y(h*.90),z=m.z
 const bottom=(viewHeight-y0)/z
 if(bottom<-66||x0-380*z>390||x0+(130+.35*bottom)*z<0)return
 c.save();c.translate(x0,y0);c.scale(z,z);c.lineCap='round';c.lineJoin='round'
 // A dark lip under the boards and a cool reflection on the water.
 const end=Math.min(650,bottom+64),right=125+.35*end
 poly([-380,-46,142,-7,right+34,end,-380,end],'#06485c36')
 poly([-380,-50,130,-9,right+12,end,-380,end],'#06425574')
 poly([-380,-56,122,-11,right+3,end,-380,end],'#413235')
 line(122,-10,right+2,end,'#422d2b',2)
 const timber=['#e6b37a','#d99a63','#e2ac73','#eab982','#cd905d','#dfa16a','#e5b47b']
 // Shear the grain and fastenings together, leaving the nail heads in relief.
 const first=Math.max(0,Math.floor((-y0/z-24)/20))
 if(g.spot===1)breakwater(end,first)
 else for(let i=first;i<33&&i*20<end+15;i++){
  const x=121+i*7,y=-11+i*20,r=(i*43+17)%71,w=x+380
  c.save();c.translate(x,y);c.transform(1,.096,0,1,0,0)
  poly([-w,0,-1,0,1,1.3,6.2,17.1,5,18.5,-w,18.5],timber[(i*3+Math.floor(i/5))%7])
  poly([-w,15,-92,17,-46,15.8,5,15,5,18.5,-w,18.5],'#93452656')
  poly([-w,.3,-1,.3,0,2,-28,1.6,-55,3,-121,1.5,-w,2.5],'#ffedbb')
  poly([-4,1,0,1,6,17,4,18,1,14],'#b96a3e')
  line(-.8,1.3,4.9,16.5,'#ffe8ad',2)
  const left=Math.max(-w,-x-x0/z-5)
  for(let j=0;j<7;j++){
   let a=-6-(r*7+j*37)%124,b=3+(j*5+r)%13
   if(a<left)continue
   let length=24+(r+17*j)%63
   poly([a,b,a-length*.38,b+(j%3-1)*1.3,a-length,b-.4,a-length*.3,b-1.2],j%2?'#ffdf9c90':'#88432e48')
  }
  if(left<-135)for(let u=-150-r;u>left;u-=98){
   curve(u,4,u-48,8,u-91,6,'#ffdf9c95',1.2)
   curve(u-21,13,u-62,11,u-105,13,'#81412c50',1)
  }
  if(i%3!==1){
   let k=-28-(r*3)%98
   curve(k-32,7,k-10,7,k,4.6,'#99563488',.9)
   curve(k,4.6,k+10,7,k+22,6.8,'#99563488',.9)
   ellipse(k,9,9,2.7,'#a4583780',.85);ellipse(k+1,9,5,1.55,'#915031')
   curve(k-22,11,k-1,16,k+14,11,'#ffe2a696',1.1)
  }
  let a=-12+r%4,b=8+r%5
  ellipse(a-1,b+.8,3.8,2.4,'#8e5035aa')
  ellipse(a,b,2.6,2.1,'#493939')
  ellipse(a+.6,b-.65,1.5,.75,'#c5b6a0')
  c.restore()
 }
 // Shadow of the seated angler.
 ellipse(45,2,69,12,'#5837454a')
 poly([-18,-10,22,-16,63,-12,99,-6,113,2,98,9,66,13,23,10,-18,4],'#50313b7d')
 ellipse(74,3,35,6.5,'#422b32a6')
 // Short mooring post at the landward edge, with a loose turn of rope.
 if(!g.spot&&x0+34*z>0&&x0-85*z<390&&bottom>3){
  ellipse(3,41,29,7,'#4b323c98')
  box(2,33,26,8,3,'#443034');ellipse(15,34,13,5,'#755344')
  box(5,9,20,26,3,'#573d39')
  poly([12,10,24,9,24,34,18,36,13,36],'#936046')
  line(22,11,22,33,'#d69661',2)
  line(16,13,15,31,'#693b31',1)
  for(let j=0;j<3;j++){
   let y=19+4*j
   curve(4,y,12,y+6,25,y-1,'#493532',6)
   curve(4,y,12,y+6,25,y-1,'#d4a567',4)
   curve(11,y+2,18,y+2,25,y-1.8,'#ffebb0',1.4)
  }
  for(const [col,t,dy] of [['#513535',6,1],['#d9a86b',4,0],['#ffefbf',1.3,-1]]){
   curve(-82,17+dy,-19,60+dy,8,29+dy,col,t)
  }
  ellipse(15,11,10,4.6,'#402d2e');ellipse(15,9,10.4,4.5,'#ffdf9b')
  ellipse(14,9,8.8,3.4,'#d6955b');ellipse(14,9,5.3,1.9,'#9f5e3e',.9)
  line(17,10,22,12,'#704031',1)
 }
 c.restore()
}
// The lighthouse wall follows the same wrist and water projection as the
// wooden pier. Its salt-stained edges stay fixed to the world on the way out.
function breakwater(end,first){
 const dusk=Harbor.view(g)>=2
 const stone=dusk?['#947379','#886d76','#926c6c','#aa7b6b']:['#a0afb6','#b4bcbd','#a4b5bb','#b5bfc2']
 const light=dusk?'#ffc496':'#fff0d5',cold=dusk?'#453b56':'#44576a'
 for(let i=Math.floor(first/3);i*60<end+16;i++){
  c.save()
  c.translate(121+21*i,-11+60*i);c.transform(1,.096,0,1,0,0)
  poly([-570,0,-2,0,2,2,20,54,18,56,-570,56],stone[(i+2)%4])
  poly([-570,0,-2,0,2,2,-71,3,-188,1,-460,2],light)
  poly([-570,52,17,53,18,56,-570,56],cold+'50')
  poly([-11,3,-3,2,13,53,4,51],cold+'55')
  line(0,2,18,53,light,1.7)
  const start=91+((i*113)%85)
  for(let j=start;j<500;j+=157){
   line(-j,1,17-j,54,cold,2.1);line(2-j,4,19-j,54,light,.9)
  }
  for(let j=0;j<66;j++){
   const x=-((i*67+j*89)%312),y=(j*j*29+i*91)%49+3
   const ink=j%3?cold+'57':light+'a3'
   poly([x,y,x+2+(j%4),y-.5,x+j%4,y+1.1],ink)
  }
  // Weathered yellow safety paint, broken at each slab.
  poly([-7,4,-2,3,5,22,0,21],dusk?'#f6ac51':'#f9c456')
  line(-6,4,-2,4,'#fff1af',1.5)
  if(i%2===0){
   line(-21,36,-14,34,cold,3);line(-21,38,-14,36,light,1)
   curve(-21,36,-27,31,-30,28,cold+'94',.9)
  }
  c.restore()
 }
 // Short cast-iron cleat with a cream rope, clear of the seated angler.
 ellipse(21,41,27,6,'#16253e7d')
 ellipse(24,38,22,5,'#1d354b')
 box(12,20,23,18,4,'#30405b')
 poly([26,22,34,22,34,36,28,38],'#5f6875')
 for(let j=0;j<2;j++){
  const y=29+5*j
  curve(11,y,23,y+4,36,y-2,'#533e41',5)
  curve(11,y,23,y+3.5,36,y-2.8,'#f8d491',3.2)
 }
 curve(-48,77,-2,52,21,32,'#543d42',6)
 curve(-48,76,-2,51,21,31,'#ffdfaa',3.5)
 box(3,16,41,8,4,'#22354e')
 ellipse(23,16,20,4.3,'#56687a')
 curve(7,15,27,10,42,16,light,1.7)
}
