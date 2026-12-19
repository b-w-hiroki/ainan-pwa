// Append to a disposable atlas immediately before closing its script tag.
;(()=>{
 const check=(ok,why)=>{if(!ok)throw Error(why)}
 const tap=sel=>document.querySelector(sel).click()
 const fits=()=>check(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'horizontal overflow')
 const field=(k,v)=>{el(k).value=v;el(k).dispatchEvent(new Event('change',{bubbles:true}))}
 for(const place in places){
  tap('[data-site="'+place+'"]')
  for(let i=0;i<3;i++){
   tap('#pins [data-pos="'+i+'"]')
   check(state.pos===i&&state.site===place,'position')
   check(el('chart').querySelector('path')&&el('school').children.length,'map or candidates')
   fits()
  }
 }
 tap('#reset');tap('[data-pick="saba"]');tap('#save');tap('[data-pick="aji"]')
 const original=el('school').textContent
 field('season','winter');field('time','night');field('weather','rainy');field('bait','special')
 check(!el('baseline').hidden&&original!==el('school').textContent,'missing difference')
 tap('#recall')
 check(textOf(state)===textOf(init())&&focusId==='saba','recall')
 for(const f of fish){
  tap('[data-page="fish"]');fits()
  tap('#catalog [data-try="'+f.id+'"]')
  check(!el('map').hidden&&focusId===f.id&&el('detail').textContent.includes(f.name),'reverse '+f.id)
  fits()
 }
 field('bait','worm')
 check(!el('school').textContent.includes('クエ')&&focusId!=='kue','bait lock')
 tap('[data-page="voyage"]');fits()
 tap('#voyage [data-try="kue"]')
 check(state.site==='C'&&state.bait==='special','master challenge')
 tap('#reset')
 check(memo===null&&el('baseline').hidden,'reset')
 console.error('ATLAS-OK',innerWidth,innerHeight,'all 9 positions, all 9 fish, compare/restore, bait lock and reset')
})()
