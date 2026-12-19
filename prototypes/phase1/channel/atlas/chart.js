// Oblique chart in a 360 × 204 viewBox. All geometry is decorative.
// The interactive layer owns the three pegs at (67,160), (180,160), (293,160).
function chart(place,tod,weather,season){
 const port=place==='A',bay=place==='B',cape=!port&&!bay
 const night=tod==='night',dusk=tod==='evening',dawn=tod==='morning',lit=night||dusk
 const rain=weather==='rainy',grey=weather==='cloudy',sun=!rain&&!grey
 const [deep,blue,shoal]=night?['#0b2347','#094c70','#158686']:dusk?['#274777','#2b8098','#57c3b7']:
  dawn?['#276697','#289fb2','#64dacc']:cape?['#09456f','#007499','#22b4b5']:
  bay?['#0c678b','#119eb3','#48dcc6']:['#10517f','#0789aa','#33c7c3']
 const [tree,leaf,tip]=({spring:['#186b59','#83bc54','#ffe4e8'],autumn:['#795033','#ce6232','#ffbc46'],
  winter:['#224c53','#508279','#d1e6d2']})[season]||['#106150','#48a44e','#a4d952']
 const id='ac'+[place,tod,weather,season].map(s=>String(s).replace(/[^a-z]/gi,'')).join('-')
 const ice='#e5ffef',ink='#12344b',sand='#ffdc93',sunlit=night?'#ffe18b':dusk?'#ffce88':'#fff9cd'
 const n=(i,a,b)=>Math.floor((i*37+i*i*13+a*73+i*a*31)%b)
 const path=(d,f='none',s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
 const line=(d,s,w=1)=>path(d,'none',s,w)
 const at=(x,y,svg,k=1,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')">'+svg+'</g>'
 const ell=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>'
 const fade=(o,s)=>'<g opacity="'+o+'">'+s+'</g>'
 const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('')
 const rect=f=>path('M0 0H360V204H0Z',f)
 const reef=(x,y,k=1)=>at(x,y,ell(2,2,17,7,'#087689')+
  line('M-17 1q-1 6 12 7m6 0q12 0 16-6M-12-6q7-5 19-2',ice,1.6)+
  path('M-12 2l3-8 5-5 10 1 5 5 2 7-8 3h-10Z','#344c5a')+
  path('M-12 2l3-8 5-5 10 1-2 4-9 1-2 7Z','#7c928a')+
  path('M-9-6l5-5 10 1-5 3-6-1-3 4Z','#ced2a3')+
  path('M-4 0l4-6 3 1 1 7-8 2Zm11-3 4-2 2 6-6 2Z','#59727a')+
  path('M8 5l5-6 3 5-4 2Z','#8b9987')+line('M-19 7l5 2m5 2h6m12-1 5-1',ice,.85),k)
 const grove=(x,y,k=1)=>at(x,y,
  path('M-15 3Q-19-5-9-7Q-6-18 4-11Q14-14 13-4Q20 0 12 5Q6 9 0 7Q-10 10-15 3Z',tree)+
  path('M-15 0Q-16-6-9-7Q-5-17 3-11L8-10Q5-8 7-5Q-1-6-2 0L-6-3L-9 1Z',leaf)+
  path('M-10-5q2-5 7-6l4 1-6 2-1 3Zm13 7q2-6 7-5L8 1Z',tip)+
  line('M-12 3l4-1m6 3 6-2m4 2 4-2',leaf,1.6),k)
 const trees=arr=>arr.map(a=>grove(...a)).join('')
 const rocks=arr=>arr.map(a=>reef(...a)).join('')
 const boat=(x,y,k,a,roof)=>at(x,y,
  fade(.65,line('M-6-6Q-15-12-22-11M-9 5Q-16 10-24 10M-16-1H-27m9 4h-5',ice,1.4))+
  path('M-13-6L2-7Q12-6 18 1Q11 10-11 9Z','#085d76')+
  path('M-13-6L1-7Q10-7 17 0Q10 7-12 6Z','#fdf6d7',ink,.65)+
  path('M-11-4L3-5L12 0L3 4H-11Z','#88b4b3')+
  path('M-3 0H6V4H-3Z',ink)+path('M-5-6H6L5 1H-5Z',roof,'#fff3c5',1)+
  line('M0-5V-13M-4-9H3',ink,.85)+path('M1-13l6 1-6 2Z','#fa6d46')+
  line('M-9 6H2L10 4','#e24f34',1.6),k,a)
 const beacon=(x,y,k)=>at(x,y,ell(1,0,9,3,'#38505a')+
  path('M-6 0L-4-21H4L6 0Q1 3-6 0Z','#fff6ce',ink,.7)+
  path('M-5-8V-14H5V-8ZM-6-19V-22H6V-19Z','#ec5236')+
  path('M1 1L2-20H4L6 0Z','#14334d55')+
  path('M-4-22V-28H4V-22Z',lit?'#ffe988':'#a4eded',ink,1)+
  path('M-6-28L0-33L6-28Z','#ec5236',ink,.8)+line('M0-33V-35M-2-4V-1',ink,1)+
  (lit?ell(0,-25,9,8,'#ffe37555')+ell(0,-25,2,2,'#fffcd2'):''),k)
 const house=(x,y,k,r)=>at(x,y,
  path('M-14 0H14L20 4H-9Z','#594f4366')+
  path('M-13 0V-12H12V0Z','#fff0c1',ink,.6)+
  path('M-11-8H-3V-3H-11ZM0-8H6V0H0ZM8-8H11V-3H8Z',lit?'#ffb93e':'#305765')+
  path('M-16-10L-10-18H9L16-10Z',r,ink,.6)+
  line('M-11-18H10M-14-12H13','#ffecb5',1)+
  line('M-6-17L-8-13M2-17V-13M7-17L9-13','#18384788',1.4),k)
 // Three continuous coastal profiles. The contour bands follow the same datum.
 const shore=port?'M-40 28L15 51L31 94L30 130L52 164L318 164L347 143L361 122H405':
  bay?'M-40 51Q10 73 23 128T82 169Q120 163 152 169T231 168T290 167Q334 163 337 109T406 21':
  'M-40 102L12 117L24 135L56 146L62 165L86 165L118 181L139 171L171 165L185 165L202 156L216 157L223 169L249 181L264 182L288 166L301 165L321 140L334 106L362 78H412'
 const coast=shore+'V245H-40Z'
 let out='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2=".16" y2="1"><stop stop-color="'+deep+'"/><stop offset=".57" stop-color="'+blue+'"/><stop offset="1" stop-color="'+shoal+'"/></linearGradient></defs><g stroke-linecap="round" stroke-linejoin="round">'+rect('url(#'+id+')')
 const band=(w,color,alpha)=>fade(alpha,line(shore,color,w))
 out+=band(144,'#57ebde',.12)+band(98,'#38d5cf',.19)+band(60,'#51ffde',.25)+band(31,'#bcffce',.28)
 out+=fade(.28,line('M-8 0Q43 25 94 22T208 12T369 60M-8 4Q37 31 90 28T212 18T372 72M0 42Q46 98 130 103T260 79T365 64',ice,.65))
 let surf='',glow=''
 for(let i=1;i<=86;i++){
  const x=n(i,26,359),y=n(i,17,153),w=3+n(i,5,12)
  surf+='M'+x+' '+y+'q'+w+' 2 '+(w+3)+' -1'
  if(i<26&&sun)glow+='M'+((dawn?60:dusk?287:98)+n(i,3,85))+' '+n(i,6,118)+'h'+(1+n(i,2,11))
 }
 out+=fade(.27,line(surf,ice,.9))+fade(lit?.7:.55,line(glow,sunlit,1.3))
 if(port){
  out+=band(13,ice,.46)+path(coast,'#6a807d',ink,1)+line(shore,'#c7ceae',3.5)
  out+=path('M-8 39L12 58L22 123L47 168H326L374 132V221H-8Z','#c8ba83')
  out+=trees([[0,51,1.2],[9,70],[3,97,1.4],[8,115],[18,134],[14,151,1.4],[353,152,1.3],[355,124]])
  out+=rocks([[18,49,.75],[1,31,1.1],[349,114,.67],[354,98,.4]])
  out+=beacon(22,97,1)+boat(222,89,.76,-19,'#ec6440')+boat(106,149,.87,-90,'#2677b3')+boat(323,133,.75,-69,'#e46e38')
  out+=path('M0 176H360V184H0Z','#907766')+line('M0 176H360M0 184H360','#ffeaac',1.2)
  out+=repeat(3,i=>at(67+113*i,161,
   path('M-10-10H11V14H-10Z','#25485a')+path('M-11-13H10V11H-11Z','#ca8748',ink,.8)+
   line('M-10-11H9M-10-6H9M-10-1H9M-10 4H9M-10 9H9','#ffe1a0',1.65)+
   line('M-10-13V-7M9-13V-7M-10 4V11M9 4V11','#6b4835',2.5)))
  out+=repeat(13,i=>house(9+i*29,198+i%2*3,.92+i%3*.07,['#25576a','#b34e36','#3e6f7f'][i%3]))
  out+=trees([[1,185,.65],[48,205,.76],[91,194,.7],[154,202,.8],[230,200,.75],[299,205],[356,188,.84]])
  out+=boat(309,34,.56,14,'#137495')
 }else if(bay){
  out+=band(20,ice,.32)+band(7,ice,.81)+path(coast,sand)+line(shore,'#ffedb1',3)
  out+=path('M-5 130Q15 174 74 187T212 186Q288 182 327 164L376 107V222H-5Z','#dcc272')
  out+=path('M103 167Q150 171 134 184T156 207H138Q109 193 122 183T103 167','#49c6b5')
  out+=line('M102 168Q145 175 129 183T141 201',ice,.9)
  out+=rocks([[26,125,.91],[45,149,.44],[11,104,.52],[330,124,.7],[351,104,1.2],[235,164,.45],[247,158,.23]])
  out+=trees([[5,103,1.5],[0,126,1.6],[15,148],[352,116,1.36],[355,136],[339,151,.8],[10,180,1.5],[50,197,1.2],[11,202,1.55],[79,202],[106,203],[160,204],[296,211,1.5],[343,197,1.64],[364,174,1.55]])
  out+=ell(36,33,26,13,'#37c4b9')+ell(36,31,20,10,sand)+reef(48,33,.81)+grove(29,28,.77)+grove(39,23,.64)
  out+=boat(280,62,.67,-27,'#f28435')+boat(208,166,.68,6,'#e66b38')
  out+=repeat(16,i=>at(i<7?66+i*8:209+(i-7)*12,186+n(i,14,15),
   path('M-4-6L0 0L-1-11L2-4L6-9L2 1H-1Z',leaf)+line('M-1 0l-5-5M2 0l1-5',tree,1.2)))
  out+=repeat(21,i=>ell(30+n(i,15,306),175+n(i,23,16),1.7,.85,'#b3804c'))
 }else{
  out+=band(26,ice,.36)+band(7,ice,.83)+path(coast,'#28465e')
  out+=path('M-6 119L13 127L20 139L43 147L51 155L37 181L26 170L17 149L1 157ZM58 166H84L111 182L97 194L72 178L59 181ZM143 172L173 167L181 180L172 191L157 180L130 195ZM190 165L208 157L218 164L221 173L205 190ZM278 175L312 161L305 182L288 184ZM320 145L337 110L368 82V170L343 159L333 179Z','#617e84')
  out+=path('M-8 154L24 161L56 179L86 181L112 196L149 183L177 175L213 173L246 202L264 201L293 184L340 139L368 128V210H-8Z','#809276')
  out+=rocks([[13,109,.88],[35,137,.6],[88,158,.6],[107,173,.55],[197,158,.44],[218,152,.73],[253,173,.57],[309,151,.74],[330,121,.85],[348,91,1.05],[332,78,.45],[64,55,1.03],[50,46,.53],[82,65,.42],[293,104,.77],[308,90,.42],[304,115,.34],[147,18,.49]])
  out+=trees([[5,163,1.4],[22,183,1.5],[45,197],[98,208],[142,203,1.2],[178,191,.82],[192,196,1.2],[306,203,1.7],[330,175,1.57],[354,153],[356,188,1.6]])
  out+=beacon(343,132,1.16)+boat(211,96,.61,-24,'#de472f')
  out+=fade(.76,line('M-4 75Q8 104 36 110M4 77Q12 99 34 104M278 108Q285 123 309 123M51 72Q63 81 78 79M276 143Q297 133 318 113M281 150Q307 141 317 125M97 148Q134 172 165 145',ice,1.4))
 }
 if(sun)out+=fade(.82,repeat(7,i=>at((dawn?72:dusk?301:91)+n(i,7,43),5+n(i,11,73),path('M0-4L1-1L4 0L1 1L0 4L-1 1L-4 0L-1-1Z',sunlit),.54+.2*(i%3))))
 out+=repeat(3,i=>at((bay?192:cape?18:121)+14*i,34+(i%2)*9,line('M-5-2Q-1-3 0 1Q1-2 5-3',ice,1.65),1-i*.15))
 if(lit)out+=fade(night?.28:.12,rect(night?'#020e42':'#f45516'))
 if(dawn)out+=fade(.1,rect('#ffffa6'))
 if(grey||rain)out+=fade(rain?.32:.2,rect('#35485c'))
 if(lit&& !bay){
  const x=port?22:343,y=port?72:103
  out+=at(x,y,fade(night?.21:.14,path(cape?'M0 0L-64-41L-74-18Z':'M0 0L57-42L67-18Z','#fff8b9'))+
   ell(0,0,3,2,'#fff5a7')+line('M-8 0H8','#ffdf71',.8))
 }
 if(rain)out+=fade(.53,line(repeat(69,i=>'M'+n(i,5,368)+' '+n(i,8,204)+'l-3 6'),ice,.9))
 return out+'</g>'
}
