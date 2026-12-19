// Position names, focus distances, visual cues and behaviour are proposals.
const places={
 A:['汐風港','最初から','波紋の間隔を読む','ブリ 55 cm',[
  ['桟橋の内側',12,'杭のそばの小さな輪。短く巻いた後、次の輪が開くまで待つ。'],
  ['灯台前',28,'灯台の反射が切れる所。明るい帯を横切って、影の際で止める。'],
  ['防波堤の先',54,'沖に走る一本の引き波。進む先に投げて、横から通す。']]],
 B:['蒼海湾','魚市場 Lv.1','地形に沿って誘う','ブラックバス 55 cm',[
  ['浅い浜',16,'浅瀬に散る銀の点。静かな群れの少し外に落とす。'],
  ['流れ込み',30,'草の影が揺れる所。影の外へちょい巻きして、追い方を見る。'],
  ['砂のかけ上がり',44,'海の色の境界線。底の砂が舞った位置で一度止める。']]],
 C:['黒潮崎','にぎわい桟橋 Lv.2','潮と魚の進路を読む','クエ 100 cm',[
  ['磯のくぼみ',20,'泡だまりを横切る群れ。すぐ沖に投げ、群れが戻る所で止める。'],
  ['潮目の脇',34,'泡の筋が二つに割れる場所。速い側から緩い側へ通す。'],
  ['沖根の正面',66,'白波が消える濃い青。岩から離れる魚と潜る魚を見分ける。']]]
}
const methods={mixed:'巻いて止める',slow:'ゆっくり巻く',stop:'止めて待つ',twitch:'ちょい巻き'}
const notes={
 aji:['小さな輪が連なる','二度つついた後の深い沈みで合わせる。短い走りの後に一巻き。','A',0],
 tai:['大きな影が反転','止めた直後の聞き返すような引きを待つ。頭を振る瞬間は巻かない。','A',1],
 bass:['岸から飛び出す波紋','短く跳ねさせて離す。跳躍の予兆で指を離し、着水後に巻く。','B',1],
 buri:['沖を横切る太い筋','群れの前を一定速で通す。長い走りの直後が巻きどき。','A',2],
 saba:['銀の筋が横切る','進路の先で短く止める。群れが向きを変えたら巻きすぎに注意。','A',0],
 isaki:['沈む細かな泡','影と並行にゆっくり引く。短い抵抗が二度終わるまで待つ。','B',2],
 hirame:['砂底がふわっと曇る','色の境で止める。底から浮き上がった直後の強い引きに備える。','B',2],
 kanpachi:['細い白波が鋭く曲がる','急旋回の内側を通す。折り返しの予告を見て休む。','C',2],
 kue:['岩際に重い渦が残る','岩の際で動きを止める。根へ潜る長い引きが緩んだら一巻き。','C',2]
}
const labels={
 season:{spring:'春',summer:'夏',autumn:'秋',winter:'冬'},
 time:{morning:'朝',noon:'昼',evening:'夕',night:'夜'},
 weather:{sunny:'晴れ',cloudy:'曇り',rainy:'雨'},
 bait:{worm:'標準',shrimp:'エビ',special:'特製'}
}
const zone=d=>d<23?'near':d<35?'mid':'far'
const band={near:'近場',mid:'中距離',far:'沖'}
const pad=s=>places[s.site][4][s.pos]
function candidates(s){
 const z=zone(pad(s)[1])
 const list=fish.filter(f=>f.sites.includes(s.site)&&f.zones.includes(z)&&(f.id!=='kue'||s.bait==='special'))
 return list.map(f=>({f,w:f.bait[s.bait]*f.season[s.season]*f.time[s.time]*f.weather[s.weather]}))
  .sort((a,b)=>b.w-a.w||fish.indexOf(a.f)-fish.indexOf(b.f))
}
function target(id){
 const f=fish.find(v=>v.id===id)
 const peak=k=>Object.keys(labels[k]).sort((a,b)=>f[k][b]-f[k][a])[0]
 return {site:notes[id][2],pos:notes[id][3],season:peak('season'),time:peak('time'),
  weather:peak('weather'),bait:id==='kue'?'special':id==='kanpachi'||id==='hirame'||id==='bass'?'shrimp':'worm'}
}
