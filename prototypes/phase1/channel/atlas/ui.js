const el=id=>document.getElementById(id)
const init=()=>({site:'A',pos:0,season:'summer',time:'morning',weather:'sunny',bait:'worm'})
let state=init(),memo=null,focusId=null,previousId=null
const textOf=s=>[places[s.site][0],pad(s)[0],...Object.keys(labels).map(k=>labels[k][s[k]])].join(' · ')
const plate=f=>{
 const i=fish.indexOf(f)
 return '<span class="plate" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%" aria-hidden="true"></span>'
}
function tab(name){
 document.querySelectorAll('main>section').forEach(v=>v.hidden=v.id!==name)
 document.querySelectorAll('[data-page]').forEach(v=>v.setAttribute('aria-pressed',v.dataset.page===name))
 window.scrollTo(0,0)
}
function draw(){
 const s=state,[place,unlock,learn,boss,spots]=places[s.site]
 const [title,d,hint]=pad(s)
 document.querySelectorAll('[data-site]').forEach(v=>v.setAttribute('aria-pressed',v.dataset.site===s.site))
 document.querySelectorAll('[data-pos]').forEach(v=>{
  const i=Number(v.dataset.pos),[name,dist]=spots[i]
  v.setAttribute('aria-pressed',i===s.pos)
  v.setAttribute('aria-label',(i+1)+' '+name+' '+dist+'メートル')
  if(v.parentNode.id==='stations')v.innerHTML=name+'<small>'+dist+' m</small>'
 })
 for(const k in labels)el(k).value=s[k]
 const x=[67,180,293][s.pos],[tx,ty]=[[104,104],[162,67],[247,31]][s.pos]
 const arc='M'+x+' 160 Q'+(x+tx)/2+' '+(ty-8)+' '+tx+' '+ty
 el('chart').innerHTML=chart(s.site,s.time,s.weather,s.season)+
  '<g fill="none" stroke-linecap="round"><path stroke="#062840" stroke-opacity=".5" stroke-width="3" d="'+arc+'"/>'+
  '<path stroke="white" stroke-width="2" stroke-dasharray="3 5" d="'+arc+'"/>'+
  '<g transform="translate('+tx+' '+ty+')"><ellipse rx="15" ry="8" stroke="white"/><ellipse rx="9" ry="5" stroke="#ffe999"/><circle r="3" fill="#ffbf40" stroke="#092941"/></g></g>'
 el('chart').setAttribute('aria-label',textOf(s)+'、'+d+'メートルへのキャスト例')
 el('access').textContent='解放　'+unlock+'　｜　主の目標　'+boss
 const visibility={sunny:'光の切れ目を見る',cloudy:'影の輪郭を追う',rainy:'雨粒と違う引き波を探す'}
 const access={worm:'標準餌は最初から',shrimp:'エビは魚市場 Lv.1',special:'特製は港まつり広場 Lv.1'}
 el('condition').textContent=visibility[s.weather]+'　／　'+access[s.bait]
 const list=candidates(s),prev=memo?candidates(memo):[]
 el('summary').textContent=band[zone(d)]+'の候補　'+list.length+'種　/　'+(memo?'重みと記録からの差':'抽選の重み順')
 if(!list.some(r=>r.f.id===focusId))focusId=list[0].f.id
 el('baseline').hidden=!memo
 if(memo){
  const lost=prev.filter(a=>!list.some(b=>b.f===a.f)).map(a=>a.f.name)
  el('baseline').innerHTML='<b>比較元</b>　'+textOf(memo)+' · '+fish.find(f=>f.id===previousId).name+(lost.length?'<br>候補から外れた魚　'+lost.join('・'):'')+'<button id="recall">この条件に戻す</button>'
 }
 const active=document.activeElement?.dataset?.pick
 el('school').innerHTML=list.map(({f,w})=>{
  const last=prev.find(a=>a.f===f),diff=last?+(w-last.w).toFixed(1):0
  const delta=!last?'新規':diff===0?'同じ':(diff>0?'+':'')+diff.toFixed(1)
  return '<button data-pick="'+f.id+'" aria-pressed="'+(f.id===focusId)+'"><span class="specimen">'+plate(f)+'</span><span>'+f.name+'<small>'+methods[f.method]+'</small></span><span class="score">'+w.toFixed(1)+(memo?'<small>'+delta+'</small>':'')+'</span></button>'
 }).join('')
 if(active&&active===focusId)document.querySelector('[data-pick="'+active+'"]').focus({preventScroll:true})
 const f=list.find(a=>a.f.id===focusId).f
 el('area').textContent=place+'　/　'+learn
 el('mission').textContent=title+'　'+d+' m'
 el('cue').innerHTML=hint+'<br><b>'+f.name+'なら　'+methods[f.method]+'</b>'
 el('detail').innerHTML='<b>'+f.name+'　/　'+notes[f.id][0]+'</b><p>'+notes[f.id][1]+'</p>'
}
el('places').innerHTML=Object.keys(places).map(k=>'<button data-site="'+k+'">'+places[k][0]+'</button>').join('')
el('stations').innerHTML=[0,1,2].map(i=>'<button data-pos="'+i+'"></button>').join('')
el('pins').innerHTML=[67,180,293].map((x,i)=>'<button data-pos="'+i+'" style="left:'+x/3.6+'%;top:78.43%"><span>'+(i+1)+'</span></button>').join('')
el('filters').innerHTML=Object.keys(labels).map((k,i)=>'<label>'+['季節','時間','天候','餌'][i]+'<select id="'+k+'">'+Object.entries(labels[k]).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')+'</select></label>').join('')
el('catalog').innerHTML=fish.map(f=>'<button data-try="'+f.id+'">'+plate(f)+'<b>'+f.name+'</b><small>'+f.sites.map(k=>places[k][0]).join('・')+'</small><small>'+methods[f.method]+(f.id==='kue'?'　特製限定':'')+'　↗</small></button>').join('')
el('filters').onchange=e=>{state[e.target.id]=e.target.value;draw()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const a=b.dataset
 if(a.page)return tab(a.page)
 if(a.site)state.site=a.site
 if(a.pos!==undefined)state.pos=Number(a.pos)
 if(a.try){focusId=a.try;state=target(a.try);tab('map')}
 if(a.pick)focusId=a.pick
 if(b.id==='save'){memo={...state};previousId=focusId}
 if(b.id==='recall'){state={...memo};focusId=previousId}
 if(b.id==='reset'){state=init();focusId=previousId=memo=null}
 draw()
 if(a.try)document.querySelector('[data-site="'+state.site+'"]').focus({preventScroll:true})
})
draw()
