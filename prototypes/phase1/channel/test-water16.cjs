const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {Water16}=vm.runInNewContext(fs.readFileSync(__dirname+'/water16.js','utf8')+'\n;({Water16})')
const dst=[0,0,390,844]
for(const spot of [0,1])for(const scene of [0,1,2,3])for(const src of [[30,0,492,1024],[570,37,780,987],[350,210,1120,820]]){
 const frame=t=>Water16.ribbons(src,dst,t,false,spot,scene,[195,410])
 const rows=frame(2)
 assert(rows.length>0&&rows.length<=210)
 assert(rows.every(r=>Object.values(r).every(Number.isFinite)&&Math.hypot(r.x-195,r.y-410)>=82+r.half))
 assert.notDeepEqual(frame(2),frame(2.5))
 assert.deepEqual(Water16.ribbons(src,dst,2,true,spot,scene,[195,410]),Water16.ribbons(src,dst,70,true,spot,scene,[195,410]))
}
assert(Water16.wind(1,0)>Water16.wind(0,0))
console.log('Water16 OK | 2 spots x 4 scenes x 3 crops, bounded, quiet zone, gentle, wind')
