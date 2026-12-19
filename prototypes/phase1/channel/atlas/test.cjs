const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const file=p=>path.join(__dirname,p)
async function test(){
 const main=await import(pathToFileURL(file('../../../../fishing-game/js/game/fish.js')).href)
 const source=fs.readFileSync(file('index.html'),'utf8').split('<script>')[1].split('const el=id=>')[0]
 const {fish,chart,places,labels,pad,zone,candidates,target,notes,methods}=vm.runInNewContext(source+
  '\n;({fish,chart,places,labels,pad,zone,candidates,target,notes,methods})')
 assert.deepEqual([0,22.99,23,34.99,35,72].map(zone),['near','near','mid','mid','far','far'])
 assert.equal(fish.length,9)
 assert.equal(Object.keys(places).length,3)
 for(const f of fish){
  const s=target(f.id)
  assert.ok(candidates(s).some(a=>a.f===f))
  assert.ok(methods[f.method]&&notes[f.id][1])
 }
 let n=0,count=0,maps=0
 const zones=['near','mid','far']
 for(const site in places)for(const season in labels.season)for(const time in labels.time)for(const weather in labels.weather){
  const svg=chart(site,time,weather,season)
  assert.equal(svg,chart(site,time,weather,season))
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|https?:/i)
  maps++
  for(let pos=0;pos<3;pos++)for(const bait in labels.bait){
   const s={site,pos,season,time,weather,bait}
   const list=candidates(s)
   const expected=main.FISH_LIST.filter(f=>f.habitat.includes('point'+site)&&f.castZones.includes(zones[pos])&&(f.id!=='kue'||bait==='special'))
   assert.ok(list.length>0)
   assert.equal(zone(pad(s)[1]),zones[pos])
   assert.deepEqual(Array.from(list,a=>a.f.id).sort(),expected.map(f=>f.id).sort())
   let limit=Infinity
   for(const {f,w} of list){
    const e=expected.find(o=>o.id===f.id)
    const original=main.calcFishWeight(e,{season,timeOfDay:time,weather,player:{baitType:bait}})
    assert.ok(w>0&&w<=limit&&Math.abs(w-original)<1e-8)
    limit=w
    count++
   }
   n++
  }
 }
 assert.equal(n,1296)
 console.log('Atlas OK | '+n+' conditions, '+count+' weights match core, '+maps+' maps, 9 reverse lookups')
}
test().catch(e=>{console.error(e);process.exitCode=1})
