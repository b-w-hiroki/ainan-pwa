// Run directly with node test-journal.cjs. No browser, real storage or build required.
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const source=['growth.js','journal-data.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n')
const boot=storage=>vm.runInNewContext(source+'\n;({Journal,Growth})',{localStorage:storage})
const plain=x=>JSON.parse(JSON.stringify(x))
const key='ainan.v8.journal',old='ainan.v7'
const data=new Map([[old,'unrelated']])
let writes=0
const store={
 getItem:k=>data.get(k)??null,
 setItem(k,v){assert.equal(k,key);data.set(k,v);writes++}
}
const {Journal:J,Growth}=boot(store)
const blank={aji:0,tai:0,saba:0,throws:0,guided:0,good:0,best:null,recent:[]}
const {book,kit,status}=J.load()
const early=boot(store).Journal,earlyState=early.load()
assert.equal(status,'new')
assert.deepEqual(plain(book),blank)
assert.equal(writes,0)
Object.assign(kit,{rod:2,levels:[3,2,5],cap:true,bag:false,trial:true})
assert.equal(J.save(book,kit),'saved')
assert.equal(early.save(earlyState.book,earlyState.kit),'session')
assert(!('trial' in JSON.parse(data.get(key)).kit))
assert.equal(kit.trial,true)
const free=(n,fish=null,dist=8)=>({n,spot:0,fish,goal:null,heading:null,dist,miss:null,dx:null,dy:null,trial:false})
const guided=(n,fish,goal,dy,heading=0)=>({n,spot:0,fish,goal,heading,dist:goal+dy,miss:Math.abs(dy),dx:0,dy,trial:true})
const casts=[free(1,'aji'),guided(2,null,72,-1),guided(3,'tai',8,1.01,-.205),
 guided(4,'aji',60,0),free(5,null,72),guided(6,'tai',30,.37,.205),free(7)]
for(const e of casts)J.add(book,e)
assert.deepEqual(plain(book),{aji:2,tai:2,saba:0,throws:7,guided:4,good:3,best:0,recent:casts.slice(-5).reverse()})
J.add(book,casts.at(-1))
assert.equal(book.throws,7)
assert.deepEqual(plain(J.fresh()),blank)
assert.equal(J.save(book,kit),'saved')
const stored=data.get(key)
const secondTab=boot(store).Journal,resumed=secondTab.load()
assert.deepEqual(plain(resumed),{book:plain(book),kit:{...plain(kit),trial:false},status:'saved'})
assert.deepEqual(plain(resumed.book.recent.map(e=>e.heading)),[null,.205,null,0,-.205])
for(const heading of [NaN,Infinity,null,'0',-.20501,.20501])J.add(book,guided(8,null,40,0,heading))
J.add(book,{...free(8),heading:0})
assert.equal(book.throws,7)
assert.equal(Growth.stats(J.total(resumed.book),resumed.kit,60).level,2)
assert.equal(data.get(old),'unrelated')
assert.equal(writes,2)

// Once the record-setting cast drops out of the list the lifetime best remains.
for(let n=8;n<=30;n++){
 J.add(book,n%2?free(n,'aji'):guided(n,'tai',40,-2))
 assert.equal(J.save(book,kit),'saved')
 assert.deepEqual(plain(J.load().book),plain(book))
}
assert.equal(book.best,0)
assert.equal(J.total(book),27)
assert.equal(Growth.stats(J.total(book),J.load().kit,60).level,10)

// The second tab still has seven casts. Its progress must stay local.
const latest=data.get(key)
secondTab.add(resumed.book,free(8,'aji'))
assert.equal(secondTab.save(resumed.book,resumed.kit),'session')
assert.equal(resumed.book.throws,8)
assert.equal(data.get(key),latest)
data.set(key,stored)
assert.equal(secondTab.save(resumed.book,resumed.kit),'session')
assert.equal(data.get(key),stored)
// A deletion in another tab also counts as a change, even after our own successful save.
const reloaded=secondTab.load()
assert.equal(secondTab.save(reloaded.book,reloaded.kit),'saved')
data.delete(key)
assert.equal(secondTab.save(reloaded.book,reloaded.kit),'session')
assert(!data.has(key))

