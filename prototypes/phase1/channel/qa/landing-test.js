// Append to an isolated copy of the standalone build with a memory journal.
// Verify source images at the canvas boundary, including both cap and level conditions.
window.paused=true
;(()=>{
 const check=(v,m)=>{if(!v)throw Error(m+' ('+g.phase+' '+g.age+')')}
 const advance=ms=>{while(ms>0){const d=Math.min(10,ms);g.step(d);ms-=d}}
 const take=()=>{g.charge();advance(500);g.launch();advance(g.duration+350);g.slow();advance(350);g.stop('up')}
 function run(){
  check(g.saveStatus==='new'&&!(localStorage instanceof Storage),'isolated storage')
  Math.random=()=>.34
  $('sounding').checked=false
  const seen=[],draw=c.drawImage.bind(c)
  c.drawImage=(img,...args)=>{
   if(c.globalAlpha>0&&[art.masters,art.sabaPortrait,art.portrait,tank].includes(img))seen.push([img,...args])
   return draw(img,...args)
  }
  for(const [index,trial,capOn,still,id] of [[5,false,true,false,'saba'],[4,true,true,false,'tai'],[0,true,true,true,'aji'],[5,true,true,true,'saba'],[0,true,false,false,'aji']]){
   g.spot=index===5?1:0;g.kit.trial=trial;g.kit.cap=capOn
   $('gentle').checked=still
   g.reset()
   const target=atFish(g.fishies[index])
   g.plan={...target,rate:Growth.stats(g.score,g.kit,target.d).rate}
   take()
   for(let n=0;n<960&&g.phase!=='hit';n++)advance(10)
   check(g.phase==='hit'&&g.target.fishDef.id===id,'wrong fish')
   g.hook()
   let warned=false,fought=false,opened=false
   for(let i=0;i<1200&&g.phase==='fight';i++){
    const b=g.b
    if(Fight13.warning(g))warned=true
    else if(b.isRaging)fought=true
    else if(!b.rageOpeningUsed&&g.time.now<b.rageOpeningUntil&&!opened){
     render();check($('app').classList.contains('opening')&&b.braced,'recovery')
     windReel();check(b.lastGain===8,'first pull');opened=true
    }else if(g.age-g.last>=250)windReel()
    if(g.phase==='fight')advance(10)
   }
   check(warned&&fought&&opened&&g.win&&g.saveStatus==='saved','landing')
   const n=g.book.throws,raw=localStorage.getItem('ainan.v8.journal')
   seen.length=0;advance(338);render()
   check(seen.length===1&&seen[0][0]===tank&&act.disabled,'early picture or retry')
   seen.length=0;advance(800);render()
   const advanced=trial&&capOn
   const portrait=advanced?art.masters:id==='saba'?art.sabaPortrait:art.portrait
   check(seen.length===1&&seen[0][0]===portrait&&!act.disabled,'picture or retry missing')
   if(advanced)check(Math.floor(seen[0][1]*3/portrait.width)===['tai','aji','saba'].indexOf(id),'wrong portrait')
   check(g.book.throws===n&&g.book.recent[0].spot===g.spot&&g.book.recent[0].fish===id&&raw===localStorage.getItem('ainan.v8.journal'),'duplicate award')
  }
  check(g.score===5&&g.book.throws===5,'expected five results')
  console.error('LANDING-OK',innerWidth,innerHeight,'three fish, braced pull, two stances, five unique rewards')
 }
 let n=0
 function start(){
  if(!ready&&n++<60)return setTimeout(start,40)
  try{check(ready,'art');run()}catch(e){console.error('LANDING-FAIL',innerWidth,innerHeight,e.message)}
 }
 setTimeout(start,125)
})()
