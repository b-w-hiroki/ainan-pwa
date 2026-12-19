// Build the local chart and a portable copy. The game does not import the atlas.
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const base=p=>path.resolve(__dirname,p)
const read=p=>fs.readFileSync(base(p),'utf8')
async function assemble(){
 const {FISH_LIST,calcFishWeight}=await import(pathToFileURL(base('../../../../fishing-game/js/game/fish.js')).href)
 // Derive base weights from the main game. Leave rarity and bait modifiers in one place.
 const fish=FISH_LIST.map(f=>({
   id:f.id,name:f.name,sites:f.habitat.map(p=>p.slice(-1)),zones:f.castZones,
   method:f.retrieve.prefer,season:f.seasonBonus,time:f.timeBonus,weather:f.weatherBonus,
   bait:Object.fromEntries(['worm','shrimp','special'].map(baitType=>[baitType,calcFishWeight(f,{player:{baitType}})]))
 }))
 const plates=fs.readFileSync(base('plates.webp')).toString('base64')
 const html=read('page.html').replace('@css@',()=>read('atlas.css')).replace('@script@',()=>
  'const fish='+JSON.stringify(fish).replaceAll('<','\\u003c')+'\n'+
  ['chart.js','rules.js','ui.js'].map(read).join('\n'))
 const folder=html.replace('@plates@','plates.webp')
 if(process.argv.includes('--check')){
  if(read('index.html')!==folder)throw Error('Rebuild the field atlas with node atlas/build.cjs')
 }else{
  fs.writeFileSync(base('index.html'),folder)
  fs.writeFileSync(base('../AINAN-Field-Atlas.html'),html.replace('@plates@','data:image/webp;base64,'+plates))
 }
 console.log(fish.length+' species | atlas '+(process.argv.includes('--check')?'current':'built'))
}
assemble().catch(e=>{console.error(e);process.exitCode=1})
