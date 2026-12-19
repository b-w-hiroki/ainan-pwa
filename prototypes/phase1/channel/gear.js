// The fitting room uses a private copy, with separate levels for all three rods.
const fitting={kit:null,d:60,scene:0,spot:0}
function openGear(){
 const sheet=$('gearDialog')
 if(!ready||g.phase!=='cast'||g.held||ptr!==null||dialog.open||$('logbook').open||sheet.open||scout.drag)return
 fitting.kit=Growth.copy(g.kit)
 fitting.spot=scout.open?scout.spot:g.spot
 fitting.d=scout.open?scout.draft.d:g.plan?g.plan.d:60
 $('gearApply').textContent=!scout.open&&!g.plan?'反映して沖を見る':'装備を反映'
 fitting.scene=Harbor.view(g)
 // A user can open the fitting room before the other time of day has loaded.
 const spot=fitting.spot
 for(const key of [shoreName(0,spot),shoreName(2,spot)]){
  if(!art[key])loadArt(key).then(ok=>{
   if(ok&&sheet.open&&fitting.spot===spot)showGear()
  })
 }
 showGear()
 sheet.showModal()
 $('gearBody').scrollTop=0
}
function showGear(){
 const {kit:k,d}=fitting,s=Growth.stats(g.score,k,d),before=Growth.stats(g.score,g.kit,d)
 const max=Harbor.stage(g.score,k)
 const id=fitting.scene=Math.min(fitting.scene,max)
 const put=(id,txt)=>{$(id).textContent=txt}
 const state=(id,v)=>$(id).setAttribute('aria-pressed',String(v))
 put('gearTitle',Harbor.names[id])
 put('sceneHint',max===3?(s.trial?'名人体験中 · 全景色':'全景色を選べます'):'次の景色まで '+((Harbor.levels[max+1]-1)*3-g.score)+'尾')
 for(let i=0;i<4;i++){
  const b=$('port'+i),thumb=b.querySelector('canvas')
  b.disabled=i>max
  b.querySelector('span').textContent=b.disabled?'Lv.'+Harbor.levels[i]:Harbor.names[i]
  b.setAttribute('aria-label',Harbor.names[i]+(b.disabled?'・Lv.'+Harbor.levels[i]+'で開放':''))
  state('port'+i,i===id)
  if(thumb.dataset.spot!==String(fitting.spot)){
   const brush=thumb.getContext('2d')
   Harbor.paint(brush,art,i,[i===1?153:i===2&&!fitting.spot?923:0,153,540,336],[0,0,180,112],0,true,fitting.spot)
   if(i===3)Harbor.festival(brush,180,4,.55,0,true)
   thumb.dataset.spot=art[shoreName(i,fitting.spot)]?String(fitting.spot):''
  }
 }
 dressPreview(k,s.level,id)
 put('targetDistance',d.toFixed(1)+' m先の最大ブレ')
 put('newRadius','±'+s.radius.toFixed(2))
 put('onCentre','中央で離すと ±'+s.perfect.toFixed(2)+' m')
 const changed=Math.abs(s.radius-before.radius)>.0001
 $('oldRing').style.display=changed?'':'none'
 $('oldRing').setAttribute('r',58*before.rate/.17)
 $('newRing').setAttribute('r',58*s.rate/.17)
 put('compareText',changed?'変更前　±'+before.radius.toFixed(2)+' m':'黄色い円が着水の目安')
 put('skillTitle','Lv.'+s.level+'　'+s.rank)
 put('toNext',s.trial?'体験中　現在は Lv.'+s.earned:s.next?'釣果 '+g.score+'尾　次まであと'+s.next+'尾':'釣果 '+g.score+'尾　精度は最大')
 $('tryMaster').hidden=s.earned>=8
 state('tryMaster',s.trial)
 put('tryMaster',s.trial?'体験を終了':'名人を体験')
 for(let i=0;i<3;i++)state('rod'+i,i===k.rod)
 const lv=k.levels[k.rod]
 put('rodLevel','Lv.'+lv)
 for(let i=0;i<5;i++)$('pips').children[i].classList.toggle('lit',i<lv)
 $('weaker').disabled=lv===1;$('stronger').disabled=lv===5
 state('equipCap',k.cap);state('equipBag',k.bag)
}
function applyGear(){
 g.kit=Growth.copy(fitting.kit)
 Harbor.select(g,fitting.scene)
 g.saveStatus=Journal.save(g.book,g.kit)
 if(g.plan)g.plan.rate=Growth.stats(g.score,g.kit,g.plan.d).rate
 if(scout.open)scout.draft.rate=Growth.stats(g.score,g.kit,scout.draft.d).rate
 $('gearDialog').close()
 if(!scout.open&&!g.plan)openScout()
 else render()
}
function wireGear(){
 $('gearPort').onclick=$('gearScout').onclick=openGear
 $('gearCancel').onclick=()=>$('gearDialog').close()
 $('gearApply').onclick=applyGear
 const change=fn=>()=>{fn(fitting.kit);showGear()}
 for(let i=0;i<3;i++)$('rod'+i).onclick=change(k=>k.rod=i)
 $('tryMaster').onclick=change(k=>{
  k.trial=!k.trial
  fitting.scene=k.trial?3:g.kit.trial?Harbor.stage(g.score,k):Harbor.view(g)
 })
 for(let i=0;i<4;i++)$('port'+i).onclick=change(k=>{
  if(i<=Harbor.stage(g.score,k))fitting.scene=i
 })
 $('equipCap').onclick=change(k=>k.cap=!k.cap)
 $('equipBag').onclick=change(k=>k.bag=!k.bag)
 $('weaker').onclick=change(k=>k.levels[k.rod]=Math.max(1,k.levels[k.rod]-1))
 $('stronger').onclick=change(k=>k.levels[k.rod]=Math.min(5,k.levels[k.rod]+1))
}

// Render a still fitting portrait. No gameplay clock, aim or save state is advanced.
function dressPreview(kit,lv,id){
 const el=$('gearPreview'),ctx=el.getContext('2d')
 const alt=[Spots.names[fitting.spot],Harbor.names[id],Growth.rods[kit.rod]+' Lv.'+kit.levels[kit.rod],
  kit.cap?'潮風キャップ':'白い帽子',kit.bag?'タックルバッグ':'', '釣り師 Lv.'+lv]
 el.setAttribute('aria-label',alt.filter(Boolean).join('、'))
 ctx.save()
 Harbor.paint(ctx,art,id,[id===2&&!fitting.spot?949:0,107,570,599],[0,0,400,420],0,true,fitting.spot)
 if(id===3)Harbor.festival(ctx,400,3,.86,0,true)
 ctx.fillStyle='#714237';ctx.fillRect(0,379,338,41)
 for(let i=0;i<3;i++){
  ctx.fillStyle=fitting.spot?(id>=2?'#997379':'#acc0c3'):i%2?'#be7b50':'#dfa06b'
  ctx.fillRect(0,380+i*16,334+i*4,14)
  ctx.fillStyle='#ffdea2';ctx.fillRect(0,380+i*16,334+i*4,2)
 }
 ctx.fillStyle='#422d4066';ctx.beginPath();ctx.ellipse(151,398,130,16,0,0,Math.PI*2);ctx.fill()
 Wardrobe.idle(ctx,art,-7,-11,1.036,kit,lv)
 ctx.restore()
}
