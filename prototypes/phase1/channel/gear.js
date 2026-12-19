// The fitting room uses a private copy, with separate levels for all three rods.
const fitting={kit:null,d:60}
function openGear(){
 const sheet=$('gearDialog')
 if(!ready||g.phase!=='cast'||g.held||ptr!==null||dialog.open||$('logbook').open||sheet.open||scout.drag)return
 fitting.kit=Growth.copy(g.kit)
 fitting.d=scout.open?scout.draft.d:g.plan?g.plan.d:60
 $('gearApply').textContent=!scout.open&&!g.plan?'反映して沖を見る':'装備を反映'
 const head=$('gearHead')
 if(!head.style.backgroundImage)head.style.backgroundImage='linear-gradient(105deg,#02253dfc 0%,#023853de 55%,#0238536b),url("'+art.aerial.src+'")'
 showGear()
 sheet.showModal()
 $('gearBody').scrollTop=0
}
function showGear(){
 const {kit:k,d}=fitting,s=Growth.stats(g.score,k,d),before=Growth.stats(g.score,g.kit,d)
 const put=(id,txt)=>{$(id).textContent=txt}
 const state=(id,v)=>$(id).setAttribute('aria-pressed',String(v))
 put('targetDistance',d.toFixed(1)+' m先の最大ブレ')
 put('newRadius','±'+s.radius.toFixed(2))
 put('onCentre','中央で離すと ±'+s.perfect.toFixed(2)+' m')
 const changed=Math.abs(s.radius-before.radius)>.0001
 $('oldRing').style.display=changed?'':'none'
 $('oldRing').setAttribute('r',58*before.rate/.17)
 $('newRing').setAttribute('r',58*s.rate/.17)
 put('compareText',changed?'点線は変更前　±'+before.radius.toFixed(2)+' m':'黄色い円が着水の目安')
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
 $('tryMaster').onclick=change(k=>k.trial=!k.trial)
 $('equipCap').onclick=change(k=>k.cap=!k.cap)
 $('equipBag').onclick=change(k=>k.bag=!k.bag)
 $('weaker').onclick=change(k=>k.levels[k.rod]=Math.max(1,k.levels[k.rod]-1))
 $('stronger').onclick=change(k=>k.levels[k.rod]=Math.min(5,k.levels[k.rod]+1))
}
