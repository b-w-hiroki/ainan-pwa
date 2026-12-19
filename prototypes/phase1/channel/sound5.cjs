// Usage: node sound5.cjs output.pcm. Input: qa/events.txt. Raw mono S16LE, 48 kHz.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const target=process.argv[2]
if(process.argv.length!==3||!target||!target.toLowerCase().endsWith('.pcm')){
 console.error('Usage: node sound5.cjs output.pcm')
 process.exit(2)
}
const root=fs.existsSync(path.join(__dirname,'sound5.js'))?__dirname:path.dirname(__dirname)
const src=fs.readFileSync(path.join(root,'sound5.js'),'utf8')
const bank=vm.runInNewContext(src+'\n;sounds')
const rate=bank.rate,mix=new Float32Array(rate*25),pcm=Buffer.alloc(mix.length*2)
const lines=fs.readFileSync(path.join(root,'qa/events.txt'),'utf8').split(/\r?\n/)
const cache=new Map()
let count=0,peak=0
for(const line of lines){
 if(!/\bSFX\b/.test(line))continue
 const match=line.trim().match(/(?:^|\s)SFX\s+(\d+)\s+(\w+)(?:\s+(-?\d+(?:\.\d+)?))?$/)
 if(!match)throw Error('Invalid SFX line: '+line)
 const [,frame,name,d='0']=match,offset=Number(frame)*(rate/24)
 if(offset>=mix.length)throw Error('Frame out of range: '+frame)
 const key=name+':'+d
 if(!cache.has(key))cache.set(key,bank.render(name,Number(d)))
 const samples=cache.get(key)
 for(let i=0;i<samples.length&&offset+i<mix.length;i++)mix[offset+i]+=samples[i]
 count++
}
if(!count)throw Error('No SFX entries in qa/events.txt')
for(let i=0;i<mix.length;i++){
 peak=Math.max(peak,Math.abs(mix[i]))
 pcm.writeInt16LE(Math.round(32767*Math.max(-1,Math.min(1,mix[i]))),i*2)
}
fs.writeFileSync(target,pcm)
console.log('SFX',count,'peak',peak.toFixed(4),'duration',mix.length/rate,'seconds')
