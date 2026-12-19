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
 return {attack:rms(mid,0,25),tail:rms(mid,35,90),body:rms(low(a,420),0,45)/rms(a,0,45)}
}
const taps=[cue('nibble',0),cue('nibble',3)],hit=cue('hit'),hook=cue('hook')
for(const t of taps){
 assert(t.attack>.01&&t.tail<t.attack*.2,'brief, audible tap')
 assert(hit.attack>t.attack*2.5&&hit.body>t.body+.1,'stronger, deeper strike onset')
}
assert(taps[1].tail>taps[0].tail*2,'second tap carries more water')
assert(hit.tail>hit.attack*.4,'line rings after the plunge')
assert(hit.attack>hook.attack*2&&hit.body>hook.body+.08,'distinct from hook confirmation')
let starts=0
const ctx={state:'closed',createBufferSource(){starts++}}
for(const name of ['nibble','hit','hook']){play(undefined,name);play(ctx,name)}
assert.equal(starts,0)
const db=other=>(20*Math.log10(hit.attack/other.attack)).toFixed(1)
console.log('Strike onset over taps / hook (first 25 ms, filtered dB):',...taps.map(db),'/',db(hook), '· mute OK')
