"""Build local, double-clickable previews and self-contained HTML for sharing."""
import argparse
import base64
from pathlib import Path
import re
import runpy

BASE = Path(__file__).resolve().parent
RULES = ('fish.js', 'cast.js', 'fishInterest.js', 'battle.js',
         'installVerticalSliceAgency.js', 'variant.mjs')
DRAW = ('environment19.js', 'camera.js', 'loading.js', 'layers.js', 'pier.js', 'growth.js', 'journal-data.js', 'aim.js',
        'spots.js', 'bites.js', 'lure13.js', 'fight13.js', 'sound5.js', 'harbor.js', 'wardrobe.js', 'motion.js', 'fish5.js', 'water16.js', 'draw.js', 'scout.js',
        'gear.js', 'channel.js', 'practice.js', 'focus.js', 'gesture.js', 'escape.js', 'return.js')
# PNG derivatives are verified lossless. Existing WebPs are used byte for byte.
POSES = ('CastMid', 'Windup', 'Release', 'Idle', 'FightMid', 'SadSlump')
ART = tuple('lite/' + k + '.webp' for k in POSES + ('catchSheet',)) + (
    'bay.webp', 'sunset.webp', 'aerial.webp', 'saba.webp', 'beacon.webp',
    'beaconDusk.webp', 'portrait.webp', 'sabaPortrait.webp', 'masters.webp')


def read(path):
    return (BASE / path).read_text(encoding='utf-8')


def image(name, standalone):
    path = BASE / 'assets' / name
    if not standalone:
        return path.relative_to(BASE).as_posix()
    payload = base64.b64encode(path.read_bytes()).decode('ascii')
    return f'data:image/{path.suffix[1:]};base64,{payload}'


def game(standalone):
    # Keep v8's original module separators for reproducible single-file builds.
    rules = [read('rules/' + p) for p in RULES]
    logic = rules[0] + '\n' + '\n\n'.join(rules[1:])
    logic += '\n' + read('play.js').replace('///METHODS', read('rules/methods.js'))
    logic = re.sub('^import .*', '', logic, flags=re.M).replace('export ', '')
    entries, packs = [], []
    for path in ART:
        key = Path(path).stem
        src = image(path, standalone)
        if standalone and key not in ('Idle', 'bay', 'sunset', 'CastMid', 'Windup', 'Release'):
            packs.append(f'<template id="pack-{key}">{src}</template>')
            src = ''
        entries.append(f"{key}:'{src}'")
    art = ','.join(entries)
    parts = {
        'scoutCss': read('scout.css') + read('gear.css') + read('channel.css') + read('focus.css')
                    + read('gesture.css') + read('drill.css') + read('return.css'),
        'menu': read('menu.html'),
        'scoutHtml': read('scout.html'),
        'badges': read('badges.html') + read('specimens.html'),
        'gearHtml': read('gear.html') + read('journal.html'),
        'logic': logic,
        'draw': '\n'.join(read(p) for p in DRAW),
        'ui': read('ui.js').replace('@assets@', art),
    }
    page = read('page.html')
    for key, value in parts.items():
        page = page.replace(f'@{key}@', value)
    return page.replace('@packs@', '\n'.join(packs))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify tracked previews without writing')
    args = parser.parse_args()
    guide = runpy.run_path(str(BASE / 'build-guide.py'))['build']
    previews = {
        'index.html': game(False),
        'guide.html': re.sub(r' +$', '', guide(BASE / 'qa', standalone=False), flags=re.M),
    }
    if args.check:
        missing = [p for p in ART if not (BASE / 'assets' / p).is_file()]
        stale = [p for p, html in previews.items() if not (BASE / p).exists() or read(p) != html]
        if missing or stale:
            raise SystemExit('Missing assets or stale previews: ' + ', '.join(missing + stale))
        print('Previews up to date')
        return
    previews['AINAN-Channel.html'] = game(True)
    previews['AINAN-Channel-Design.html'] = guide(BASE / 'qa')
    for name, html in previews.items():
        (BASE / name).write_bytes(html.encode('utf-8'))
        print(name)


if __name__ == '__main__':
    main()
