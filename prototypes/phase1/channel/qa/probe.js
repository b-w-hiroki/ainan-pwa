;(()=>{
  // Inserted into a temporary copy immediately before the game's JS.
  // never alter game time, state, RNG, inputs or image URL.
  const mode='__MODE__', duration=__DURATION__, now=()=>performance.now()
  const send=(ev,obj)=>console.error('AINANBENCH '+ev+' '+JSON.stringify(obj))
  const begin=now()
  const images=new Set()
  const desc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
  Object.defineProperty(HTMLImageElement.prototype,'src',{
    ...desc,set(src){images.add(this);desc.set.call(this,src)}
  })
  const imageStats=()=>{
    const loaded=[...images].filter(x=>x.complete&&x.naturalWidth)
    return {assigned:images.size,loaded:loaded.length,megapixels:loaded.reduce((a,x)=>a+x.naturalWidth*x.naturalHeight,0)/1e6}
  }
  const app=document.querySelector('#app'),act=document.querySelector('#act')
  const observe=new MutationObserver(()=>{
    if(!app.classList.contains('ready')||app.dataset.phase!=='cast'||act.disabled||act.hidden)return
    observe.disconnect()
    const submission=now()
    const rect=act.getBoundingClientRect(),hit=act.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2))
    const enabled=now()
    if(!hit)throw Error('cast button not hittable')
    const start={begin,submission,enabled,dpr:devicePixelRatio,...imageStats()}
    requestAnimationFrame(()=>{
      start.raf1=now()
      requestAnimationFrame(()=>{
        start.raf2=now()
        start.raf2Images=imageStats()
        start.paint=performance.getEntriesByType('paint').map(x=>[x.name,x.startTime])
        start.canvas=[...document.querySelectorAll('canvas')].map(c=>[c.width,c.height])
        send('ready',start)
        if(mode==='start')return
        setTimeout(measure,500)
      })
    })
  })
  observe.observe(app,{attributes:true})
  function measure(){
    const counts={},byLayer={}
    let renderMs=0,frames=0
    if(typeof window.render==='function'){
      const original=window.render
      window.render=function(...args){
        const before=now(),r=original.apply(this,args)
        renderMs+=now()-before;frames++;return r
      }
    }
    if(mode==='calls'){
      const prototypes=new Set([CanvasRenderingContext2D.prototype])
      if(window.OffscreenCanvasRenderingContext2D)prototypes.add(OffscreenCanvasRenderingContext2D.prototype)
      for(const proto of prototypes)
      for(const op of ['drawImage','clearRect','fillRect','strokeRect','fill','stroke','fillText','strokeText','putImageData']){
        const original=proto[op]
        if(!original)continue
        proto[op]=function(...args){
          counts[op]=(counts[op]||0)+1
          const id=this.canvas.id||'unnamed'
          byLayer[id]=(byLayer[id]||0)+1
          if(op==='drawImage'&&args[0] instanceof HTMLImageElement&&args[0].naturalWidth>=1100)
            counts.largeImages=(counts.largeImages||0)+1
          return original.apply(this,args)
        }
      }
    }
    send('start',imageStats())
    const t0=now()
    setTimeout(()=>{
      const ms=now()-t0
      const total=Object.entries(counts).reduce((n,[k,v])=>k==='largeImages'?n:n+v,0)
      send('end',{ms,frames,renderMs,rate:frames*1000/ms,callsPerSecond:total*1000/ms,callsPerFrame:total/frames,counts,byLayer,...imageStats()})
    },duration)
  }
})()
