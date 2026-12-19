// Run with Node after python build.py. Exercises the delivered game's own code.
// Browser layout, touch ergonomics and artwork are tested separately.
'use strict'
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const path = require('node:path')
const html = fs.readFileSync(path.join(__dirname, 'AINAN-Channel.html'), 'utf8')
const script = html.split('<script>')[1].split('</script>')[0]
const noop = () => {}
const nodes = new Map()
const gradient = () => ({addColorStop: noop})
const context2D = new Proxy({
  createLinearGradient: gradient, createRadialGradient: gradient,
  measureText: text => ({width: String(text).length * 8})
}, {get: (obj,key) => obj[key] ?? noop})
function el(id) {
  if (!nodes.has(id)) nodes.set(id, {
    dataset: {}, style: {setProperty:noop}, classList: {add:noop,remove:noop,toggle:noop},
    clientWidth:390, clientHeight:844, getContext: () => context2D,
    getBoundingClientRect: () => ({x:0,y:0,left:0,top:0,right:390,bottom:844,width:390,height:844}),
    setPointerCapture:noop, releasePointerCapture:noop,
    setAttribute:noop, addEventListener:noop, querySelector: el, querySelectorAll: () => []
  })
  return nodes.get(id)
}
const context = {
  window:{addEventListener:noop}, performance:{now:()=>0}, Image:class{}, requestAnimationFrame:noop,
  document:{createElement:()=>el(Symbol()),getElementById:el,querySelector:el,
            querySelectorAll:()=>[],addEventListener:noop}
}
vm.runInNewContext(script + '\n;ready=true;globalThis.api={Growth,Aim6,g,seed:fn=>{Math.random=fn}}', context)
const {Growth, Aim6, g, seed} = context.api
const close = (actual, expected) =>
  assert(Math.abs(actual - expected) < 1e-8, 'expected '+expected+', got '+actual)

const initial = Growth.fresh()
assert.deepEqual({...initial,levels:[...initial.levels]}, {
  rod:1, levels:[1,1,1], cap:false, bag:false, trial:false
})
const edited = Growth.copy(initial)
edited.levels[1] = 5
assert.equal(initial.levels[1],1)
assert.equal(Growth.fresh().levels[1],1)

// Use percentage points here to check the full progression independently of the game.
let builds = 0, casts = 0
for (let score=0; score<=27; score++) for (const trial of [false,true])
for (let rod=0; rod<3; rod++) for (let tier=1; tier<=5; tier++)
for (const cap of [false,true]) for (const bag of [false,true]) {
  const levels = [5,2,4] // Upgrades on inactive rods must not affect this cast.
  levels[rod] = tier
  const kit = {rod,levels,cap,bag,trial}
  const earned = 1 + Math.floor(score/3)
  const level = trial ? Math.max(8,earned) : earned
  const rank = level<3 ? '港の釣り人' : level<5 ? '一人前の釣り師' : level<8 ? '人気の釣り師' : '港の名人'
  const skill = level>=8 ? 6 : (level-1)*6/7
  const gear = [0,2,3][rod] + (tier-1)/2
  const items = Number(cap)+Number(bag)
  const rate = Math.max(4,17-skill-gear-items)/100
  builds++
  for (const d of [8,60,72]) {
    const s = Growth.stats(score,kit,d)
    assert.equal(s.earned,earned)
    assert.equal(s.level,level)
    assert.equal(s.rank,rank)
    assert.equal(s.trial,trial && score<21)
    assert.equal(s.next,score>=21 ? 0 : 3*earned-score)
    close(s.skillCut,skill/100)
    close(s.gearCut,gear/100)
    close(s.itemCut,items/100)
    close(s.rate,rate)
    close(s.width,d*rate)
    close(s.radius,d*rate/2)
    close(s.perfect,.18*d*rate)

    // Identical release and random draws for each kit. Check both axes, including
    // the 8/72 m radial limits, in the same local coordinates as the cast envelope.
    const theta = -.11
    g.kit = Growth.copy(kit)
    g.score = score
    g.plan = Aim6.select(d,theta,s.rate)
    g.reset()
    close(g.plan.rate,rate)
    const preview = Aim6.preview(g.plan,500,18)
    close(preview.d,d)
    close(preview.theta,theta+.32*rate)
    g.charge()
    g.step(500)
    g.aim = 0
    const sign = d===8 ? -1 : 1
    const draws = [.25,sign===1 ? .125 : .625]
    seed(()=>draws.shift())
    g.launch()
    assert.equal(g.phase,'flight')
    const delta = sign*.09*d*rate*Math.SQRT1_2
    close(g.castDist,Math.min(72,Math.max(8,d+delta)))
    close(g.angle,theta+delta/d)
    assert.equal(g.score,score)
    casts++
  }
}
console.log('Growth configurations',builds,'seeded launches',casts)

// A single result increments the real catch counter only once. The saved aim
// keeps its position but refreshes its spread for the next cast.
g.kit = Growth.fresh()
g.score = 2
g.plan = Aim6.select(57.5,.143,.15)
function resetAndCheck(rate,score) {
  g.reset()
  close(g.plan.d,57.5)
  close(g.plan.theta,.143)
  close(g.plan.rate,rate)
  assert.equal(g.score,score)
}
resetAndCheck(.15,2)
g.finish(false,'')
resetAndCheck(.15,2)
g.finish(true,'')
g.finish(true,'')
assert.equal(g.score,3)
const learned = .15-.06/7
resetAndCheck(learned,3)
g.kit.trial = true
resetAndCheck(.09,3)
g.kit.trial = false
resetAndCheck(learned,3)
g.kit.cap = true
g.kit.levels[1] = 3
resetAndCheck(learned-.02,3)
console.log('Reward, retained target, trial rollback and re-equipping OK')

// Matched pairs at the farthest actual ripple. Count distance from the selected
// ripple, not total catch rate. These analytical inputs are not a player model.
const goal = {d:Math.hypot(69,2),theta:Math.atan2(2,69)}
const best = {...Growth.fresh(),rod:2,levels:[1,1,5],cap:true,bag:true}
const rows = [
  ['start',0,Growth.fresh()],
  ['3 fish',3,Growth.fresh()],
  ['21 fish',21,Growth.fresh()],
  ['max gear only',0,best],
  ['21 fish + max gear',21,best]
]
for(const age of [500,250]) {
  console.log('69 m ripple, straight release at',age,'ms (synthetic, 1000 trials per kit)')
  let prior=Infinity
  for(const [label,score,k] of rows) {
    g.kit=Growth.copy(k)
    g.score=score
    g.plan={...goal}
    let state=1261800,total=0,near=0,veryNear=0
    seed(()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296))
    for(let i=0;i<1000;i++) {
      g.reset();g.charge();g.step(age);g.launch()
      total+=g.deviation
      if(g.landedClose)near++
      if(g.deviation<=1)veryNear++
    }
    if(label!=='max gear only')assert(total<prior)
    prior=total
    if(age===500)assert.equal(near,1000)
    console.log(label,'mean distance m', (total/1000).toFixed(3),'within 1 m',veryNear,'within 3.8 m',near)
  }
}
