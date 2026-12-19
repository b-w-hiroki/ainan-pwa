"""Embed the read-only timing probe in an isolated copy of a portable build."""
import argparse
from pathlib import Path

cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('source', type=Path)
cli.add_argument('mode', choices=['start', 'wait', 'calls'])
cli.add_argument('out', type=Path)
args = cli.parse_args()
page = args.source.read_text(encoding='utf-8')
if page.count('<script>') != 1 or 'data:image/' not in page:
    cli.error('Use a single-file Channel game.')
probe = (Path(__file__).parent / 'probe.js').read_text(encoding='utf-8')
probe = probe.replace('__MODE__', args.mode).replace('__DURATION__', '2000')
with args.out.open('x', encoding='utf-8', newline='') as out:
    out.write(page.replace('<script>', f'<script>{probe}</script>\n<script>', 1))
