// Cosmetic stages are independent of the fishing rules and local save schema.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const {Growth,Harbor}=vm.runInNewContext(['growth.js','harbor.js'].map(file=>
 fs.readFileSync(path.join(__dirname,file),'utf8')).join('\n')+'\n;({Growth,Harbor})')
const kit=Growth.fresh()
for(let score=0;score<=30;score++){
 const scene={score,kit,phase:'cast'}
 const wanted=score>=21?3:score>=12?2:score>=6?1:0
 assert.equal(Harbor.stage(score,kit),wanted)
 for(const id of [-1,0,1,2,3,4,0.5]){
  Harbor.select(scene,id)
  assert.equal(Harbor.view(scene),Number.isInteger(id)&&id>=0&&id<=wanted?id:wanted)
 }
}
for(const [n,top] of [[6,1],[12,2],[21,3]]){
 const s={score:n-1,phase:'cast',kit}
 Harbor.select(s,0)
 s.phase='result';s.win=true;s.score++
 assert.equal(Harbor.view(s),0)
 s.phase='cast'
 assert.equal(Harbor.view(s),top)
}
const s={score:20,kit:{...kit,trial:true},phase:'cast'}
Harbor.select(s,0)
s.phase='result';s.win=true;s.score++
assert.equal(Harbor.view(s),0)
s.phase='cast'
assert.equal(Harbor.view(s),3)
assert.equal(Growth.stats(s.score,s.kit,60).trial,false)
assert.deepEqual(kit,Growth.fresh())
console.log('Harbor OK | 0-30 catches, 4 views, result boundary, master trial to earned level')
