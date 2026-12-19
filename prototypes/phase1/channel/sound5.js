// The same 48 kHz mono instrument is used for the browser and the QA film.
// All random values belong to an individual sound, independent of gameplay.
const sounds=(()=>{
 const rate=48000, tau=2*Math.PI
 const specs={
  cast:[.38,.23],click:[.055,.094],splash:[.60,.33],nibble:[.105,.16],
  hit:[.285,.43],hook:[.25,.31],reel:[.155,.18],rage:[.68,.34],
  opening:[.41,.23],win:[1.02,.32],lose:[.61,.22],strain:[.235,.305]
 }
 // The same slot chooses the instrument and the playback cache entry.
 const slot=(name,d)=>name==='hit'?Math.abs((d|0)%3):name==='nibble'?Math.abs((d|0)%6):['click','reel','rage'].includes(name)?(d|0)&3:0
 function render(name,d=0){
  if(!Object.prototype.hasOwnProperty.call(specs,name))throw Error('Unknown SFX '+name)
  const v=slot(name,d), detune=1+v*.037
  const [duration,level]=name==='nibble'&&v===3?[.22,.144]:
   name==='nibble'&&v>=4?[.135,.137]:
   name==='hit'&&v===2?[.248,.428]:name==='hit'&&v===0?[.204,.42]:specs[name]
  const out=new Float32Array(Math.round(duration*rate))
  let seed=142981+v*709+Object.keys(specs).indexOf(name)*991
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // A pair of one-pole filters makes a short band-limited rustle or wash.
  function air(start,len,gain,lo,hi,attack=.025,fall=3.5){
   const k=1-Math.exp(-tau*hi/rate),b=1-Math.exp(-tau*lo/rate)
   const offset=Math.round(start*rate),n=Math.min(out.length-offset,Math.round(len*rate))
   let slow=0,fast=0
   for(let i=0;i<n;i++){
    const noise=2*random()-1,x=i/n
    slow+=(noise-slow)*b; fast+=(noise-fast)*k
    out[offset+i]+=(fast-slow)*gain*Math.min(1,x/attack)*Math.pow(1-x,fall)
   }
  }
  // Damped modes with a change in pitch, for elastic string, metal and air bubbles.
  function mode(start,len,gain,hz,end=hz,attack=.001){
   const offset=Math.round(start*rate),n=Math.min(out.length-offset,Math.round(len*rate))
   let phase=0,env=1,decay=Math.exp(-6/Math.max(n,1))
   for(let i=0;i<n;i++){
    const x=i/n
    phase+=tau*(hz+(end-hz)*x*(2-x))/rate
    out[offset+i]+=Math.sin(phase)*gain*env*Math.min(1,i/(rate*attack))
    env*=decay
   }
  }
  function tick(t,g,p){
   air(t,.014,.33*g,900,9200,.025,4)
   mode(t,.028,g*.087,1410*p,1220*p)
   mode(t+.001,.039,g*.052,3050*p,2770*p)
   mode(t,.036,g*.073,675*p,565*p)
   air(t+.009,.016,g*.10,420,5000)
  }
  function drops(t,length,count,g,p){
   for(let i=0;i<count;i++){
    const onset=t+random()*length,hz=(310+random()**2*1730)*p
    mode(onset,.023+random()*.055,g*(.018+.067*random()),hz,hz*(1.12+random()*.5))
   }
  }
  function wash(t,g,p){
   air(t,.12,.82*g,420,4600,.04)
   air(t+.014,.34,1.32*g,100,1140,.085)
   air(t+.041,.29,.27*g,1600,7300,.135)
   mode(t,.10,.17*g,216*p,82*p)
   mode(t+.022,.065,.08*g,397*p,630*p)
   drops(t+.016,.19,21,g,p)
  }
  function bell(t,f,g){
   air(t,.026,g*.21,840,5300)
   for(const [r,a,len] of [[1,.182,.51],[2.008,.070,.27],[2.92,.044,.19],[4.15,.034,.083],[5.41,.018,.074]]){
    mode(t,len,g*a,f*r,f*r*.998,.003)
   }
  }
  switch(name){
   case 'cast':
    air(0,.36,1.28,155,1280,.33,1.95)
    air(.085,.215,.64,650,4200,.29,2.5)
    mode(.132,.106,.12,527,158)
    tick(.151,.52,.81); break
   case 'click':tick(0,1,detune);break
   case 'splash':wash(0,1,1.07);air(.073,.51,.38,100,1800,.24);drops(.18,.28,15,.6,1.32);break
   case 'nibble':
    if(v>=4){
     // Two opposing side pulls graze the surface, with opposing pitch bends.
     const up=v===4
     air(0,.052,.33,740,5800,.055,2.7)
     mode(0,.065,.12,up?746:1220,up?1220:746,.0014)
     mode(.003,.078,.048,up?1492:2440,up?2440:1492)
     air(.018,.103,.37,380,2950,.09,2.1)
     drops(.022,.048,5,.42,1.36)
    }else if(v===3){
     // Tai: one submerged knock with water still moving as the stem rises.
     air(0,.047,.28,490,2600,.07)
     mode(0,.103,.176,564,352,.002)
     mode(.002,.071,.061,1100,784)
     air(.009,.204,.36,130,1030,.12,2.7)
     mode(.028,.156,.070,384,526,.008)
     drops(.03,.077,5,.36,.78)
    }else{
     // Aji: three small, hollow pecks. Each is dry before the next one.
     air(0,.018,.31,1100,5200)
     mode(0,.040,.15,926/detune,809/detune)
     mode(0,.023,.073,1984/detune,1916/detune)
     air(.004,.046,.18+.047*v,540,2600,.09)
     mode(.013,.041+.011*v,.056+.011*v,638/detune,958/detune,.002)
    }
    break
   case 'hit':
    if(v===2){
     // Saba: a whipping turn in the spray and a rising then falling line.
     air(0,.113,.78,460,3900,.023,2.6)
     mode(0,.099,.311,446,138)
     mode(.001,.079,.159,906,364)
     air(.006,.18,.85,240,1920,.094,2.26)
     drops(.011,.13,14,.87,1.23)
     mode(.039,.174,.15,657,1180,.003)
     mode(.039,.119,.066,1314,2360,.003)
     air(.085,.150,.56,740,6400,.15,2.35)
     mode(.103,.133,.13,944,460,.005)
    }else if(v===0){
     // Aji skims sideways. A thin spray follows the first pluck.
     air(0,.104,.66,650,4900,.022,2.6)
     mode(0,.087,.30,398,159)
     mode(.001,.065,.18,841,396)
     air(.009,.134,.77,310,2400,.123,2.15)
     drops(.012,.074,9,.8,1.26)
     air(.04,.149,.34,1650,6600,.16,2.36)
     mode(.039,.159,.142,794,977,.003)
     mode(.039,.115,.082,1594,1972,.002)
     mode(.039,.073,.041,2397,2973,.002)
    }else{
     // Tai pulls down. Keep upper partials of the longer line vibration
     // so the bass cue also carries on a small speaker.
     air(0,.117,.71,370,3100,.025,2.8)
     mode(0,.139,.32,302,99)
     mode(.001,.109,.165,604,202)
     air(.006,.235,1.12,135,1070,.125,2.7)
     mode(.023,.072,.101,401,645,.004)
     drops(.027,.092,9,.71,.83)
     air(.038,.138,.30,1300,4700,.09)
     mode(.039,.236,.167,397,448,.004)
     mode(.039,.194,.087,796,900,.003)
     mode(.039,.098,.036,1197,1351,.002)
    }
    break
   case 'hook':
    air(0,.187,1.1,290,3560,.18);tick(.026,1.14,.75)
    mode(.03,.205,.154,193,279);mode(.034,.127,.065,911,1407)
    drops(.04,.10,8,.65,1.12);break
   case 'reel':
    air(0,.15,.49,165,1300,.14,1.8)
    for(const [i,t] of [0,.021,.042,.069,.104].entries())tick(t,1-i*.139,detune*(1-i*.063))
    break
   case 'strain':
    // Loaded line twangs lower as it slips back through the drag.
    mode(0,.213,.192,891,261,.002)
    mode(.001,.137,.079,1782,522,.001)
    air(.003,.166,.61,250,2640,.075,2.6)
    for(const [i,t] of [0,.013,.026,.042,.062,.086,.119].entries()){
     tick(t,.94-i*.089,1.39-i*.116)
    }
    mode(.096,.128,.079,398,195,.003);break
   case 'rage':
    wash(0,.93,.66*detune);wash(.19+.013*v,.61,1.12);air(.05,.61,.72,80,770,.18)
    drops(.32,.245,20,.58,detune);break
   case 'opening':bell(0,737,.68);bell(.078,1107,.70);break
   case 'win':
    drops(.003,.24,13,.74,1.04)
    for(const [t,f,g] of [[0,523,.75],[.083,659,.64],[.174,784,.67],[.29,1047,.82],[.43,1568,.41]])bell(t,f,g)
    break
   case 'lose':
    wash(0,.49,.64);mode(.062,.27,.085,272,112);air(.11,.43,.44,103,1430,.16)
    drops(.22,.25,10,.51,.77);break
  }
  let peak=0
  for(let i=0;i<out.length;i++){
   out[i]*=Math.min(1,i/14,(out.length-1-i)/280)
   peak=Math.max(peak,Math.abs(out[i]))
  }
  const gain=level/Math.max(peak,.001)
  for(let i=0;i<out.length;i++)out[i]*=gain
  return out
 }
 let owner=null
 const cache=new Map()
 function play(ctx,name,d){
  if(!ctx||ctx.state==='closed')return
  if(ctx!==owner){cache.clear();owner=ctx}
  const key=name+':'+slot(name,d)
  let buffer=cache.get(key)
  if(!buffer){
   const samples=render(name,d)
   buffer=ctx.createBuffer(1,samples.length,rate)
   buffer.getChannelData(0).set(samples);cache.set(key,buffer)
  }
  const voice=ctx.createBufferSource()
  voice.buffer=buffer;voice.connect(ctx.destination);voice.start()
 }
 return {rate,render,play}
})()
function sfx(name,detail=0){
 try{if(typeof audio!=='undefined')sounds.play(audio,name,detail)}catch{}
}
