// Run against the fishing sources without a browser or access to real saves.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const src=['rules/fish.js','rules/cast.js','rules/fishInterest.js','rules/battle.js',
 'rules/installVerticalSliceAgency.js','rules/variant.mjs','play.js','environment19.js','camera.js','growth.js',
 'journal-data.js','aim.js','bites.js','sound5.js','spots.js','lure13.js','fight13.js','channel.js','practice.js']
 .map(read).join('\n').replace('///METHODS',read('rules/methods.js')).replace(/^import .*/gm,'').replaceAll('export ','')
const {GameScene,PracticeRound,Spots,Lure13,Bites,sounds,UNIT,seed}=vm.runInNewContext(src+
 '\n;({GameScene,PracticeRound,Spots,Lure13,Bites,sounds,UNIT,seed:v=>Math.random=()=>v})')
function step(g,ms,frame=10){
 while(ms>0){const dt=Math.min(frame,ms);g.step(dt);ms-=dt}
}
function cast(index,spot=0,frame=10){
 const g=new GameScene()
 g.spot=spot;g.reset()
 const f=g.fishies[index]
 g.plan={d:Math.hypot(f.x,f.y)/UNIT,theta:Math.atan2(f.x,-f.y),rate:.15}
 g.charge();step(g,500,frame);g.launch()
 assert(g.landedClose,'the silver target is the lane centre, not its moving end')
 const {x,y}=g.fishies[5]
 step(g,g.duration,frame)
 assert.equal(g.phase,'retrieve')
 assert.equal(g.fishies[5].x,x,'school jumped on touchdown')
 assert.equal(g.fishies[5].y,y)
 return g
}
function bite(g,frame=10){
 for(let i=0;i<800&&g.phase==='retrieve';i++)g.step(frame)
 assert.equal(g.phase,'bite')
 assert.equal(g.target.fishDef.id,g.retrieveState.lured)
 return g.target.fishDef.id
}
seed(.34)
for(const index of [0,4,5]){
 const g=cast(index)
 step(g,6000)
 assert.equal(g.phase,'retrieve','passive fishing')
 g.slow();step(g,450);g.stop('cancel');step(g,3000)
 assert.equal(g.phase,'retrieve','cancel counted for a stop')
}
let g=cast(1)
step(g,300);g._twitchRetrieve();step(g,150)
const aji=g.fishies[1]
assert(aji.interest>=17&&aji.dashUntil>g.time.now)
const dash=aji.dashUntil
g._setRetrieveIdle();step(g,150)
assert.equal(aji.dashUntil,dash,'one flick should create one chase')
assert.equal(bite(g),'aji')
g=cast(4)
step(g,2200);g.slow();step(g,470);g.stop('up');step(g,599)
assert.equal(g.phase,'retrieve')
assert(!g.fishies[4].turnAt)
assert.equal(bite(g),'tai')
assert(g.target.turnAt)
console.log('No passive or cancelled hook, single aji burst, tai waits for 600 ms of stillness')
const tracks=[]
for(const spot of [0,1]){
 g=cast(5,spot)
 const f=g.fishies[5],samples=[]
 for(const dt of [0,750,850,1600,700,900]){
  step(g,dt)
  samples.push(Spots.world({d:Math.hypot(f.x,f.y)/UNIT,theta:Math.atan2(f.x,-f.y)},spot))
 }
 tracks.push(samples)
 for(const frame of [8,10,16]){
  g=cast(5,spot,frame)
  step(g,300,frame);g.slow();step(g,500,frame);g.stop('up')
  assert.equal(bite(g,frame),'saba')
  assert.equal(g.target.crossDir,1)
  step(g,1250);assert.equal(g.phase,'hit')
  step(g,1199);assert.equal(g.phase,'hit')
  step(g,1);assert.equal(g.phase,'result')
 }
 g=cast(5,spot)
 step(g,1750);g.slow();step(g,500);g.stop('up');step(g,220)
 assert(g.retrieveState.crossed&&!g.fishies[5].intercept)
 assert(Lure13.hint(g).title.includes('折り返し'))
 assert.equal(bite(g),'saba')
 assert.equal(g.target.crossDir,-1)
}
for(let i=0;i<tracks[0].length;i++){
 const [x,y]=tracks[0][i],[u,v]=tracks[1][i]
 assert(Math.abs(x-u)<1e-7&&Math.abs(y-v)<1e-7&&Math.abs(y-33)<1e-7)
}
console.log('Same world path at both stances, lead and return, 8/10/16 ms frames, 1199/1200 ms deadline')
for(const spot of [0,1])for(const [roll,id] of [[0,'aji'],[.5,'saba'],[.999,'tai']]){
 const port=new GameScene()
 port.spot=spot;port.reset()
 seed(roll)
 const practice=new PracticeRound(port,'mix')
 assert.equal(practice.spot,spot)
 assert.equal(practice.target.fishDef.id,id)
 assert.equal(practice.target.x,-1.4*UNIT)
 assert.equal(practice.target.y,-(38-.32)*UNIT)
}
assert.equal(Bites.saba.hitSlot,2)
assert.equal(Bites.saba.taps.map(t=>[t.slot,t.ms,t.peak,t.depth].join('/')).join(','),'4/218/267/12,5/499/555/20')
const group=[...Bites.saba.taps.map(t=>sounds.render('nibble',t.slot)),sounds.render('hit',2),sounds.render('strain')]
for(const a of group)assert(a.length>0&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<.5))
const rms=a=>Math.sqrt(a.slice(0,1200).reduce((sum,v)=>sum+v*v,0)/1200)
assert(rms(group[2])>Math.max(rms(group[0]),rms(group[1]))*2)
assert(rms(group[3])>.01)
const buffers=new Set()
const ctx={
 createBuffer:(_,n)=>{const a=new Float32Array(n);return {getChannelData:()=>a}},
 createBufferSource:()=>({connect(){},start(){buffers.add(this.buffer)}})
}
for(let i=0;i<2;i++)for(const [name,count] of [['nibble',6],['hit',3],['strain',1]]){
 for(let j=0;j<count;j++)sounds.play(ctx,name,j)
}
assert.equal(buffers.size,10)
console.log('Blind practice preserves position, three fish, ten distinct cached sounds including drag slip')
