// Append to a disposable single-file build with a clean memory journal.
// Run through real misses and lost fights; the test never touches a user save.
window.paused=true
;(()=>{
 const check=(v,m)=>{if(!v)throw Error(m+' '+g.phase+' '+g.age)}
 const advance=ms=>{while(ms>0){const dt=Math.min(10,ms);g.step(dt);ms-=dt}}
 function run(){
  check(!(localStorage instanceof Storage)&&g.saveStatus==='new','requires a blank test journal')
  $('sounding').checked=false;Math.random=()=>.34
  const paintEscape=Escape14.paint,draw=c.drawImage.bind(c),oval=c.ellipse.bind(c),label=c.fillText.bind(c)
  let escaping=false,ovals=0,fish=0
  Escape14.paint=(...args)=>{
   escaping=true
   try{paintEscape(...args)}finally{escaping=false}
  }
  c.drawImage=(asset,...args)=>{
   if(escaping&&asset===tank)fish++
   draw(asset,...args)
  }
  c.ellipse=(...args)=>{
   if(escaping){
    check(args.slice(0,7).every(Number.isFinite)&&args[2]>=0&&args[3]>=0,'invalid spray')
    ovals++
   }
   oval(...args)
  }
  c.fillText=(...args)=>{check(!escaping,'escape caption');label(...args)}
  function frame(ms){
   advance(ms)
   ovals=fish=0
   render()
  }
  for(const [index,id] of [[0,'aji'],[4,'tai'],[5,'saba']])for(const still of [false,true])for(const fight of [false,true]){
   g.spot=index===5?1:0;g.reset()
   $('gentle').checked=still
   const target=atFish(g.fishies[index])
   g.plan={...target,rate:Growth.stats(g.score,g.kit,target.d).rate}
   g.charge();advance(500);g.launch();advance(g.duration+350)
   g.slow();advance(500);g.stop('up')
   for(let n=0;n<1000&&g.phase!=='hit';n++)g.step(10)
   check(g.phase==='hit'&&g.target.fishDef.id===id,'unexpected fish')
   if(fight){
    g.hook()
    for(let n=0;n<300&&!g.b.isRaging;n++)g.step(10)
    check(g.b.isRaging,'run did not start')
    advance(126)
    // Bring the escape gauge to the last wrong input during a run.
    g.b.escape=95
   }else advance(Math.round(1200/g.target.fishDef.stamina)-1)
   const m=camera(g,H,still),mo=fight?fightMotion(g,m,g.time.now*.001,g.age,H,true):takeMotion(g.age,still)
   const before=g.book.throws
   render()
   if(fight)g.reel()
   else g.step(1)
   check(g.phase==='result'&&!g.win&&g.fromPhase===(fight?'fight':'hit'),'expected a loss')
   const o=Escape14.origin(g,H,still)
   check(o&&o.id===id,'missing departure')
   if(fight)check(Math.hypot(o.x-mo.x,o.y-mo.y)<.01,'fight position jumped')
   else check(Math.hypot(o.contactX-m.fx-mo.dx,o.y-m.fy-mo.dy)<.1,'strike position jumped')
   const first=Escape14.path(o,0),later=Escape14.path(o,290)
   check(first.dx===0&&first.dy===0&&first.angle===o.angle,'pose discontinuity')
   check(later.dive>0&&(still?Math.abs(later.dx)<=5:Math.abs(later.dx)>10),'incorrect movement mode')
   const raw=localStorage.getItem('ainan.v8.journal')
   frame(0);check(ovals>0&&fish===Number(fight),'initial loss frame')
   frame(260);check(ovals>0&&camera(g,H,still).fade===1,'water left too early')
   frame(615);check(!ovals&&!fish,'residual wake')
   check(g.book.throws===before+1&&g.score===0&&raw===localStorage.getItem('ainan.v8.journal'),'loss wrote twice')
  }
  g.reset();g.charge();advance(500);g.launch();advance(g.duration+350);g.finish(false,'回収')
  frame(100)
  check(!ovals&&!fish&&!g.departure,'recall should not show an escape')
  console.error('ESCAPE-OK',innerWidth,innerHeight,'3 species, 2 causes, 2 motion settings, no extra record, clean recall')
 }
 let tries=0
 function start(){
  if(!ready&&tries++<50)return setTimeout(start,50)
  try{check(ready,'assets');run()}catch(e){console.error('ESCAPE-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(start,120)
})()
