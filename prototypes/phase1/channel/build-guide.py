"""Build the self-contained channel guide and species-specific bite comparisons.

python build-guide.py
Pass --preview to use clearly marked placeholders while waiting for captures.
Pass --stdout to inspect the result in memory. Requires Python 3.
"""
import argparse
import base64
from pathlib import Path
import sys

BASE = Path(__file__).resolve().parent
CHAPTERS = [
    ('prepare', '波紋を探す', '双眼鏡で沖を見るか、そのまま投げてみましょう。ここでは名人の装いで夕映えの海を狙います。',
     [('ドローン', '広く見渡す'), ('望遠鏡', '魚影を確かめる'), ('黄色い輪', '着水する範囲')]),
    ('read', '魚の反応を読む', '魚が寄ったら巻くのを止め、ウキの赤い先に注目します。右下の竿のマークは、前アタリも本アタリも同じです。',
     [('魚が遠い', '巻いて移動'), ('魚が寄る', '指を離す'), ('赤が戻る', 'まだ待つ'), ('赤が消える', '水面をタップ')]),
    ('record', '釣果を残す', '狙いを決めて投げた回数と、そのうちの好投数を手帖で比べます。釣れなくても好投は記録されます。',
     [('釣果', '3魚種の内訳'), ('好投', '狙いから1 m以内'), ('最小ずれ', '狙いに最も近い一投'), ('履歴', '直近5投の着水')]),
    ('crossing', '灯台前からサバを狙う', '双眼鏡で「桟橋」を押すと、灯台前から見た海に切り替わります。横切る銀色の筋を探しましょう。',
     [('立ち位置', '桟橋と灯台前'), ('目印', '銀の筋の少し先'), ('誘い', '短く引いて止める'), ('アタリ', '左右に2回')]),
    ('recover', '逃した魚でもう一度', '釣れなかった一投を振り返って、苦手な操作だけを試せます。練習を何度繰り返しても手帖や釣果は変わりません。',
     [('合わせに遅れた', 'ウキの動きを練習'), ('引きに負けた', 'ファイトを練習'), ('仕掛けを回収した', '着水点を見直す')])
]
SHOTS = [
    ('port', '港で準備する', '右上の三本線でメニューを開き、「装備」を選ぶ。', '操作に迷ったら「遊び方と設定」へ。'),
    ('equip', '装備を試す', '「名人を体験」で灯まつりへ。竿や小物を替えて着水のブレを比べる。', '「港の景色」で夕映えを選んで反映。×で取り消し。'),
    ('watch', '沖に狙いを定める', '「手前」「沖へ」で波紋を選び、「ここを狙う」で港に戻る。', '右上の調整ボタンで距離、ブレ、装備を確認。'),
    ('cast', '中央で指を離す', '指と円弧を目印に「投げる」を長押し。目盛りが中央に来たら離す。', '狙いを外すには港で「解除」。'),
    ('retrieve', '巻いてから止める', '「巻く」を半秒ほど押して離す。魚が寄ったら、そのまま待つ。', 'Ⅱが光ったら「待つ」。魚影が遠く、指の絵が戻ったらもう一度巻く。'),
    ('bite', '赤い先が消えたら', 'ウキの赤い先が見える間は待つ。先まで沈んで糸が張ったら、水面か右下の竿をタップ。', 'アジは横へ走り、マダイは潜り、サバは急に反転する。'),
    ('fight', '暴れたら手を止める', '竿が曲がり、STOPが出たら早めに指を離す。静まった直後は一巻きで多く寄せられる。', '青は巻き取り、赤は魚の逃走。'),
    ('success', '結果を確かめる', '魚の名前、投げた場所と着水距離を確認。', '「もう一投」で同じ狙いを引き継げる。'),
    ('journal', '手帖をひらく', '港か結果画面のメニューで「手帖」を開き、投げ直したい一投を選ぶ。', '記録の足場と狙いに戻って投げ直せる。'),
    ('beacon', '灯台を目印に', '最初の60 mから灯台前に切り替え、「手前」を3回。31.8 mの銀の筋の先で「ここを狙う」。', '投げる前に、同じ魚までの距離と角度が変わる。'),
    ('landing', '走りを受け止める', '少し巻いて止め、銀の筋を待つ。ウキの赤い先が消えたら合わせる。', '急な切り返しが収まったら巻き、最後に竿をしならせて引き上げる。'),
    ('saba', '夕映えの記念画', 'Lv.5以上で潮風キャップを着けると、夕景の記念画に。名人体験でも試せる。', '絵は3魚種に各2枚。実際の装備や景色のすべては反映しない。'),
    ('miss', '逃した場面に戻る', '水面に残る引き波が消えたら「ファイトを練習」。合わせに遅れたときは「合わせを練習」。', '練習は逃したのと同じ種類の魚で始まる。'),
    ('drill', '引きが弱まるのを待つ', 'STOPが出たら手を止める。竿が戻り、巻くボタンが金色になった直後に一巻き。', '「結果に戻る」で元の一投へ。港のメニューでは3魚種から選べる。'),
    ('revisit', '前の着水点を見直す', '回収後に「沖を見直す」。白い輪の朱色の点が前回の着水、黄色が次の狙い。', '自由投げでも前の位置が分かる。矢印で取り消し、確定は「ここを狙う」。')
]

def photo(path, standalone):
    if not standalone:
        return path.relative_to(BASE).as_posix()
    return 'data:image/jpeg;base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def figures(folder, preview, standalone):
    chapters = []
    for chapter, (anchor, title, lead, notes) in enumerate(CHAPTERS):
        guide = ''.join(f'<dt>{k}</dt><dd>{v}</dd>' for k, v in notes)
        markup = [f'''
<article id="{anchor}" class="chapter">
 <div class="chapterHead">
  <div>
   <span class="chapterNo">第 {chapter+1} 章</span>
   <h3>{title}</h3>
   <p>{lead}</p>
  </div>
  <dl>{guide}</dl>
 </div>
 <div class="gallery">''']
        for n in range(3*chapter, 3*chapter+3):
            key, name, caption, cue = SHOTS[n]
            path = folder / f'{key}.jpg'
            if path.exists():
                image = photo(path, standalone)
            elif preview:
                svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" width="390" height="844">'
                       f'<rect width="390" height="844" fill="#073e55"/>'
                       f'<text x="195" y="400" text-anchor="middle" fill="white" font-size="25">撮影待ち</text>'
                       f'<text x="195" y="440" text-anchor="middle" fill="white" font-size="24">{key}.jpg</text></svg>')
                image = 'data:image/svg+xml;base64,' + base64.b64encode(svg.encode()).decode()
            else:
                raise FileNotFoundError(f'{path} is needed for the final guide')
            markup.append(f'''
  <figure id="step-{key}">
   <figcaption><i>0{n+1}</i>{name}</figcaption>
   <button class="shot" data-scene="{key}" type="button" aria-label="{name}を拡大" aria-haspopup="dialog">
    <img width="390" height="844" src="{image}" loading="lazy" alt="{name}">
    <span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="1.5"><path d="M2 6V2H6 M10 2H14V6 M2 10V14H6 M10 14H14V10"/></svg></span>
   </button>
   <div class="directions"><p>{caption}</p><p>{cue}</p></div>
  </figure>''')
        markup.append('\n </div>')
        if anchor == 'read' and not preview:
            # Reuse the sixth step for the sea bream's full take.
            first = photo(folder/'nibble.jpg', standalone)
            aji_first = photo(folder/'aji-nibble.jpg', standalone)
            saba_first = photo(folder/'saba-nibble.jpg', standalone)
            saba_take = photo(folder/'saba-bite.jpg', standalone)
            aji_take = photo(folder/'aji-bite.jpg', standalone)
            markup.append(f'''
 <div class="listen" id="listen" aria-labelledby="listenTitle">
  <div>
   <h3 id="listenTitle">アタリを聞き比べる</h3>
   <div class="fishChoice" role="group" aria-label="魚を選ぶ">
    <button type="button" data-bite="aji" aria-pressed="false"><svg viewBox="0 0 160 90" aria-hidden="true"><use href="#fish-aji" width="160" height="90"/></svg>アジ</button>
    <button type="button" data-bite="saba" aria-pressed="false"><svg viewBox="0 0 160 90" aria-hidden="true"><use href="#fish-saba" width="160" height="90"/></svg>サバ</button>
    <button type="button" data-bite="tai" aria-pressed="true"><svg viewBox="0 0 160 90" aria-hidden="true"><use href="#fish-tai" width="160" height="90"/></svg>マダイ</button>
   </div>
   <p id="listenHelp" role="status">写真を押すとゲームと同じ音が鳴ります。</p>
  </div>
  <button id="listenNibble" type="button"><img id="nibbleImage" alt="" src="{first}" data-aji="{aji_first}" data-saba="{saba_first}"><span>▶　前アタリ</span><b id="nibbleLabel"></b></button>
  <button id="listenHit" type="button"><img id="takeImage" alt="" data-aji="{aji_take}" data-saba="{saba_take}"><span>▶　本アタリ</span><b id="takeLabel"></b></button>
 </div>''')
        chapters.append(''.join(markup) + '\n</article>')
    return ''.join(chapters)


