// Offsets in metres on the water plane, rotated to face the committed target.
function castReport(scene){
 const p=scene.plan,d=scene.castDist,delta=p?scene.angle-p.theta:0
 let missed
 if(!scene.win&&['hit','fight','retrieve'].includes(scene.fromPhase)){
  missed=scene.fromPhase==='retrieve'&&scene.retrieveState?.crossed?'crossed':scene.fromPhase
 }
 return {n:scene.book.throws+1,spot:scene.spot,missed,fish:scene.win?scene.target.fishDef.id:null,goal:p?p.d:null,heading:p?p.theta:null,dist:d,
  miss:p?scene.deviation:null, dx:p?d*sin(delta):null,dy:p?d*cos(delta)-p.d:null,trial:!!scene.kit.trial}
}
// Avoid displaying '1.00 m' for a cast beyond the 1 m threshold.
function missText(m,places=2){
 return m>1&&Number(m.toFixed(places))===1?'1 m超':m.toFixed(places)+' m'
}
function directionText(e){
 const out=[]
 if(Math.abs(e.dx)>=.05)out.push((e.dx<0?'左 ':'右 ')+Math.abs(e.dx).toFixed(1)+' m')
 if(Math.abs(e.dy)>=.05)out.push((e.dy<0?'手前 ':'沖 ')+Math.abs(e.dy).toFixed(1)+' m')
 return out.join('　')||'ほぼ狙いどおり'
}
function waterAdvice(scene,value){
 const s=scene.retrieveState,n=s.decisionCount,elapsed=scene.time.now-s.lastMoveDecisionAt
 const cue=(title,sub)=>({title,sub})
 if(scene.time.now<scene.warnUntil)return cue('魚が警戒中',s.slowHeld?'指を離して動きを止めよう':'少し動かさずに待とう')
 if(s.slowHeld){
  if(elapsed>=1700)return cue('巻きすぎに注意',n<2?'離して、短く巻き直そう':'指を離して反応を待とう')
  if(elapsed>=410)return cue('ここで止めよう',scene.mode==='A'?'離して「待つ」を押そう':'指を離して魚の反応を見よう')
  return cue('ゆっくり誘う','少し巻いてから指を離そう')
 }
 if(n===0)return value>=20?cue('魚が気づいた','半秒ほど巻いて離そう'):cue('魚を誘おう','半秒ほど巻いて離そう')
 if(n===1)return elapsed<=1800?cue('動きを止めよう','「待つ」で食いつきを誘おう'):cue('もう一度誘おう','少し巻いてから止めよう')
 if(value>=65)return cue('ウキに注目','小さな揺れは見送ろう')
 if(value>=20)return cue('魚が近づいている','巻かずに反応を待とう')
 if(elapsed<1400)return cue('反応を待とう','水面の動きに注目')
 return cue('少し場所を変えよう','短く巻いて魚影を探そう')
}
function paintJournal(index=0){
 const b=g.book,s=Growth.stats(g.score,{...g.kit,trial:false},60),list=b.recent
 const put=(id,text)=>$(id).textContent=text
 put('bookRank','Lv.'+s.earned+'　'+s.rank)
 put('bookNext',s.next?'次まで '+s.next+'尾':'スキルの精度は最大')
 $('expLine').style.width=(s.next?(3-s.next)*100/3:100)+'%'
 put('ajiCount',b.aji+' 尾');put('taiCount',b.tai+' 尾');put('sabaCount',b.saba+' 尾')
 put('throwCount',b.throws+' 投');put('goodCount',b.good+' / '+b.guided)
 put('bestMiss',b.best===null?'—':missText(b.best))
 const dim=Math.max(1.5,Math.ceil(Math.max(0,...list.map(e=>e.miss||0))+.05))
 const scale=65/dim,wrap=$('records')
 $('oneMeter').setAttribute('r',scale)
 // Numbered callouts fan out from crowded spots. The small fixed dot is the real landing.
 const labels=[],order=list.map((_,i)=>i).sort((a,b)=>Number(b===index)-Number(a===index))
 const plotted=order.map(i=>{
  const e=list[i]
  if(e.goal===null)return ''
  const chosen=i===index
  const x=85+e.dx*scale,y=88-e.dy*scale,r=chosen?10:8
  let xx=x,yy=y,leader=''
  outer:for(let dr=0;dr<65;dr+=5)for(let a=0;a<24;a++){
   const u=x+dr*cos(a*pi/12),v=y+dr*sin(a*pi/12)
   if(u<17||u>153||v<28||v>148||labels.some(q=>Math.hypot(q.x-u,q.y-v)<r+q.r+2))continue
   xx=u;yy=v;break outer
  }
  labels.push({x:xx,y:yy,r})
  if(xx!==x||yy!==y)leader='<line x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'" stroke="#fff"/><circle cx="'+x+'" cy="'+y+'" r="2.7" fill="#fff"/>'
  return leader+'<g transform="translate('+xx+' '+yy+')"><circle r="'+r+'" stroke="#072c45" stroke-width="1.5" fill="'+(chosen?'#ffde72':'#f4fafa')+'"/><text y="4" text-anchor="middle" fill="#07364d" font-size="12" font-weight="bold">'+(i+1)+'</text></g>'
 })
 $('points').innerHTML=plotted.reverse().join('')
 const selected=list[index]
 const hint=({
  hit:'赤い先が消えたら水面をタップ。',
  fight:'魚が走る間は休み、止まったら巻こう。',
  retrieve:'波紋の近くで短く巻いて止めよう。',
  crossed:'銀の筋が進む先へ投げてみよう。'
 })[selected?.missed]
 $('nextCast').hidden=!hint
 put('nextCast',hint||'')
 if(!list.length){
  wrap.textContent='最初の一投を終えると、ここに記録が残ります。'
  put('logResult','沖の波紋を探そう')
  put('logHint','「沖を見る」で狙いを決めると、着水のずれを比べられます。')
 }else{
  if(wrap.children.length!==list.length){wrap.textContent='';for(let i=0;i<list.length;i++)wrap.appendChild(document.createElement('button'))}
  const fishName=e=>({aji:'アジ',tai:'マダイ',saba:'サバ'})[e.fish]||'釣果なし'
  list.forEach((e,i)=>{
   const el=wrap.children[i],where=Spots.names[e.spot]+' · '+fishName(e)
   el.setAttribute('aria-pressed',String(index===i))
   el.setAttribute('aria-label','新しい順で'+(i+1)+'投目、'+where+'、'+e.dist.toFixed(1)+'メートル '+(e.goal===null?'自由投げ':'ずれ'+e.miss.toFixed(2)+'メートル'))
   const mark=e.goal===null?'自由':e.miss<=1?'好投':missText(e.miss,1)
   el.innerHTML='<i>'+(i+1)+'</i><span>'+e.dist.toFixed(1)+' m<b>'+mark+'</b><small>'+where+'</small></span>'
   el.onclick=()=>paintJournal(i)
  })
  const e=selected,summary=fishName(e)
  put('logResult','第'+e.n+'投　'+Spots.names[e.spot]+'　'+summary+(e.trial?'（体験）':'')+(e.goal===null?'　自由投げ':'　狙い '+e.goal.toFixed(1)+' m'))
  put('logHint',e.goal===null?'着水 '+e.dist.toFixed(1)+' m　自由投げは狙いを再指定できません。':'ずれ '+missText(e.miss)+'　'+directionText(e))
 }
 put('persistence',({session:'保存できないため、このページを閉じるまで記録します',invalid:'保存データを読み込めませんでした',new:'釣果と装備はこのブラウザに保存します',saved:'このブラウザに保存済み'})[g.saveStatus])
 const replay=selected&&selected.goal!==null
 put('bookReturn',replay?'この狙いで'+Spots.names[selected.spot]+'へ':g.phase==='result'?'結果に戻る':'港に戻る')
 $('bookReturn').onclick=()=>{
  $('logbook').close()
  if(!replay)return
  if(g.spot!==selected.spot)g.lastMark=null
  g.spot=selected.spot
  g.plan=Aim6.select(selected.goal,selected.heading,Growth.stats(g.score,g.kit,selected.goal).rate)
  g.reset();render()
 }
}
function wireBook(){
 const sheet=$('logbook')
 $('journalButton').onclick=()=>{
  if(!ready||scout.open||dialog.open||$('gearDialog').open||sheet.open||ptr!==null||g.held||!['result','cast'].includes(g.phase))return
  if(!$('bookHead').style.backgroundImage)loadArt('aerial').then(ok=>{if(ok)$('bookHead').style.backgroundImage='linear-gradient(105deg,#032841fa,#075062cc),url("'+art.aerial.src+'")'})
  paintJournal();sheet.showModal();$('bookBody').scrollTop=0
 }
 $('bookClose').onclick=()=>sheet.close()
}
// Converging wakes are a second visual cue when the sound is muted.
// Bright bubbles travel behind the fish. Reduce movement mode suppresses this layer.
function pursuitWake(x,y,w,dir,tilt,t,intensity){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(dir,1)
 const half=w*.44
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const u=(t*.97+j/3)%1
   c.globalAlpha=(1-u)*(.27+.54*intensity)
   const dx=half*(.82-u*.92)
   curve(dx,s*(3+u*7),dx-9,s*(9+u*9),dx-21,s*(9+14*u),'#dcfbff',1.6-u)
  }
 }
 for(let i=0;i<7;i++){
  const u=(t*.88+i*.43)%1,tx=-half*.65-u*half,ty=(i%2===0?-1:1)*(4+7*u)+3*sin(i+7*t)
  c.globalAlpha=(1-u)*.64
  ellipse(tx,ty,1.4+u,1.2+u,'#caffff',.9)
 }
 c.restore()
}
