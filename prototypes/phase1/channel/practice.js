// Run a separate round on the ordinary fishing canvas. Never reload the
// journal here: loading would also reset its concurrent-write guard.
class PracticeRound extends GameScene {
 constructor(port,choice){
  super({book:{...port.book,recent:port.book.recent.slice()},kit:{...port.kit,levels:[...port.kit.levels]},status:port.saveStatus})
  this.spot=port.spot
  this.fishies=Spots.fish(this.spot)
  this.practice=choice
  this.early=false
  this.done=false
  const id=choice==='mix'?['aji','saba','tai'][Math.floor(Math.random()*3)]:choice
  const fish=this.fishies.find(f=>f.fishDef.id===id)
  // All fish use the same patch of water and approach, hiding distance clues.
  this.castDist=38;this.angle=0
  this.x=this.drawX=0;this.y=this.drawY=-this.castDist*UNIT
  fish.x=-1.4*UNIT;fish.y=this.y+.32*UNIT;fish.interest=92
  this._enterRetrieve()
  this.retrieveState.decisionCount=2
  this._beginRetrieveBite(fish)
  // Vary only the quiet lead-in for blind practice. Keep fishing rules intact.
  this.age=choice==='mix'?-(550+Math.round(Math.random()*1000)):-680
 }
 step(ms){
  if(this.done)return
  if(this.phase==='fight'){
   // Show the actual hook and lift. Do not enter a scored fight.
   this.time.now+=ms;this.age+=ms
   if(this.age>=560)this.done=true
  }else super.step(ms)
 }
 finish(){
  this.fromPhase=this.phase;this.endAge=this.age
  this.phase='result';this.age=0;this.done=true
 }
}
function showDrill(show){
 const active=!!g.practice,done=active&&g.done
 $('app').classList.toggle('practicing',active)
 $('drillExit').hidden=!active
 $('drillChoices').hidden=active||g.phase!=='cast'
 $('drillResult').hidden=!done
 if(!active)return
 $('menuToggle').hidden=true
 if(!done){
  if(g.phase==='fight')act.hidden=true
  else if(g.phase==='bite')act.disabled=false
  return
 }
 act.hidden=true
 const fish=g.target.fishDef,ok=g.phase==='fight'
 $('drillAjiArt').hidden=fish.id!=='aji'
 $('drillTaiArt').hidden=fish.id!=='tai'
 $('drillSabaArt').hidden=fish.id!=='saba'
 show($('drillTitle'),fish.name+'　'+(ok?'合わせ成功':g.early?'少し早め':'合わせが遅め'))
 show($('drillAdvice'),ok
   ?(g.early?'赤い先が残るうちは、もう少し待とう。':fish.id==='aji'?'3回つついた後、V字の引き波。':fish.id==='saba'?'左右に2回引いてから、急に反転。':'ひと押しの後、深く潜る。')
   :g.early?'小さな引きは見送り、赤い先が消えたらタップ。':'赤い先が消えたら、水面をタップ。')
 show($('drillRetry'),g.practice==='mix'?'次の魚へ':'もう一度')
}
function wirePractice(closeMenu){
 function start(choice){
  if(!ready||scout.open||ptr!==null)return
  if(g===voyage&&(!rightMenu.open||g.phase!=='cast'||g.held))return
  if(g!==voyage&&!g.done)return
  audioStart()
  closeMenu()
  $('drillChoices').open=false
  g=new PracticeRound(voyage,choice)
  prev='';last=performance.now();render()
  fit();render()
 }
 function leave(){
  if(!g.practice)return
  end(null,'cancel')
  g=voyage;prev='';last=performance.now();render()
  fit();render()
 }
 const rightMenu=$('quickMenu')
 $('drillAji').onclick=()=>start('aji')
 $('drillSaba').onclick=()=>start('saba')
 $('drillTai').onclick=()=>start('tai')
 $('drillMix').onclick=()=>start('mix')
 $('drillRetry').onclick=()=>{if(g.practice&&g.done)start(g.practice)}
 $('drillExit').onclick=$('drillBack').onclick=leave
 window.addEventListener?.('keydown',e=>{if(g.practice&&e.key==='Escape'){e.preventDefault();leave()}})
}
