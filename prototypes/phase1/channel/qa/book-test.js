// Append inside a script element after AINAN-Channel-Design.html, only for local QA.
;(async()=>{
  const q=sel=>document.querySelector(sel), list=sel=>[...document.querySelectorAll(sel)]
  const check=(condition,msg)=>{if(!condition)throw new Error(msg)}
  const read=id=>q('#'+id).textContent
  const tap=sel=>q(sel).click()
  const slider=(id,val)=>{
    const el=q('#'+id)
    el.value=val
    el.dispatchEvent(new Event('input',{bubbles:true}))
  }
  const pressed=sel=>q(sel).getAttribute('aria-pressed')==='true'
  const accuracy=(a,b)=>Math.abs(a-b)<1e-7
  const checkLayout=()=>{
    check(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'page wider than viewport')
    const rects=list('header button,main button,main input,nav a,.indexLinks a').map(x=>x.getBoundingClientRect())
    for(const [i,a] of rects.entries()){
      check(a.x>=-1&&a.right<=innerWidth+1&&a.width>20&&a.height>=30,'control bounds '+i)
      for(const b of rects.slice(i+1)){
        check(Math.min(a.right,b.right)-Math.max(a.x,b.x)<1 ||
              Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<1,'control overlap '+i)
      }
    }
    for(const el of list('.vals,.settings,.headline,.compare,.setting,.gallery,.chapter,.spread,.indexLinks,.directions,.listen,.listen button,.fishChoice,table')){
      check(el.scrollWidth<=el.clientWidth+1,'overflow '+el.className)
    }
  }
  function checkPoints(){
    const clouds=['Base','Now'].map(name=>{
      const radius=+q('#ring'+name).getAttribute('r')
      const dots=list('#points'+name+' circle')
      check(dots.length===32,'point count')
      return dots.map(dot=>{
        const point=['cx','cy'].map(axis=>+dot.getAttribute(axis)/radius)
        check(Math.hypot(...point)<=1.000001,'sample beyond ring')
        return point
      })
    })
    for(let j=0;j<32;j++)for(let i=0;i<2;i++){
      check(accuracy(clouds[0][j][i],clouds[1][j][i]),'point pairs do not share inputs')
    }
  }
  function checkValues(before,after){
    check(read('before')==='±'+before.toFixed(2),'baseline '+read('before'))
    check(read('after')==='±'+after.toFixed(2),'current '+read('after')+' expected '+after)
    check(accuracy(+q('#ringBase').getAttribute('r'),before*29),'baseline circle')
    check(accuracy(+q('#ringNow').getAttribute('r'),after*29),'current circle')
    for(const sel of ['.mode','.rods','.steps']){
      check(list(sel+' [aria-pressed=true]').length===1,'selection '+sel)
    }
    checkPoints()
    checkLayout()
  }
  check(document.title==='AINAN｜潮目の手帖','title')
  check(pressed('[data-set="1"]'),'initially previewing intermediate build')
  checkValues(4.5,30*(.17-.06*4/7-.02-.01-.01))
  tap('[data-set="0"]')
  check(pressed('[data-rod="1"]')&&pressed('[data-level="1"]')&&!pressed('#cap')&&!pressed('#bag'),'starting equipment')
  checkValues(4.5,4.5)
  tap('[data-rod="0"]')
  checkValues(4.5,5.1)
  check(read('gain').includes('拡大'),'novice penalty')
  tap('#cap')
  checkValues(4.5,4.8)
  tap('#bag')
  checkValues(4.5,4.5)
  tap('#cap')
  check(!pressed('#cap')&&pressed('#bag'),'independent accessories')
  checkValues(4.5,4.8)
  tap('[data-level="5"]')
  checkValues(4.5,4.2)
  tap('[data-rod="1"]')
  check(pressed('[data-level="1"]'),'rod-specific default')
  tap('[data-rod="0"]')
  check(pressed('[data-level="5"]'),'saved rod level')
  tap('[data-set="0"]')
  for(const count of [0,2,3,5,6,11,12,20,21,24]){
    slider('catchCount',count)
    const lvl=Math.floor(count/3)+1
    const rank=lvl>=8?'港の名人':lvl>=5?'人気の釣り師':lvl>=3?'一人前の釣り師':'港の釣り人'
    check(read('grade')==='Lv'+lvl+'　'+rank,'rank '+count)
    checkValues(4.5,30*(.15-.06*Math.min(lvl-1,7)/7))
  }
  for(const [cnt,stage] of [[0,0],[5,0],[6,1],[11,1],[12,2],[20,2],[21,3],[24,3]]) {
    slider('catchCount',cnt)
    check(list('.harbors [aria-pressed=true]').length===1&&list('.harbors button')[stage].getAttribute('aria-pressed')==='true','milestone '+cnt)
    checkLayout()
  }
  for(const t of [0,6,12,21]){
    tap('[data-catch="'+t+'"]')
    check(read('total')==String(t)&&read('uniform').length>0,'count '+t)
    checkLayout()
  }
  tap('[data-set="2"]')
  check(pressed('[data-rod="2"]')&&pressed('[data-level="5"]')&&pressed('#cap')&&pressed('#bag'),'max kit')
  checkValues(4.5,1.2)
  check(read('gain').includes('73.3%')&&read('gain').includes('縮小'),'improvement percentage')
  check(read('alternate').includes('±1.62 m → ±0.43 m'),'center result')
  tap('#center')
  checkValues(1.62,.432)
  slider('distance',20)
  checkValues(.54,.144)
  tap('#mixed')
  checkValues(1.5,.4)
  slider('distance',40)
  checkValues(3,.8)
  slider('distance',60)
  tap('[data-set="1"]')
  const decode=async img=>{
    img.loading='eager'
    if(img.decode)await img.decode()
    check(img.naturalWidth>0&&Math.abs(img.naturalWidth/img.naturalHeight-390/844)<.002,'image '+img.alt)
  }
  const shots=list('.shot img')
  check(shots.length===15,'fifteen screenshots')
  check(list('.chapter').length===5&&list('.gallery').every(group=>group.querySelectorAll('.shot').length===3),'five chapters of three')
  check(list('.shot').map(x=>x.dataset.scene).join(',')==='port,equip,watch,cast,retrieve,bite,fight,success,journal,beacon,landing,saba,miss,drill,revisit','chapter order')
  for(const link of list('a[href^="#"]')){
    check(document.getElementById(link.hash.slice(1)),'unknown anchor '+link.hash)
  }
  check(pressed('[data-focus="journal"]'),'journal is the main topic')
  await Promise.all(shots.map(decode))
  await Promise.all(list('#listen img').map(decode))
  check(list('#listen img').length===2&&q('#takeImage').src===shots[5].src,'take samples')
  const played=[],photos={},clips=[]
  let unlock,locked=true
  window.AudioContext=class {
    get state(){return locked?'suspended':'running'}
    resume(){return new Promise(ok=>{unlock=()=>{locked=false;ok()}})}
    createBuffer(ch,n,hz){
      const data=new Float32Array(n)
      return {data,hz,getChannelData:()=>data}
    }
    createBufferSource(){return {connect(){},stop(){this.stopped=true},start(){played.push(this.buffer);clips.push(this)}}}
  }
  const sample=async(id,label)=>{
    const images=list('#listen img')
    await Promise.all(images.map(decode))
    check(images.every(img=>img.alt.startsWith(label)),'descriptions for '+id)
    check(pressed('[data-bite="'+id+'"]')&&list('[data-bite][aria-pressed=true]').length===1,'fish choice '+id)
    check(read('nibbleLabel').includes(id==='aji'?'3回':id==='saba'?'2回':'1回')&&read('takeLabel').includes(id==='aji'?'横':id==='saba'?'反転':'深'),'fish cue '+id)
    checkLayout()
    return images.map(img=>img.src)
  }
  photos.tai=await sample('tai','マダイ')
  // Changing fish while audio is unlocking must not play the previous call.
  tap('#listenNibble');tap('[data-bite="aji"]');unlock();await Promise.resolve()
  check(played.length===0,'previous fish played after unlock')
  photos.aji=await sample('aji','アジ')
  tap('[data-bite="saba"]')
  photos.saba=await sample('saba','サバ')
  check(new Set([...photos.tai,...photos.aji,...photos.saba]).size===6,'fish photos did not change')
  for(const [id,label] of [['aji','アジ'],['saba','サバ'],['tai','マダイ']]){
    tap('[data-bite="'+id+'"]')
    check((await sample(id,label)).every((src,i)=>src===photos[id][i]),'photo restore '+id)
    const before=played.length
    tap('#listenNibble');tap('#listenHit')
    check(played.length===before+2&&clips[before].stopped,'exclusive playback '+id)
    const taps=Bites[id].taps
    check(taps.length===(id==='aji'?3:id==='saba'?2:1),'tap count '+id)
    // Compare the complete buffers, including silence between taps.
    for(const [i,name,events] of [[0,'nibble',taps],[1,'hit',[{ms:0,slot:Bites[id].hitSlot}]]]){
      const buf=played[before+i]
      check(buf.hz===48000,'sample rate')
      const expected=new Float32Array(buf.data.length)
      let end=0
      for(const {ms,slot} of events){
        const off=Math.round((ms-events[0].ms)*buf.hz/1000)
        const data=sounds.render(name,slot)
        expected.set(data,off);end=off+data.length
      }
      check(end===expected.length&&expected.every((v,j)=>buf.data[j]===v),id+' '+name+' sample mismatch')
    }
  }
  check(clips[1].stopped,'sound left playing across fish change')
  for(const name of ['retrieve','success','journal']){
    tap('[data-focus="'+name+'"]')
    check(pressed('[data-focus="'+name+'"]')&&list('.focusTabs button[aria-pressed=true]').length===1,'topic selection '+name)
    check(!q('#note-'+name).hidden&&list('.focusText div:not([hidden])').length===1,'topic note '+name)
    await decode(q('#focusImage'))
    const scene=q('[data-scene="'+name+'"] img')
    check(q('#focusImage').src===scene.src,'topic image '+name)
    checkLayout()
    tap('#featured')
    check(q('#viewer').open&&q('#large').src===scene.src,'topic lightbox '+name)
    tap('#close')
  }
  tap('.shot')
  check(q('#viewer').open,'dialog did not open')
  for(const image of shots){
    const large=q('#large')
    check(large.alt===image.alt,'unexpected slide')
    await decode(large)
    check(q('#viewer').scrollWidth<=q('#viewer').clientWidth+1,'viewer width')
    tap('#forward')
  }
  tap('#prev')
  check(q('#large').alt===shots[14].alt,'previous slide')
  tap('#close')
  check(!q('#viewer').open,'dialog did not close')
  window.scrollTo(0,0)
  console.error('BOOK-OK',innerWidth,innerHeight,'layout, 3 presets, 10 catch totals, 3 rods, per-rod levels, 2 items, 3 distances, 2 release modes, 32 paired points, 3 topics, 5 chapters, 15 steps, 3 fish, 6 photos, matched audio, viewer')
})().catch(e=>console.error('BOOK-FAIL',innerWidth,innerHeight,e.message))
