// Offline signal checks, independent of device volume, latency and player recognition.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {rate,render,play}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'sound5.js'),'utf8')+'\n;sounds')
const low=(samples,hz)=>{
 const k=1-Math.exp(-2*Math.PI*hz/rate)
 let z=0
 return samples.map(v=>z+=(v-z)*k)
}
function rms(samples,from,to){
 const a=samples.subarray(rate*from/1000,rate*to/1000)
 return Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length)
}
function cue(name,slot=0){
 const a=render(name,slot)
 assert(a.length<=rate*.30&&a.length>=rate*.09)
 assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<.5))
 // Two one-pole filters approximate a midrange-only comparison, not a phone simulator.
 const lo=low(a,300),mid=low(a,3500).map((v,i)=>v-lo[i])
 const upper=low(a,2300).map((v,i)=>a[i]-v)
 return {
  attack:rms(mid,0,25),tail:rms(mid,35,90),late:rms(mid,95,145),
  body:rms(low(a,420),0,45)/rms(a,0,45),brightness:rms(upper,35,90)/rms(a,35,90)
 }
}
const taps=[0,1,2].map(i=>cue('nibble',i)),tug=cue('nibble',3)
const aji=cue('hit',0),tai=cue('hit',1),hook=cue('hook')
for(const tap of taps){
 assert(tap.attack>.01&&tap.tail<tap.attack*.1,'brief aji peck')
 assert(tug.body>tap.body+.15&&tug.tail>tap.tail*6,'heavier, longer tai tug')
}
for(const [hit,lead] of [[aji,taps],[tai,[tug]]]){
 assert(hit.attack>Math.max(...lead.map(c=>c.attack))*2.5,'clear take after the last dip')
 assert(hit.tail>hit.attack*.4,'line rings after the plunge')
 assert(hit.attack>hook.attack*2,'distinct from hook confirmation')
}
assert(tai.body>aji.body+.13&&tai.late>aji.late*2,'lower, longer tai take')
assert(aji.brightness>tai.brightness+.1,'brighter aji line and spray')

// Alternate fish within one context to check that the prior fish's sound
// cannot leak through a cache key collision. The second pass should be free.
const buffers=new Set()
let creates=0
const ctx={
 state:'running',
 createBuffer(ch,n,hz){
  creates++
  assert.equal(hz,rate)
  const data=new Float32Array(n)
  return {getChannelData:()=>data}
 },
 createBufferSource(){return {connect(){},start(){buffers.add(this.buffer)}}}
}
for(let pass=0;pass<2;pass++)for(const [name,count] of [['nibble',6],['hit',3],['strain',1]]){
 for(let i=0;i<count;i++)play(ctx,name,i)
}
assert.equal(creates,10)
assert.equal(buffers.size,10)
ctx.state='closed'
for(const name of ['nibble','hit','hook']){play(undefined,name);play(ctx,name)}
assert.equal(creates,10)
const db=(a,b)=>(20*Math.log10(a/b)).toFixed(1)
console.log('Filtered first 25 ms: strike over pecks (aji dB)',...taps.map(t=>db(aji.attack,t.attack)),
 '· over tug (tai dB)',db(tai.attack,tug.attack),'· 10 cached variants and mute OK')
