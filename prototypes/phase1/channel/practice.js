// Run a separate round on the ordinary fishing canvas. Never reload the
// journal here: loading would also reset its concurrent-write guard.
class PracticeRound extends GameScene {
 constructor(port,choice,kind='strike'){
  super({book:{...port.book,recent:port.book.recent.slice()},kit:{...port.kit,levels:[...port.kit.levels]},status:port.saveStatus})
  this.spot=port.spot
  this.fishies=Spots.fish(this.spot)
  this.practice=choice
  this.fightPractice=kind==='fight'
  this.overpull=false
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
  if(this.fightPractice){
   // Start with an already-set hook, at the standard reel level and
   // species-specific first run. Do not replay the bite or award a fish.
   this.phase='hit';this.age=350;this.hook()
   return
  }
  // Vary only the quiet lead-in for blind practice. Keep fishing rules intact.
  this.age=choice==='mix'?-(550+Math.round(Math.random()*1000)):-680
 }
 reel(){
  const accepted=super.reel()
  if(accepted&&this.b.lastGain===0)this.overpull=true
  return accepted
 }
 step(ms){
  if(this.done)return
  if(!this.fightPractice&&this.phase==='fight'){
   // Show the actual hook and lift. Do not enter a scored fight.
   this.time.now+=ms;this.age+=ms
   if(this.age>=560)this.done=true
  }else super.step(ms)
 }
 finish(win){
  // Keep the last fight frame. Never run the normal journal / progression
  // / souvenir path, even if a swipe ends the drill mid-pointer.
  if(this.fightPractice){this.win=!!win;this.done=true;return}
  this.fromPhase=this.phase;this.endAge=this.age
  this.phase='result';this.age=0;this.done=true
 }
}
function cancelPracticePointer(){
 if(ptr===null)return
 const id=ptr
 end(null,'cancel')
 if(act.hasPointerCapture?.(id))act.releasePointerCapture(id)
}
function showDrill(show){
 const active=!!g.practice,done=active&&g.done
 $('app').classList.toggle('practicing',active)
 $('app').classList.toggle('liveFight',!!g.fightPractice&&!done)
 $('drillExit').hidden=!active
 $('drillChoices').hidden=active||g.phase!=='cast'
 $('drillResult').hidden=!done
 if(!active)return
 $('menuToggle').hidden=true
 if(!done){
  if(g.phase==='fight')act.hidden=!g.fightPractice
  else if(g.phase==='bite')act.disabled=false
  return
 }
 cancelPracticePointer()
 act.hidden=true
 const fish=g.target.fishDef,ok=g.fightPractice?g.win:g.phase==='fight'
 $('drillAjiArt').hidden=fish.id!=='aji'
 $('drillTaiArt').hidden=fish.id!=='tai'
 $('drillSabaArt').hidden=fish.id!=='saba'
 show($('drillRetry'),g.practice==='mix'?'次の魚へ':'もう一度')
 if(g.fightPractice){
  show($('drillTitle'),fish.name+'　'+(ok?'取り込み成功':'逃げられた'))
  show($('drillAdvice'),g.overpull?'STOPの間は指を離そう。'
   :ok?(g.bonus?'引きの切れ目で巻けた。':'最後まで巻き切れた。')
   :'止まったら「巻く」をタップ。')
  return
 }
 show($('drillTitle'),fish.name+'　'+(ok?'合わせ成功':g.early?'少し早め':'合わせが遅め'))
 show($('drillAdvice'),ok
   ?(g.early?'赤い先が残るうちは、もう少し待とう。':fish.id==='aji'?'3回つついた後、V字の引き波。':fish.id==='saba'?'左右に2回引いてから、急に反転。':'ひと押しの後、深く潜る。')
   :g.early?'小さな引きは見送り、赤い先が消えたらタップ。':'赤い先が消えたら、水面をタップ。')
}
// Both the port menu and a post-cast suggestion use this one entry point.
// Closing a drill returns to the very same voyage, including a result frame.
let startPractice
function wirePractice(closeMenu){
 let selected='strike'
 function choose(kind){
  selected=kind
  $('drillStrikeMode').setAttribute('aria-pressed',String(kind==='strike'))
  $('drillFightMode').setAttribute('aria-pressed',String(kind==='fight'))
  $('drillHint').textContent=kind==='fight'?'「巻く」をタップ。STOPで休む。':'赤い先が消えたら水面をタップ。'
 }
 startPractice=(choice,kind='strike')=>{
  if(!ready||scout.open||$('intermission').open||!['aji','saba','tai','mix'].includes(choice)||!['strike','fight'].includes(kind))return false
  if(g===voyage){
   if(ptr!==null||g.held||dialog.open||$('gearDialog').open||$('logbook').open)return false
   if(g.phase!=='result'&&!(g.phase==='cast'&&$('quickMenu').open))return false
  }else if(!g.done)return false
  cancelPracticePointer()
  audioStart()
  closeMenu()
  $('drillChoices').open=false
  const back=voyage.phase==='result'?'結果に戻る':'港に戻る'
  $('drillExit').setAttribute('aria-label','練習を終えて'+back)
  $('drillBack').textContent=back
  g=new PracticeRound(voyage,choice,kind)
  prev='';wasRaging=false;last=performance.now();render()
  fit();render()
  return true
 }
 function leave(){
  if(!g.practice)return
  cancelPracticePointer()
  // Render a previously displayed result without a second win/lose sound.
  g=voyage;prev=g.phase;wasRaging=false;last=performance.now()
  choose('strike')
  render();fit();render()
 }
 $('drillStrikeMode').onclick=()=>choose('strike')
 $('drillFightMode').onclick=()=>choose('fight')
 $('drillAji').onclick=()=>startPractice('aji',selected)
 $('drillSaba').onclick=()=>startPractice('saba',selected)
 $('drillTai').onclick=()=>startPractice('tai',selected)
 $('drillMix').onclick=()=>startPractice('mix',selected)
 $('drillRetry').onclick=()=>{if(g.practice&&g.done)startPractice(g.practice,g.fightPractice?'fight':'strike')}
 $('drillExit').onclick=$('drillBack').onclick=leave
 window.addEventListener?.('keydown',e=>{
  if(!g.practice||e.defaultPrevented||e.key!=='Escape'||$('intermission').open)return
  e.preventDefault();leave()
 })
}