// v8–12 records have neither saba nor spot. Loading upgrades memory only.
// A user's concurrent change must prevent the first upgraded write as well.
const legacy=JSON.parse(stored)
delete legacy.book.saba
for(const e of legacy.book.recent)delete e.spot
const prior=JSON.stringify(legacy)
data.set(key,prior)
const priorWrites=writes,migrated=J.load()
assert.equal(migrated.status,'saved')
assert.deepEqual(plain(migrated.book),JSON.parse(stored).book)
assert.deepEqual(plain(migrated.kit),{...legacy.kit,trial:false})
assert.equal(data.get(key),prior)
assert.equal(writes,priorWrites)
data.set(key,latest)
assert.equal(J.save(migrated.book,migrated.kit),'session')
assert.equal(data.get(key),latest)
data.set(key,prior)
const converted=J.load()
const saba={...guided(8,'saba',33,.2,-.09),spot:1}
const miss={...free(9),spot:1,missed:'fight'}
J.add(converted.book,saba)
J.add(converted.book,miss)
assert.equal(J.total(converted.book),5)
assert.deepEqual(plain(converted.book.recent),[miss,saba,...JSON.parse(stored).book.recent.slice(0,3)])
assert.equal(J.save(converted.book,converted.kit),'saved')
assert.deepEqual(plain(J.load()),plain(converted))
for(let n=10;n<=14;n++)J.add(converted.book,free(n))
assert.equal(J.save(converted.book,converted.kit),'saved')
assert.equal(J.load().book.saba,1)
assert.equal(J.load().book.recent.some(e=>e.fish==='saba'),false)

const malformed=['{','null','{}','[]']
for(const damage of [
 b=>b.saba=-1,b=>b.saba=null,b=>b.saba='1',b=>b.saba=2,b=>delete b.saba,
 b=>delete b.recent[0].spot,b=>b.recent[0].spot=null,b=>b.recent[0].spot='0',
 b=>b.recent[0].spot=-1,b=>b.recent[0].spot=2,b=>b.recent[0].fish='saba',
 b=>b.recent[0].missed='invalid',b=>b.recent[1].missed='fight',
 b=>b.throws=-1,b=>b.aji=20,b=>b.good=10,b=>b.best=null,b=>b.recent.pop(),
 b=>b.recent[0].n=2,b=>b.recent[0].fish='shark',b=>b.recent[0].miss=0,
 b=>b.recent[1].dist=72.1,b=>b.recent[1].goal=7.9,b=>b.recent[1].dy='1',
 b=>delete b.recent[0].heading,b=>b.recent[0].heading=0,b=>delete b.recent[1].heading,
 b=>b.recent[1].heading=null,b=>b.recent[1].heading='0',
 b=>b.recent[1].heading=-.20501,b=>b.recent[1].heading=.20501,
 (b,k)=>k.rod=3,(b,k)=>k.levels[0]=0,(b,k)=>k.levels[1]=6,(b,k)=>k.cap=1
]){
 const save=JSON.parse(stored)
 damage(save.book,save.kit)
 malformed.push(JSON.stringify(save))
}
const before=writes
for(const raw of malformed){
 data.set(key,raw)
 const state=J.load()
 assert.deepEqual(plain(state),{book:blank,kit:plain(Growth.fresh()),status:'invalid'})
 J.add(state.book,free(1,'aji'))
 assert.equal(J.save(state.book,state.kit),'session')
 assert.equal(data.get(key),raw)
}
assert.equal(writes,before)
data.set(key,stored)
const denied=()=>{throw Error('access denied')}
for(const storage of [undefined,{getItem:denied,setItem:denied},{...store,setItem:denied}]){
 const api=boot(storage).Journal
 const state=api.load()
 assert.equal(state.status,storage?.getItem===store.getItem?'saved':'session')
 const n=state.book.throws+1
 api.add(state.book,free(n,'tai'))
 assert.equal(api.save(state.book,state.kit),'session')
 assert.equal(state.book.throws,n)
 assert.equal(state.book.recent[0].fish,'tai')
 assert.equal(data.get(key),stored)
}
// The storage can be writable even when a read fails. Never replace an unseen record.
for(const failureAt of [1,2]){
 let reads=0
 const api=boot({...store,getItem:k=>++reads===failureAt?denied():store.getItem(k)}).Journal
 const state=api.load()
 assert.equal(state.status,failureAt===1?'session':'saved')
 for(let i=0;i<2;i++){
  api.add(state.book,free(state.book.throws+1,'tai'))
  assert.equal(api.save(state.book,state.kit),'session')
 }
 assert.equal(reads,failureAt)
 assert.equal(data.get(key),stored)
}
assert.equal(writes,before)
assert.deepEqual([...data.keys()],[old,key])
console.log('Journal OK: 30 casts, latest 5, old slot migration, saba, 2 spots, equipment, trial separation,',malformed.length,'invalid saves, cross-tab conflicts, 5 storage failures')