def build(folder, preview=False, standalone=True):
    page = (BASE/'menu.html').read_text(encoding='utf-8')
    logo = page.split('<div class="wordmark">')[1].split('</svg>')[0].strip()+'</svg>'
    return (HTML
            .replace('@LOGO@', logo)
            .replace('@BADGES@', (BASE/'badges.html').read_text(encoding='utf-8'))
            .replace('@FISH@', (BASE/'specimens.html').read_text(encoding='utf-8'))
            .replace('@BITES@', (BASE/'bites.js').read_text(encoding='utf-8'))
            .replace('@SOUND@', (BASE/'sound5.js').read_text(encoding='utf-8'))
            .replace('@GROWTH@', (BASE/'growth.js').read_text(encoding='utf-8'))
            .replace('@AIM@', (BASE/'aim.js').read_text(encoding='utf-8'))
            .replace('@SEA@', photo(BASE/'qa/aerial.jpg', standalone))
            .replace('@BAY@', photo(BASE/'qa/bay.jpg', standalone))
            .replace('@SHOTS@', figures(folder, preview, standalone)))


HTML = r'''<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AINAN｜潮目の手帖</title>
<style>
:root{--ink:#092f42;--navy:#05293e;--sea:#00636b;--gold:#ffda76;--paper:#fbf8ee;--muted:#486269;--line:#c5d2cb;--ivory:#fffef9;--copper:#974217;
 --serif:"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif}
*{box-sizing:border-box}
html{scroll-padding-top:12px}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.65 "Hiragino Sans","Yu Gothic",Meiryo,"Noto Sans CJK JP",sans-serif;font-variant-numeric:tabular-nums}
h1,h2,h3,p,figure{margin:0}
h1,h2,h3{font-family:var(--serif);font-weight:800;letter-spacing:.035em;line-height:1.37}
h1{font-size:clamp(32px,4vw,48px)}
h2{font-size:clamp(25px,3vw,34px)}
h3{font-size:20px}
button,input{font:inherit;color:inherit;accent-color:var(--sea);cursor:pointer;touch-action:manipulation}
button{border:0;border-radius:0;background:none;padding:0;font-weight:700;line-height:1.35;min-height:44px}
button,input,a{-webkit-tap-highlight-color:transparent}
a{color:inherit;text-decoration:none}
:is(button,input,a):focus-visible{outline:3px solid #f47928;outline-offset:3px}
i{font-family:Georgia,serif;font-weight:bold;font-style:italic}
small{font-size:12px}
.wrap{width:min(1120px,92%);margin-left:auto;margin-right:auto}
header{--cover-sea:url("@BAY@");color:white;background:linear-gradient(100deg,#042739 3%,rgba(4,39,57,.87) 35%,rgba(4,39,57,.05) 83%),linear-gradient(0deg,#012436af,#05293e25 60%,#03304c8c),var(--cover-sea) center 27%/cover}
nav,.mark,nav div,.sectionTitle,.row,.headline,.mode,.mstat,.dialogBar,footer .wrap{display:flex;align-items:center}
nav,.row,.mstat,.dialogBar,footer .wrap{justify-content:space-between}
nav{height:62px;border-bottom:1px solid #ffffff47}
.mark{min-height:44px;gap:8px;font:bold 22px Georgia,serif;letter-spacing:.14em}
.mark svg{width:36px}
nav div{gap:28px;font-size:13px;font-weight:bold;text-shadow:0 1px 4px #062c41}
nav div a{padding:11px 0;display:grid;place-items:center;min-height:44px;min-width:44px}
.kicker{display:block;color:var(--gold);font:bold 11px/1.6 Georgia,serif;letter-spacing:.19em}
.lab{display:grid;grid-template-columns:1.03fr 1fr;position:relative;margin-top:22px;border-radius:20px;box-shadow:0 10px 28px #14384a18,0 1px 2px #14384a20;background:var(--ivory)}
.left{min-width:0;display:flex;flex-direction:column;color:#fff;background:var(--navy);border-radius:20px 0 0 20px;overflow:hidden}
.metrics{padding:19px 5% 16px}
.headline{justify-content:space-between;gap:8px}
.headline h2{font-weight:700;line-height:1.5;font-family:inherit;font-size:15px}
#gain{border:1px solid #70d5c28c;color:#aaf5df;background:#15625f59;letter-spacing:.04em;font-size:13px;line-height:1.65;padding:1px 11px;border-radius:20px;font-weight:bold}
#gain.worse{color:#ffdbbb;background:#79442b5c;border-color:#ecb584a0}
#gain.even{color:white;background:#ffffff12;border-color:#ffffff50}
.vals{display:grid;grid-template-columns:1fr min(8%,42px) 1fr;gap:3%;align-items:center;margin:10px 0 0}
.vals>div{display:flex;align-items:center;gap:10px;justify-content:center}
.vals label{font-size:13px;color:#d0ebf2;white-space:nowrap}
.vals b{display:block;letter-spacing:.01em;white-space:nowrap;font:normal clamp(28px,3.25vw,39px)/1.2 Georgia,serif;font-variant-numeric:lining-nums tabular-nums}
.vals b::after{content:" m";font:normal 16px Georgia,serif}
.vals .new,.vals .new label{color:var(--gold)}
.vals .new b{font-weight:bold}
.vals svg{width:100%;stroke:#8ba6b2}
.chart{position:relative;display:flex;align-items:center;justify-content:center;flex-grow:1;background:linear-gradient(0deg,#001d34bd,transparent 22%,#002b43a6),url("@SEA@") center 58%/cover}
.chart:before{content:"";position:absolute;inset:0;box-shadow:inset 0 0 90px #001c3377;pointer-events:none}
.chart>svg{display:block;width:100%;position:relative;max-width:552px}
#plot text{font:600 15px "Hiragino Sans",sans-serif;fill:#f0fcff;paint-order:stroke;stroke:#00213844;stroke-width:3px}
#plot .tick{stroke:#ddf5ff70;stroke-width:1}
#plot #seaLabel{font:normal 22px Georgia,serif}
.legend{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:20px;font-size:13px;color:#fff;text-shadow:0 1px 3px #012639;padding:5px 0 10px}
.legend span{display:flex;align-items:center;gap:7px}
.legend span:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;border:2px solid #fff}
.legend span+span:before{background:var(--gold);border-color:var(--gold);width:7px;height:7px}
.legend span+span{color:#ffe7a0}
.compare{padding:14px 5% 16px;font-size:13px}
.mode{background:#001e31;border:1px solid #638494;border-radius:10px;padding:3px}
.mode button{border-radius:7px;width:50%;min-height:44px;color:#daedf1}
.mode button[aria-pressed=true]{background:var(--gold);color:var(--navy)}
.compare p{margin-top:9px;display:flex;gap:8px;align-items:baseline;justify-content:center;color:#d6eaf2}
.compare strong{color:#fff;white-space:nowrap;font-size:15px}
.settings{min-width:0;padding:22px clamp(19px,2.65vw,36px) 18px}
.settings h2{font-size:23px}
.settings .row{gap:8px}
.settings .row>label,.label{font-size:14px;font-weight:700}
.settings .row>output,.accent{color:var(--sea);font-weight:bold}
#summary{color:var(--copper);font-size:13px}
.presets,.rods,.steps,.items{display:grid;gap:7px;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:10px}
.settings button{background:var(--ivory);border:1px solid var(--line);border-radius:9px;font-size:14px}
.settings button[aria-pressed=true]{border-color:var(--sea);background:#eaf6f1;color:#00545b;box-shadow:inset 0 0 0 1px var(--sea)}
.presets button{background:#edf1eb;border-color:transparent;letter-spacing:.04em}
.presets button[aria-pressed=true]{color:white;background:var(--sea)}
.setting{padding:15px 0 13px;border-bottom:1px solid #d6ddd5}
.setting:last-child{padding-bottom:0;border:0}
.setting svg{display:block;width:41px;height:41px;flex:none}
.setting .mini{display:flex;align-items:center;gap:7px}
.mini svg{width:28px;height:28px}
#meters,#total{font-size:19px;font-family:Georgia,serif;font-variant-numeric:lining-nums tabular-nums}
#grade{font-size:14px;letter-spacing:.02em}
.harbors{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:10px 0 7px}
.harbors button{padding:7px 1px;font-size:13px}
.harbors button span{display:block;font-size:11px;font-weight:500;margin-bottom:2px}
.harbors button[aria-pressed=true]{background:var(--navy);color:white;border-color:var(--navy);box-shadow:none}
.harbors button[aria-pressed=true] span{color:var(--gold)}
#uniform{color:var(--ink);font-size:13px}
input[type=range]{-webkit-appearance:none;appearance:none;margin:0;display:block;width:100%;height:35px;background:transparent}
input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:6px;background:linear-gradient(to right,var(--sea) var(--pos),#dce5df var(--pos))}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:23px;height:23px;border-radius:50%;margin-top:-8.5px;background:var(--sea);border:3px solid #fff;box-shadow:0 0 0 1px var(--sea),0 2px 4px #00354433}
input[type=range]::-moz-range-track{height:6px;background:#dce5df;border-radius:6px}
input[type=range]::-moz-range-progress{background:var(--sea);height:6px}
input[type=range]::-moz-range-thumb{width:18px;height:18px;background:var(--sea);border-radius:50%;border:3px solid white;box-shadow:0 0 0 1px var(--sea)}
.fine{line-height:1.45;font-size:12px;color:var(--muted)}
.rods button{display:grid;justify-items:center;gap:4px;padding:7px 0 8px;font-size:13px}
.rodLevel{display:grid;align-items:center;grid-template-columns:auto 1fr;margin-top:11px;gap:16px}
.steps{grid-template-columns:repeat(5,minmax(0,1fr));margin:0}
.steps button{border-radius:8px;font:700 17px Georgia,serif}
.items{grid-template-columns:1fr 1fr}
.items button{display:flex;position:relative;align-items:center;gap:7px;padding:10px 7px;text-align:left;font-size:13px;min-height:64px}
.items button svg{width:37px;height:37px}
.items button:after{content:"";position:absolute;right:8px;top:50%;transform:translateY(-50%);width:18px;height:18px;border-radius:50%;border:1px solid var(--line);font:bold 13px/18px sans-serif;text-align:center}
.items button[aria-pressed=true]:after{background:var(--sea);border-color:var(--sea);color:#fff;content:"✓"}
.items em{display:block;color:var(--muted);font-size:11px;font-style:normal;font-weight:400}
.mstat{display:none}
.explain{margin:18px 0 0;color:var(--muted);font-size:13px}
.explain strong{color:var(--ink);font-weight:700}
section+section,.spec{margin-top:60px}
.sectionTitle{gap:14px;margin-bottom:12px}
.sectionTitle i{color:var(--copper);font-size:19px;padding:0 14px 0 0;border-right:1px solid #b8b8a0}
.lead{color:var(--muted);font-size:14px}
figcaption{font-weight:700;font-size:16px;display:flex;align-items:center;gap:9px;color:var(--ink);margin-bottom:12px}
figcaption i{color:var(--sea);font-size:14px}
.shot{display:block;width:100%;position:relative;box-shadow:0 5px 14px #163f4d25;border-radius:17px}
.shot img{display:block;width:100%;height:auto;border-radius:17px}
.shot span{display:grid;place-items:center;position:absolute;top:5px;right:4px;width:31px;height:31px;border:1px solid #ffffff95;border-radius:50%;background:#052d43ce}
figure p{margin-top:13px;color:var(--muted);font-size:14px;line-height:1.8}
dialog{border:0;padding:0;background:none;color:white;max-height:100dvh;max-width:100vw;overscroll-behavior:contain}
dialog::backdrop{background:#001d2ff0}
body:has(dialog[open]){overflow:hidden}
dialog img{display:block;width:auto;height:auto;max-width:95vw;max-height:calc(100vh - 80px);max-height:calc(100dvh - 80px);border-radius:17px;margin:auto}
.dialogBar{gap:5px;position:relative;max-width:96vw;margin:auto;padding:6px 0;font-size:13px}
.dialogBar div{flex-grow:1;text-align:center}
.dialogBar button{width:44px;border-radius:50%;background:#173e54;font-size:21px}
.spec{padding:45px 0;background:#eaf0e9}
.rules{margin-top:26px;display:grid;grid-template-columns:1.1fr 1fr;gap:5%}
table{border-collapse:collapse;font-size:14px;text-align:left;width:100%;align-self:start}
th,td{padding:13px 4px 13px 0;border-bottom:1px solid var(--line);vertical-align:top}
th{white-space:nowrap;padding-right:12px}
tr>:last-child{white-space:nowrap;text-align:right;min-width:68px;padding-right:0;font-weight:700;color:var(--sea)}
thead th,thead th:last-child{font-size:13px;color:var(--muted);border-bottom:2px solid #99afa9}
tfoot th,tfoot td{color:var(--ink);font-weight:700;border-top:2px solid #99afa9}
.notes p{margin-top:7px;font-size:14px;line-height:1.85}
.notes h3:not(:first-child){margin-top:22px}
.spec .lead{max-width:52em}
.printout{font-size:14px;margin-top:14px;color:var(--sea);font-weight:700}
footer{background:var(--navy);color:#e3eeed;padding:28px 0;font-size:13px}
footer a{color:var(--gold)}
/* Older embedded Chromium builds do not implement flex gap. */
@supports not (aspect-ratio:1/1){
 nav div a+a{margin-left:8px}.mark svg,.mini svg,figcaption i,.items button svg{margin-right:7px}
 .legend span:before{margin-right:6px}.legend span+span{margin-left:20px}.sectionTitle i{margin-right:12px}
 .compare strong{margin-left:6px}
 @media(min-width:1001px){.vals b{margin-left:10px}}
 @media(max-width:365px){nav div a+a{margin-left:10px}figcaption i{margin-right:3px}}
}
@media(hover:hover){
 nav a:hover,footer a:hover{color:#ffdb76;text-decoration:underline;text-underline-offset:4px}
 .settings button:hover{border-color:var(--sea)}
 .mode button[aria-pressed=false]:hover,.dialogBar button:hover{background:#1d4b5b}
 .shot:hover span{background:var(--sea)}
}
@media(max-width:1000px){
 .wrap{width:94%}
 .vals>div{display:grid;gap:2px;text-align:center}
 .items button{display:grid;gap:2px;justify-items:center;text-align:center}
 .items button:after{top:19px;right:7px}
 .items em{display:none}
 .items button svg{width:34px;height:34px}
 .settings{padding:19px 16px}
 .val{font-size:27px}
 .compare{padding:12px 14px 16px}
 .compare p{font-size:12px}
 .compare strong{font-size:14px}
 .steps,.presets,.rods{gap:5px}
 .rodLevel{gap:9px}
 figcaption{font-size:15px}
}
@media(max-width:780px){
 .wrap{width:min(93%,580px)}
 nav{height:55px}
 .mark{font-size:18px;gap:6px}
 .mark svg{width:29px}
 nav div{gap:16px;font-size:12px}
 header{background-position:center 28%}
 .lab{grid-template-columns:1fr;margin-top:17px;border-radius:16px}
 .left{border-radius:16px 16px 0 0}
 .metrics{padding:14px 5% 12px}
 .vals{margin-top:4px}
 .vals b{font-size:clamp(28px,7.7vw,35px)}
 .chart>svg{max-width:490px}
 .legend{padding-bottom:8px;font-size:12px}
 .compare{padding:10px 4% 12px}
 .compare p{margin-top:8px}
 .settings{padding:0 5% 18px}
 .settings h2{font-size:20px}
 .settings .intro{margin-top:17px}
 .mstat{display:flex;position:sticky;top:0;z-index:2;font-size:13px;margin:0 -5.55%;padding:0 5.55%;background:var(--navy);color:white}
 .mstat:not(.pinned){visibility:hidden;height:0}
 .mstat.pinned{height:0;transform:translateY(24px)}
 .mstat.pinned:before{content:"";position:absolute;inset:-24px 0;background:var(--navy);z-index:-1}
 .mstat strong{color:var(--gold)}
 .mstat a{padding:12px 0}
 .setting{padding:13px 0}
 .items button{display:flex;gap:9px;text-align:left}
 .items em{display:block}
 .items button:after{top:50%}
 .explain{font-size:12px}
 section+section,.spec{margin-top:35px}
 .shot img,.shot{border-radius:12px}
 .shot span{width:27px;height:27px;top:5px;right:4px}
 figure p{font-size:13px;line-height:1.65;margin-top:10px}
 .spec{padding:32px 0}
 .rules{grid-template-columns:1fr;gap:26px;margin-top:15px}
 .sectionTitle{gap:10px}
 .sectionTitle i{font-size:17px;padding-right:10px}
}
@media(max-width:465px){
 .items button{display:grid;gap:3px;text-align:center}
 .items button:after{top:18px}
 .items em{display:none}
 .items button svg{width:37px;height:37px}
 .mode button{font-size:13px}
 figcaption{gap:6px;font-size:14px}
 .settings button{font-size:13px}
 .steps button{font-size:16px}
 .headline h2{font-size:14px}
 #gain{font-size:12px}
 .fine{font-size:12px}
 .chart{background-position:center 60%}
 .legend{padding-bottom:5px}
 .legend span:before{width:6px;height:6px}
 .vals label{font-size:12px}
 .lead,table,.notes p,.printout{font-size:13px}
 th,td{padding:11px 3px 11px 0}
 .settings .row>label,.label{font-size:13px}
 .settings .row{gap:4px}
}
@media(max-width:365px){
 .mark{font-size:16px}
 nav div{gap:11px}
 .metrics{padding:11px 4%}
 .vals b{font-size:26px}
 .vals b::after{font-size:14px}
 .settings{padding-inline:4%}
 .settings h2{font-size:18px}
 .settings .mini{gap:4px}
 .mini svg{width:23px;height:23px}
 .settings .rods button{font-size:12px}
 #grade,#summary{font-size:12px}
 .mstat{margin-inline:-4.35%;font-size:12px}
 .compare p{font-size:12px;gap:5px}
 .compare strong{font-size:13px}
 .sectionTitle h2{font-size:23px}
 figcaption{font-size:13px;margin:0 0 8px;gap:5px}
 figcaption i{font-size:12px}
 footer{font-size:12px}
}
/* The cover is a short field guide. Each topic uses one of the real screens below. */
.spread{position:relative;display:grid;grid-template-columns:55% 45%;grid-template-areas:"cover image" "tabs image" "note image";grid-template-rows:1fr auto 1fr;padding:26px 0 30px}
.cover{grid-area:cover;align-self:end;text-shadow:0 1px 7px #072839}
.cover h1{font-size:clamp(42px,5vw,61px);margin:8px 0 10px;letter-spacing:.1em}
.cover p{font-size:15px;letter-spacing:.03em}
#featured{grid-area:image;place-self:center;width:216px;max-width:89%;border-radius:23px;border:4px solid #fffefa;box-shadow:0 12px 38px #001d3360,0 2px 6px #001d3333}
#featured img{width:100%;height:auto;border-radius:19px;display:block}
.focusTabs{grid-area:tabs;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));max-width:412px;margin:27px 0 22px;padding:4px;border-radius:13px;background:#001e31c9;border:1px solid #b9e7ee80}
.focusTabs button{min-height:44px;border-radius:8px;color:#f8fdff}
.focusTabs button[aria-pressed=true]{color:var(--navy);background:var(--gold)}
.focusText{grid-area:note;max-width:29em;align-self:start;text-shadow:0 1px 4px #052435}
.focusText h2{font-size:clamp(21px,2.2vw,27px);letter-spacing:.05em;margin-bottom:9px}
.focusText p{font-size:15px;line-height:1.85}
.focusText a{display:inline-block;margin-top:8px;line-height:44px;color:var(--gold);font-size:14px;font-weight:700}
.focusText a:hover{text-decoration:underline;text-underline-offset:5px}
#screens,.calcIntro{padding-top:45px}
.indexLinks{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));max-width:620px;margin-top:18px;border:1px solid var(--line);border-radius:10px;background:var(--ivory);font-weight:bold;font-size:14px;color:var(--sea)}
.indexLinks a{display:grid;place-items:center;text-align:center;min-height:46px}
.indexLinks a+a{border-left:1px solid var(--line)}
.indexLinks a:hover{background:#eff6ee}
.chapter{display:grid;grid-template-columns:minmax(0,.98fr) minmax(0,3fr);gap:3%;margin-top:36px;padding-top:30px;border-top:1px solid var(--line)}
.chapterNo{color:var(--copper);letter-spacing:.17em;font-size:13px;font-weight:bold}
.chapterHead h3{font-size:clamp(20px,2vw,26px);margin:6px 0 12px}
.chapterHead p{color:var(--muted);line-height:1.85}
.chapterHead dl{display:grid;grid-template-columns:auto 1fr;align-items:baseline;margin:22px 0 0;font-size:14px}
.chapterHead dt,.chapterHead dd{padding:11px 0;margin:0;border-top:1px dotted #a1b6b3}
.chapterHead dt{font-weight:bold;color:var(--sea);padding-right:15px}
.gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(14px,1.9vw,26px)}
figure p{line-height:1.68;color:var(--ink)}
figure p+p{margin-top:7px;color:var(--sea);font-weight:700}
#retry{display:grid;grid-template-columns:1.13fr 1fr;gap:5%;padding:30px 4%;margin:40px 0 0;border-radius:14px;background:#e9efe7}
#retry h3{font-size:21px}
#retry p{font-size:14px;margin-top:12px;line-height:1.85}
#retry strong{color:var(--sea)}
#retry .save{padding-left:9%;border-left:1px solid #afc2be}
@media(max-width:1000px){
 .chapter{display:block}
 .chapterHead{display:grid;grid-template-columns:42% 1fr;gap:6%;align-items:center;margin-bottom:24px}
 .chapterHead dl{margin-top:0}
 .chapterHead dt,.chapterHead dd{padding:6px 0}
 .focusText{max-width:24em}
 .cover p{max-width:24em}
 .focusTabs{margin:21px 0 18px}
}
@media(max-width:780px){
 .spread{grid-template-columns:43% 53%;column-gap:4%;grid-template-areas:"cover cover" "tabs tabs" "image note";grid-template-rows:auto auto 1fr;padding:22px 0}
 .cover h1{font-size:38px;margin:3px 0 5px}
 .cover p{max-width:100%;font-size:14px}
 .focusTabs{margin:16px 0 18px;max-width:100%}
 .focusTabs button{font-size:14px}
 #featured{justify-self:start;width:100%;max-width:183px;border-radius:17px;border-width:3px}
 #featured img{border-radius:14px}
 .focusText{align-self:center}
 .focusText h2{font-size:23px;letter-spacing:.025em;line-height:1.5}
 .focusText p{font-size:14px}
 header{background-image:linear-gradient(0deg,#002537e6 1%,#0025379e 39%,#00253772 80%,#002537c9),linear-gradient(90deg,#052738bd,transparent),var(--cover-sea)}
 #screens,.calcIntro{padding-top:32px}
 .indexLinks{font-size:13px}
 .chapter{padding-top:23px;margin-top:26px}
 .chapterHead h3{font-size:22px;margin-top:3px;margin-bottom:8px}
 .chapterHead p{font-size:14px}
 .chapterHead dl{font-size:13px}
 .gallery{display:block}
 figure{display:grid;grid-template-columns:37% 1fr;grid-template-rows:1fr auto 1fr;column-gap:6%;grid-template-areas:"image ." "image name" "image directions"}
 figure+figure{margin-top:24px}
 .shot{grid-area:image;align-self:start}
 figcaption{grid-area:name;font-size:17px;margin-bottom:9px}
 .directions{grid-area:directions}
 .directions p{font-size:14px;line-height:1.8;margin-top:0}
 .directions p+p{margin-top:10px}
 #retry{grid-template-columns:1fr;gap:18px;padding:24px 6%;margin-top:29px}
 #retry .save{border:0;border-top:1px solid #afc2be;padding:18px 0 0}
}
@media(max-width:530px){
 .chapterHead{display:block}
 .chapterHead dl{margin-top:12px;grid-template-columns:auto 1fr}
 .chapterHead dt,.chapterHead dd{padding:6px 0}
 .chapterHead dt{padding-right:20px}
 .chapterHead dd{text-align:right}
 figure{grid-template-columns:42% 1fr;column-gap:5%;grid-template-rows:1fr auto auto 1fr;grid-template-areas:"image ." "image name" "image directions" "image ."}
 .shot{align-self:center}
 .focusText h2{font-size:21px}
}
@media(max-width:410px){
 .cover h1{font-size:34px}
 .cover p{font-size:13px;max-width:23em}
 .focusText h2{font-size:19px}
 .focusText p{font-size:13px;line-height:1.75}
 .focusText a{font-size:13px}
 .focusTabs button{font-size:13px}
 .indexLinks{font-size:12px}
 figcaption{font-size:15px}
 .directions p{font-size:13px;line-height:1.75}
}
@media(max-width:365px){
 nav div a+a{margin-left:6px}
 nav div{gap:6px}
 .indexLinks{font-size:11px}
 .focusText h2{font-size:17px}
 .focusText a{font-size:12px}
 figcaption{font-size:14px}
 .directions p{font-size:13px;line-height:1.65}
 .gallery figure{grid-template-columns:40% 1fr}
}
@media print{
 .focusTabs,.focusText a,.indexLinks{display:none}
 .spread{display:block}
 #featured{margin:20px auto;width:200px}
 .chapter{display:block}
 .chapterHead{display:grid;grid-template-columns:1fr 1fr;gap:3%;margin-bottom:24px}
 .gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
 figure{display:block}
 .calcIntro{break-before:page}

 *{print-color-adjust:exact;-webkit-print-color-adjust:exact}
 nav div,.mstat,.shot span,dialog,footer{display:none!important}
 .lab{grid-template-columns:1fr 1fr}
 .left{border-radius:14px 0 0 14px}
 .wrap{width:100%}
 .settings{padding:10px}
 .chapter,.gallery,figure,.lab,.rules,.notes,table{break-inside:avoid}
 .chapter:not(:first-of-type){break-before:page}
 .spec{padding:18px 0}
 .rules{grid-template-columns:1fr 1fr}
}
.listen{grid-column:1/-1;display:grid;grid-template-columns:1fr 1.15fr 1.15fr;gap:16px;margin-top:26px;padding:22px;background:#05314a;border-radius:18px;color:white;align-items:center}
.listen p{font-size:14px;margin-top:9px;color:#cff4f3;min-height:3.3em}
.listen button{background:#fffdf6;border-radius:12px;overflow:hidden;color:var(--ink);font-size:14px;padding-bottom:10px}
.listen button:active{opacity:.8}
.listen img{display:block;width:100%;height:130px;object-fit:cover;object-position:center 39%;margin-bottom:10px}
.listen span{display:block;font-size:15px;color:var(--sea);margin-bottom:4px}
.listen button:focus-visible{outline:3px solid #ffdc7b}
.fishChoice{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:3px;margin-top:15px;background:#001f33;border:1px solid #5d8391;border-radius:13px}
.fishChoice button{display:flex;flex-direction:column;min-height:57px;justify-content:center;align-items:center;background:transparent;color:white;padding:0;border-radius:9px}
.fishChoice button[aria-pressed=true]{background:var(--gold);color:var(--ink)}
.fishChoice svg{width:42px;height:28px}
.listen button.playing{box-shadow:0 0 0 3px var(--gold)}
#read{row-gap:0}
@media(max-width:760px){
 .listen{grid-template-columns:1fr 1fr;gap:12px;padding:16px}
 .listen>div{grid-column:1/-1}
 .listen p{min-height:0;font-size:13px}
 .listen img{height:clamp(80px,24vw,135px)}
 .listen span{font-size:14px}
 .listen button{font-size:13px}
}
</style>
</head>
<body id="top">
@BADGES@
@FISH@
<header>
 <div class="wrap">
  <nav aria-label="目次">
   <a class="mark" href="#top">@LOGO@AINAN</a>
   <div><a href="#screens">遊び方</a><a href="#compare">精度</a><a href="#spec">仕様</a></div>
  </nav>
  <div class="spread">
   <div class="cover">
    <span class="kicker">AINAN &nbsp; / &nbsp; FIELD GUIDE &nbsp; 14</span>
    <h1>潮目の手帖</h1>
    <p>釣果を重ねると、釣り師の装いも港の景色も変わっていく。</p>
   </div>
   <div class="focusTabs" role="group" aria-label="見どころ">
    <button type="button" data-focus="retrieve" aria-pressed="false">魚の反応</button>
    <button type="button" data-focus="journal" aria-pressed="true">手帖</button>
    <button type="button" data-focus="success" aria-pressed="false">次の一投</button>
   </div>
   <button id="featured" type="button" aria-haspopup="dialog" aria-label="手帖を拡大">
    <img id="focusImage" width="390" height="844" alt="手帖">
   </button>
   <div class="focusText" aria-live="polite">
    <div id="note-retrieve" hidden>
     <h2>寄ってきたら、止める。</h2>
     <p>半秒ほど巻いて、指を離す。魚が近づいたら、ウキが深く沈むまで待とう。</p>
     <a href="#read">魚の誘い方へ ↓</a>
    </div>
    <div id="note-journal">
     <h2>手帖に残る、直近5投。</h2>
     <p>番号を選んで着水のずれを確認。指定投なら、元の足場から同じ地点へ投げ直せます。</p>
     <a href="#step-journal">手帖の見方へ ↓</a>
    </div>
    <div id="note-success" hidden>
     <h2>同じ波紋をもう一度。</h2>
     <p>結果の「もう一投」で狙いはそのまま。今度は指を離すタイミングだけを変えてみよう。</p>
     <a href="#retry">次の一投のコツへ ↓</a>
    </div>
   </div>
  </div>
 </div>
</header>
<main>
<div class="wrap">
 <section id="screens">
  <div class="sectionTitle"><i>01</i><h2>港から手帖まで</h2></div>
  <p class="lead">各画面をタップすると拡大できます。釣りを一時停止するには指を離して右上の三本線を押します。メニューの「詳しい表示」はゲームを開き直すとオフに戻ります。</p>
  <div class="indexLinks"><a href="#prepare">釣り支度</a><a href="#read">合わせ</a><a href="#record">釣果と手帖</a><a href="#crossing">灯台前</a><a href="#recover">再挑戦</a></div>
  @SHOTS@
 </section>
 <aside id="retry">
  <div class="reply">
   <h3>次の一投で試すこと</h3>
   <p><strong>狙いより手前や沖に外れたら</strong>　指を左右に動かさず、目安が中央に来たら離します。投げ直すときは、巻き取り中にメニューから回収できます。</p>
   <p><strong>好投でも魚が釣れなかったら</strong>　魚が寄ったときに巻き続けていなかったか、短い引きで早く合わせていなかったかを振り返ります。</p>
  </div>
  <div class="save">
   <h3>続きから遊ぶには</h3>
   <p>ゲームの釣果と装備、直近5投は使用中のブラウザに保存します。同じブラウザで同じゲームファイルを開いてください。</p>
   <p>保存できないときの記録は今回限りです。「名人を体験」中に釣った魚も成長に数えます。「体験を終了」を反映するか、ゲームを開き直すと実際の腕前に戻ります。</p>
  </div>
 </aside>
 <div class="calcIntro">
  <div class="sectionTitle"><i>02</i><h2>一投の精度を比べる</h2></div>
  <p class="lead">下の「累計釣果」で景色の名前を押すと、その景色が開く尾数に移ります。釣り師の服と着水のブレがどう変わるか、同じ距離で比べてみましょう。ここでの操作はゲームに反映されません。</p>
 </div>
 <section class="lab" id="compare" aria-label="着水のブレを比較">
  <div class="left">
   <div class="metrics" aria-live="polite" aria-atomic="true">
    <div class="headline">
     <h2 id="condition">狙いからの最大ブレ</h2><span id="gain"></span>
    </div>
    <div class="vals">
     <div><label for="before">初期</label><b><output id="before"></output></b></div>
     <svg viewBox="0 0 42 16" aria-hidden="true" fill="none" stroke-width="1.8"><path d="M0 8H40L32 1M40 8L32 15"/></svg>
     <div class="new"><label for="after">現在</label><b><output id="after"></output></b></div>
    </div>
   </div>
   <div class="chart">
    <svg id="plot" viewBox="0 0 440 377" role="img" aria-labelledby="maptitle mapdesc">
     <title id="maptitle">同じ狙いに投げた着水点の比較</title>
     <desc id="mapdesc"></desc>
     <defs>
      <radialGradient id="halo"><stop stop-color="#ffd253" stop-opacity=".06"/><stop offset=".91" stop-color="#ffcf56" stop-opacity=".16"/><stop offset="1" stop-color="#fff19b" stop-opacity=".36"/></radialGradient>
      <pattern id="net" width="29" height="29" x="220" y="173" patternUnits="userSpaceOnUse"><path d="M29 0H0V29" fill="none" stroke="#e3fbff32" stroke-width="1"/></pattern>
     </defs>
     <path fill="url(#net)" d="M0 0H440V377H0Z"/>
     <g transform="translate(220 173)">
      <g class="tick" fill="none"><path d="M-207 0H207M0 -145V150" stroke-dasharray="3 5"/><path id="ticks"/></g>
      <circle id="ringBase" fill="#63cfff12" stroke="#dcf5ff" stroke-width="1.7" stroke-dasharray="5 5"/>
      <circle id="ringNow" fill="url(#halo)" stroke="#ffda76" stroke-width="2"/>
      <g id="pointsBase" fill="#094165" fill-opacity=".36" stroke="#e7f9ff" stroke-width="1.7"></g>
      <g id="pointsNow" stroke="#593600" stroke-width=".9" fill="#ffdc68"></g>
      <g aria-hidden="true" stroke-linejoin="round" id="buoy">
       <ellipse rx="11" ry="3.8" fill="#07324cd0" stroke="#fff" stroke-width="1.4"/>
       <g transform="rotate(9)">
        <path d="M0-6V-29" stroke="#052a40" stroke-width="5"/><path d="M0-6V-29" stroke="#fff" stroke-width="2"/>
        <path d="M0 0Q-10-1-4-14Q0-22 4-14Q10-1 0 0" fill="#fffbe4" stroke="#052a40" stroke-width="1.6"/>
        <path d="M-4.7-9Q0-24 4.7-9Z" fill="#ff6035"/>
       </g>
      </g>
     </g>
     <text id="seaLabel" x="16" y="30"></text>
     <text x="424" y="28" text-anchor="end">各 32 投</text>
     <text x="220" y="19" text-anchor="middle">沖</text>
     <text x="220" y="340" text-anchor="middle">岸</text>
     <g transform="translate(365 328)">
      <path fill="none" stroke="#fff" stroke-width="2" d="M0-5V5M0 0H58M58-5V5"/>
      <text x="29" y="-9" text-anchor="middle">2 m</text>
     </g>
    </svg>
    <div class="legend" aria-hidden="true"><span>初期</span><span>現在</span></div>
   </div>
   <div class="compare">
    <div class="mode" role="group" aria-label="投げ方">
     <button id="mixed" type="button" aria-pressed="true">操作にばらつき</button>
     <button id="center" type="button" aria-pressed="false">中央で離す</button>
    </div>
    <p><span id="otherMode"></span> <strong id="alternate"></strong></p>
   </div>
  </div>
  <div class="settings">
   <div class="mstat"><strong id="mobileResult"></strong><a href="#compare">比較に戻る ↑</a></div>
   <div class="row intro"><h2>釣り師を育てる</h2><span id="summary"></span></div>
   <div class="presets" role="group" aria-label="育成例">
    <button type="button" data-set="0">初期</button>
    <button type="button" data-set="1">中間</button>
    <button type="button" data-set="2">最大</button>
   </div>
   <div class="setting">
    <div class="row"><label for="distance">狙う距離</label><output for="distance"><span id="meters"></span> m</output></div>
    <input type="range" id="distance" min="20" max="60" step="1" value="60">
    <div class="row fine"><span>近場　20 m</span><span>沖　60 m</span></div>
   </div>
   <div class="setting">
    <div class="row"><label class="mini" for="catchCount"><svg aria-hidden="true"><use href="#b-skill"/></svg>累計釣果</label><output for="catchCount"><span id="total"></span> 尾</output></div>
    <input type="range" id="catchCount" min="0" max="24" step="1" value="12">
    <div class="row fine"><strong id="grade" class="accent"></strong><span id="next"></span></div>
    <div class="harbors" role="group" aria-label="港の景色が開く尾数に合わせる">
     <button type="button" data-catch="0"><span>0 尾</span>昼の港</button>
     <button type="button" data-catch="6"><span>6 尾</span>帰り船</button>
     <button type="button" data-catch="12"><span>12 尾</span>夕映え</button>
     <button type="button" data-catch="21"><span>21 尾</span>灯まつり</button>
    </div>
    <p id="uniform" aria-live="polite"></p>
   </div>
   <div class="setting">
    <div class="row"><span class="label" id="rodLabel">釣り竿</span><span class="fine">竿を替えても強化は維持</span></div>
    <div class="rods" role="group" aria-labelledby="rodLabel">
     <button type="button" data-rod="0"><svg aria-hidden="true"><use href="#b-basic"/></svg>初心者竿</button>
     <button type="button" data-rod="1"><svg aria-hidden="true"><use href="#b-carbon"/></svg>カーボン竿</button>
     <button type="button" data-rod="2"><svg aria-hidden="true"><use href="#b-premium"/></svg>高級竿</button>
    </div>
    <div class="rodLevel">
     <span id="rodLvLabel" class="label">竿 Lv</span>
     <div class="steps" role="group" aria-labelledby="rodLvLabel">
      <button type="button" data-level="1">1</button>
      <button type="button" data-level="2">2</button>
      <button type="button" data-level="3">3</button>
      <button type="button" data-level="4">4</button>
      <button type="button" data-level="5">5</button>
     </div>
    </div>
   </div>
   <div class="setting">
    <div class="row"><span class="label" id="accessoryLabel">アクセサリー</span><span class="fine">両方装備できる</span></div>
    <div class="items" role="group" aria-labelledby="accessoryLabel">
     <button type="button" id="cap"><svg aria-hidden="true"><use href="#b-cap"/></svg><span><em>帽子</em>潮風キャップ</span></button>
     <button type="button" id="bag"><svg aria-hidden="true"><use href="#b-bag"/></svg><span><em>バッグ</em>タックルバッグ</span></button>
    </div>
   </div>
  </div>
 </section>
 <p class="explain"><strong>円は着水の限界、点は計算例です。</strong> 初期と現在で、狙い・操作・乱数の順番をそろえた各32投を重ねています。初期と同じ条件では点が重なります。実際のプレイ記録ではありません。</p>
</div>
<section class="spec" id="spec">
 <div class="wrap">
  <div class="sectionTitle"><i>03</i><h2>ブレの決まり方</h2></div>
  <p class="lead">この試作では、狙う距離に対する着水範囲の直径の割合を「ブレ幅率」としています。表の右端は上で選んだ釣り師の値です。軽減分はすべて基準の17%から差し引きます。</p>
  <div class="rules">
   <div>
    <table aria-label="ブレ幅率の計算">
     <thead><tr><th scope="col">要素</th><th scope="col">調整案</th><th scope="col">現在</th></tr></thead>
     <tbody>
      <tr><th scope="row">基準</th><td>初心者竿 Lv1、小物なし</td><td>17%</td></tr>
      <tr><th scope="row">腕前</th><td>3尾ごとに1レベル上昇。Lv8で最大6ポイント軽減</td><td id="skillCut"></td></tr>
      <tr><th scope="row">竿</th><td>初心者竿は0、カーボン竿は2、高級竿は3ポイント軽減。竿のLvを上げるごとにさらに0.5ポイント軽減</td><td id="gearCut"></td></tr>
      <tr><th scope="row">小物</th><td>帽子とバッグは各1ポイント軽減</td><td id="itemCut"></td></tr>
     </tbody>
     <tfoot><tr><th scope="row">ブレ幅率</th><td>下限4%</td><td id="rate"></td></tr></tfoot>
    </table>
    <p class="printout" id="formula"></p>
    <p class="lead">計算には丸める前の値を使います。最大ブレの改善率は、初期のカーボン竿 Lv1と同じ距離で比べています。</p>
   </div>
   <div class="notes">
    <h3>前の景色でも釣るには</h3>
    <p>釣果が節目に届くと、港に戻ったときに新しい景色が開きます。「装備」の下段から、開いた景色を選び直せます。次の景色が開くかゲームを開き直すと、最新の景色に戻ります。景色は演出で、魚の種類や反応、ブレは変わりません。</p>
    <h3>どこまで腕で寄せられるか</h3>
    <p>狙いを決めて投げるとき、前後の目安が中央にとどまるのは約0.16秒です。左右も中央に合わせてその間に離すと、ブレは最大の36%以内に収まります。合図を外すほど手前や沖に外れやすくなります。自由投げにはこの円を適用しません。</p>
    <h3>測っているのは片側の距離</h3>
    <p>図の縦軸は前後の距離、横軸は同じ距離の円周に沿った左右のずれです。±はその平面で狙いから離れる最大距離を示します。手帖のずれは海上の直線距離なので、図の値とわずかに異なる場合があります。</p>
    <h3>試作で確かめたいこと</h3>
    <p>腕前と道具がブレに及ぼす効果は仮設定です。狙う距離と装備をそろえたとき、中央で離すことでどれだけ好投が増えるかを手帖で確かめられます。試遊版では装備と竿のレベルを自由に選べます。</p>
   </div>
  </div>
 </div>
</section>
</main>
<footer><div class="wrap"><span>AINAN　/　フェーズ 1　試作 14</span><a href="#top">先頭へ ↑</a></div></footer>
<dialog id="viewer" aria-labelledby="caption">
 <div class="dialogBar"><button id="prev" type="button" aria-label="前の画面">‹</button><div id="caption" aria-live="polite"></div><button id="forward" type="button" aria-label="次の画面">›</button><button type="button" id="close" aria-label="閉じる" autofocus>×</button></div>
 <img id="large" alt="">
</dialog>
<script>
@GROWTH@
@SOUND@
@BITES@
;(()=>{
'use strict'
const {PI:pi,cos,sin}=Math,cap=(value,a=0,b=1)=>Math.min(b,Math.max(a,value))
@AIM@
const by=id=>document.getElementById(id), all=selector=>[...document.querySelectorAll(selector)]
const out=(id,text)=>{by(id).textContent=text}
const active=(node,flag)=>node.setAttribute('aria-pressed',String(flag))
// Remove only the silence before the first tap. Preserve in-game intervals
// and cancel a pending AudioContext unlock when the comparison changes.
if(by('listen')){
 const nibble=by('nibbleImage'),take=by('takeImage'),tip=by('listenHelp')
 const photos={tai:[nibble.src,by('step-bite').querySelector('img').src],aji:[nibble.dataset.aji,take.dataset.aji],saba:[nibble.dataset.saba,take.dataset.saba]}
 const cues={saba:['サバ','左右へ2回','急に反転する'],aji:['アジ','小さく3回つつく','横へ走る'],tai:['マダイ','ゆっくり1回沈む','深く引き込む']}
 let ctx,voice,fish,request=0
 const cancel=()=>{
  request++
  if(voice){voice.stop();voice=null}
  for(const b of [by('listenNibble'),by('listenHit')])b.classList.remove('playing')
 }
 const options=all('[data-bite]')
 const choose=id=>{
  cancel()
  fish=id
  for(const b of options)active(b,b.dataset.bite===id)
  const [label,early,full]=cues[id]
  nibble.src=photos[id][0];take.src=photos[id][1]
  nibble.alt=label+'のウキに赤が残る';take.alt=label+'が引き、赤い先が消える'
  out('nibbleLabel',early);out('takeLabel',full)
  tip.textContent='写真を押すとゲームと同じ音が鳴ります。'
 }
 options.forEach(b=>b.onclick=()=>choose(b.dataset.bite))
 choose('tai')
 const listen=async early=>{
  cancel()
  const pending=request
  try{
   if(!ctx)ctx=new AudioContext()
   if(ctx.state!=='running')await ctx.resume()
   if(pending!==request)return
   const profile=Bites[fish]
   const events=early?profile.taps:[{ms:0,slot:profile.hitSlot}]
   const clips=events.map(({ms,slot})=>({
    offset:Math.round((ms-events[0].ms)*sounds.rate/1000),
    samples:sounds.render(early?'nibble':'hit',slot)
   }))
   const n=Math.max(...clips.map(c=>c.offset+c.samples.length))
   const b=ctx.createBuffer(1,n,sounds.rate)
   for(const clip of clips)b.getChannelData(0).set(clip.samples,clip.offset)
   const control=by(early?'listenNibble':'listenHit')
   voice=ctx.createBufferSource()
   voice.onended=()=>{if(pending===request){voice=null;control.classList.remove('playing')}}
   voice.buffer=b;voice.connect(ctx.destination);voice.start()
   control.classList.add('playing')
   const before=fish==='saba'?'左右に2回引いても、赤が見えていれば待ちます。':fish==='aji'?'小さく3回つつく間は待ちます。':'ゆっくり沈んで戻る間は待ちます。'
   tip.textContent=early?before:'赤い先が消えたら、水面をタップ。'
  }catch{if(pending===request)tip.textContent='音が再生できません。赤い先が消えたら水面をタップ。'}
 }
 by('listenNibble').onclick=()=>listen(true)
 by('listenHit').onclick=()=>listen(false)
}
const presets=[
 {count:0,rod:1,level:1,cap:false,bag:false},
 {count:12,rod:1,level:3,cap:true,bag:false},
 {count:21,rod:2,level:5,cap:true,bag:true}
]
let kit=Growth.fresh(),centered=false
const milestones=all('[data-catch]')
const outfits=['オレンジの上着','白い縁と水色のフード','青いジャケット','濃い藍色の上着に金の魚の刺繍']
const SCALE=29, N=32
const ticks=[]
for(let i=-7;i<=7;i++){
 if(i===0)continue
 const length=i%2?3:5
 ticks.push('M'+(i*SCALE)+' -'+length+'v'+length*2)
 if(Math.abs(i)<=5)ticks.push('M-'+length+' '+(i*SCALE)+'h'+length*2)
}
by('ticks').setAttribute('d',ticks.join(' '))
// Repeat the same input sequence and random draws for both kits, including after each edit.
const sequence=(()=>{
 let seed=7151
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 return Array.from({length:N},()=>[rnd()*1000,(rnd()*2-1)*18,rnd(),rnd()])
})()
const dots=['Base','Now'].map((group,idx)=>Array.from({length:N},()=>{
 const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
 dot.setAttribute('r',idx?'3.75':'4.25')
 by('points'+group).appendChild(dot)
 return dot
}))
function draw(base,current,d){
 const get=s=>centered?s.perfect:s.radius
 by("buoy").setAttribute("transform","scale("+Math.min(1,get(current)*SCALE/35)+")")
 ;[base,current].forEach((s,i)=>{
  by(i?'ringNow':'ringBase').setAttribute('r',get(s)*SCALE)
  sequence.forEach(([age,x,r,t],j)=>{
   const values=[r,t]
   const landing=Aim6.sample(Aim6.select(d,0,s.rate),centered?500:age,centered?0:x,()=>values.shift())
   const dot=dots[i][j]
   dot.setAttribute('cx',landing.theta*d*SCALE)
   dot.setAttribute('cy',(d-landing.d)*SCALE)
   dot.setAttribute('r',Math.min(i?3.75:4.25,Math.max(1.05,get(s)*SCALE*.095)))
  })
 })
}
const pm=num=>'±'+num.toFixed(2),dec=n=>String(+n.toFixed(2))
function render(){
 const d=+by('distance').value,c=+by('catchCount').value
 const a=Growth.stats(0,Growth.fresh(),d),b=Growth.stats(c,kit,d)
 const ri=kit.rod,lv=kit.levels[ri]
 const gain=(1-b.radius/a.radius)*100
 const name=presets.findIndex(p=>p.count===c&&p.rod===ri&&p.level===lv&&p.cap===kit.cap&&p.bag===kit.bag)
 all('[data-set]').forEach((e,i)=>active(e,i===name))
 all('[data-rod]').forEach((e,i)=>active(e,i===ri))
 all('[data-level]').forEach(e=>active(e,+e.dataset.level===lv))
 active(by('cap'),kit.cap)
 active(by('bag'),kit.bag)
 active(by('mixed'),!centered)
 active(by('center'),centered)
 out('summary',name<0?'自分で調整':['初期の装備','育成の途中','精度の上限'][name])
 out('meters',d)
 out('total',c)
 out('grade','Lv'+b.level+'　'+b.rank)
 const stage=milestones.filter(e=>c>=+e.dataset.catch).length-1
 milestones.forEach((e,i)=>active(e,i===stage))
 out('uniform',outfits[stage])
 out('next',b.next?'次のLvまで '+b.next+' 尾':'腕前の効果は最大')
 for(const e of [by('distance'),by('catchCount')]){
  e.style.setProperty('--pos',100*(+e.value-e.min)/(+e.max-e.min)+'%')
 }
 by('distance').setAttribute('aria-valuetext',d+'メートル')
 by('catchCount').setAttribute('aria-valuetext',c+'尾　レベル'+b.level+'　'+b.rank)
 const key=centered?'perfect':'radius',other=centered?'radius':'perfect'
 out('condition',centered?'中央で離したとき':'狙いからの最大ブレ')
 out('before',pm(a[key]))
 out('after',pm(b[key]))
 out('mobileResult',d+' m先　'+(centered?'中央 ':'最大 ')+pm(b[key])+' m')
 out('otherMode',centered?'最大ブレ':'中央で離すと')
 out('alternate',pm(a[other])+' m → '+pm(b[other])+' m')
 out('gain',Math.abs(gain)<.01?'初期と同じ':dec(+Math.abs(gain).toFixed(1))+'%'+(gain<0?' 拡大':' 縮小'))
 by('gain').className=gain<-.01?'worse':gain>.01?'':'even'
 out('seaLabel',d+' m')
 out('mapdesc',d+'メートル先の狙いから最大で初期は'+pm(a[key])+'メートル、現在は'+pm(b[key])+'メートル。白は初期、金は現在。各32投の計算例。')
 draw(a,b,d)
 for(const key of ['skillCut','gearCut','itemCut'])out(key,(b[key]>0?'−':'')+dec(b[key]*100)+' pt')
 out('rate',dec(b.rate*100)+'%')
 out('formula',d+' m × '+dec(b.rate*100)+'% ÷ 2 ≈ '+b.radius.toFixed(2)+' m（最大ブレ）')
}
function selectPreset(i){
 const p=presets[i]
 by('catchCount').value=p.count
 kit={...Growth.fresh(),rod:p.rod,cap:p.cap,bag:p.bag}
 kit.levels[p.rod]=p.level
 render()
}
all('[data-set]').forEach(e=>e.onclick=()=>selectPreset(+e.dataset.set))
milestones.forEach(e=>e.onclick=()=>{by('catchCount').value=e.dataset.catch;render()})
all('[data-rod]').forEach(e=>e.onclick=()=>{kit.rod=+e.dataset.rod;render()})
all('[data-level]').forEach(e=>e.onclick=()=>{kit.levels[kit.rod]=+e.dataset.level;render()})
for(const field of ['cap','bag'])by(field).onclick=()=>{kit[field]=!kit[field];render()}
for(const field of ['mixed','center'])by(field).onclick=()=>{centered=field==='center';render()}
by('distance').oninput=by('catchCount').oninput=render
selectPreset(1)
const shots=all('.shot'),viewer=by('viewer')
const topics=all('.focusTabs button')
function focusScene(scene){
 const idx=shots.findIndex(shot=>shot.dataset.scene===scene)
 const image=shots[idx].querySelector('img')
 by('focusImage').src=image.src
 by('focusImage').alt=image.alt
 by('featured').setAttribute('aria-label',image.alt+'を拡大')
 by('featured').onclick=()=>showPhoto(idx)
 topics.forEach(node=>{
  const chosen=node.dataset.focus===scene
  active(node,chosen)
  by('note-'+node.dataset.focus).hidden=!chosen
 })
}
topics.forEach(node=>node.onclick=()=>focusScene(node.dataset.focus))
focusScene('journal')
let photoIndex=0
function showPhoto(n){
 photoIndex=(n+shots.length)%shots.length
 const src=shots[photoIndex].querySelector('img')
 by('large').src=src.src
 by('large').alt=src.alt
 out('caption',(photoIndex+1)+' / '+shots.length+'　'+src.alt)
 if(!viewer.open)viewer.showModal()
}
shots.forEach((e,i)=>e.onclick=()=>showPhoto(i))
by('prev').onclick=()=>showPhoto(photoIndex-1)
by('forward').onclick=()=>showPhoto(photoIndex+1)
by('close').onclick=()=>viewer.close()
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft')showPhoto(photoIndex-1)
 if(e.key==='ArrowRight')showPhoto(photoIndex+1)
})
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
const sticky=document.querySelector('.mstat'),form=document.querySelector('.settings')
function pin(){
 const r=form.getBoundingClientRect()
 sticky.classList.toggle('pinned',r.top<=0&&r.bottom>48)
}
window.addEventListener('scroll',pin,{passive:true})
window.addEventListener('resize',pin)
pin()
})()
</script>
</body>
</html>'''

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--screens', type=Path, default=BASE/'qa')
    parser.add_argument('--preview', action='store_true')
    parser.add_argument('--stdout', action='store_true')
    parser.add_argument('-o','--output', type=Path, default=BASE/'AINAN-Channel-Design.html')
    opts = parser.parse_args()
    doc = build(opts.screens, opts.preview)
    if opts.stdout:
        sys.stdout.write(doc)
    else:
        opts.output.write_text(doc, encoding='utf-8')
        print(opts.output)
