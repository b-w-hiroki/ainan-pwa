// Demonstrate a press on the dial itself. Use simulation time so a menu,
// a hidden tab or a frame redraw cannot advance the demonstration.
let castHintAt=-Infinity
function showHoldHint(){
 castHintAt=g.time.now
}
function gestureHints(){
 // Headless game-rule tests do not construct SVG elements.
 if(!act.insertAdjacentHTML)return
 if(!$('gestureHint')){
  act.insertAdjacentHTML('beforeend',`<svg id="gestureHint" viewBox="0 0 100 100" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
   <path d="M24 87A45 45 0 1 1 76 87" stroke-width="3.6" opacity=".17"/>
   <path id="gestureTrace" d="M24 87A45 45 0 1 1 76 87" pathLength="100" stroke-dasharray="100 100" stroke-width="3.6"/>
   <g id="gestureFinger">
    <circle cx="46" cy="21" r="7.8" stroke-width="1.9"/>
    <circle cx="46" cy="21" r="3.1" fill="currentColor" stroke="none"/>
    <path id="gestureHand" stroke-width="2.5" fill="#fff9db" d="M46 52l-11-12q-3-4 1-6q2-1 7 4V24a3.2 3.2 0 0 1 6.4 0v9q3.7-4 6 0q4-2 6 2q5-.8 5 4v4l-3 9Z"/>
   </g>
  </svg>`)
 }
 const wait=$('wait'),s=g.retrieveState,still=$('gentle').checked
 let state='',progress=0,lift=0,opacity=1,rest=false
 if(ready&&!g.practice&&!detailed()&&!scout.open&&!act.disabled){
  if(g.phase==='cast'){
   if(g.held){
    // Confirm an intentional press, then leave the power meter in charge.
    if(g.age<300){
     state='hold';progress=cap(g.age/120);opacity=1-smooth((g.age-120)/180)
    }
   }else{
    const retry=g.time.now-castHintAt
    const age=retry<=g.age?retry+125:g.age-(g.throws===0?900:5700)
    if(age>=0&&age%7200<1300){state='demo';progress=(age%7200)/1300}
   }
  }else if(g.phase==='retrieve'){
   const elapsed=g.time.now-s.lastMoveDecisionAt
   if(s.slowHeld){
    progress=cap(elapsed/500)
    state=progress===1?'lift':'hold'
    lift=smooth((elapsed-500)/150)
   }else if(s.decisionCount===1&&elapsed<=1800){
    // An early lift or an explicit-wait control scheme still allows Ⅱ.
    rest=true
   }else if(s.decisionCount<2){
    const age=s.decisionCount===1?elapsed-1800+125:g.age-(g.throws===1?550:2800)
    if(age>=0&&age%5400<1300){state='demo';progress=(age%5400)/1300}
   }else if(!s.lane?.active&&g.time.now>=g.warnUntil&&s.action==='idle'&&
            g.fishies.every(f=>f.interest<20)){
    // An otherwise valid short retrieve can stop in the gap between shoals.
    // Show the next movement only on empty water, never on a returning school.
    const quiet=g.time.now-s.lastDecisionAt-3000
    if(quiet>=0&&quiet%5400<1300){state='demo';progress=(quiet%5400)/1300}
   }
  }
 }
 if(wait.dataset.gesture!==(rest?'wait':''))wait.dataset.gesture=rest?'wait':''
 if(act.dataset.gesture!==state){
  act.dataset.gesture=state
  if(state==='demo')act.setAttribute('aria-description',g.phase==='cast'?'長押しして、狙う距離で離す':g.mode==='A'?'半秒ほど押して離し、待つを押す':'半秒ほど押して離す')
  else act.removeAttribute('aria-description')
 }
 if(!state)return
 if(state==='demo'){
  const t=progress*1300
  opacity=smooth(t/125)*(1-smooth((t-1075)/225))
  lift=1-smooth(t/245)+smooth((t-800)/205)
  progress=cap((t-245)/500)
 }
 // Reduced motion retains the symbol, with no travelling or pulsing shapes.
 if(still){opacity=1;progress=state==='lift'?1:.6;lift=state==='lift'?1:.35}
 $('gestureHint').style.opacity=opacity.toFixed(2)
 $('gestureTrace').style.strokeDashoffset=(100-progress*100).toFixed(1)
 $('gestureHand').setAttribute('transform','translate('+(lift*3).toFixed(1)+' '+(lift*6).toFixed(1)+')')
}
