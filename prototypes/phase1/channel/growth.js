// v7: new scatter tuning. The same functions drive the design sheet and the actual cast.
const Growth=(()=>{
 const rods=['初心者竿','カーボン竿','高級竿']
 const rodCut=[0,.02,.03]
 const fresh=()=>({rod:1,levels:[1,1,1],cap:false,bag:false,trial:false})
 const copy=k=>({...k,levels:[...k.levels]})
 function stats(count,k,d){
  const earned=Math.floor(count/3)+1
  const trial=!!k.trial&&earned<8
  const level=trial?8:earned
  const rank=level>=8?'港の名人':level>=5?'人気の釣り師':level>=3?'一人前の釣り師':'港の釣り人'
  const skillCut=.06*Math.min(7,level-1)/7
  const gearCut=rodCut[k.rod]+.005*(k.levels[k.rod]-1)
  const itemCut=.01*((k.cap?1:0)+(k.bag?1:0))
  const rate=Math.max(.04,.17-skillCut-gearCut-itemCut)
  const width=d*rate,radius=width/2,perfect=.36*radius
  return {level,earned,trial,rank,rate,width,radius,perfect,skillCut,gearCut,itemCut,
          next:earned<8?3-count%3:0}
 }
 return {rods,fresh,copy,stats}
})()
