"""Check the playable builds and optionally archive a new, never-overwritten HTML.

Run after build.py. For a verified archive, pass the SHA-256 of the candidate
actually played, for example: python qa/check-playable.py --played HEX --out PATH
"""
import argparse
import base64
import hashlib
from pathlib import Path
import re
import runpy
import subprocess
import sys

BASE = Path(__file__).resolve().parent.parent


def check():
    subprocess.run([sys.executable, 'build.py', '--check'], cwd=BASE, check=True)
    build = runpy.run_path(str(BASE / 'build.py'))
    game = (BASE / 'AINAN-Channel.html').read_bytes()
    if game != build['game'](True).encode('utf-8'):
        raise SystemExit('Stale standalone page. Run build.py, then repeat the browser check.')
    encoded = re.findall(rb'data:image/[^;]+;base64,([A-Za-z0-9+/=]+)', game)
    actual = sorted(base64.b64decode(v, validate=True) for v in encoded)
    expected = sorted((BASE / 'assets' / v).read_bytes() for v in build['ART'])
    if actual != expected:
        raise SystemExit('Embedded artwork does not match the game manifest.')
    for test in sorted(BASE.glob('test*.cjs')):
        subprocess.run(['node', test.name], cwd=BASE, check=True)
    return game


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, help='new versioned HTML outside this folder')
    parser.add_argument('--played', help='SHA-256 of the browser-tested standalone page')
    args = parser.parse_args()
    if (args.out is None) != (args.played is None):
        parser.error('Use --played and --out together.')
    if args.out:
        dest = args.out.resolve()
        if dest.suffix.lower() != '.html' or BASE in dest.parents or dest.exists():
            parser.error('Choose a new external HTML filename. Existing builds are preserved.')
    game = check()
    digest = hashlib.sha256(game).hexdigest()
    print('Standalone SHA-256', digest)
    if args.out:
        if args.played != digest:
            raise SystemExit('The playable has changed since the browser run.')
        with dest.open('xb') as saved:
            saved.write(game)
        print('Archived', dest.name)


if __name__ == '__main__':
    main()
