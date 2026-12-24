"""Assemble isolated browser fixtures, never changing the playable pages."""
import argparse
from pathlib import Path
import shutil
import uuid

BASE = Path(__file__).resolve().parent.parent
VIEWS = [(390, 844), (844, 390), (932, 430), (320, 480), (360, 640), (430, 932), (568, 320), (1280, 800)]
STANDALONE = ('conditions-test', 'layers-test', 'return-test', 'gesture-test', 'fight-practice-test', 'escape-test',
              'landing-test', 'practice-test', 'strike-test', 'focus-test', 'appearance-test')
TESTS = STANDALONE + ('survey-test', 'pageqa', 'log-test', 'extra', 'book-test', 'reload')
MEMORY = """const memory=new Map(); const localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
"""


def prepare(out):
    if out == BASE or BASE in out.parents:
        raise ValueError('Choose a new folder outside the prototype.')
    out.mkdir(parents=True, exist_ok=False)
    for folder in ('assets', 'assets/lite', 'qa'):
        dest = out / folder
        dest.mkdir()
        for src in (BASE / folder).iterdir():
            if src.suffix in ('.jpg', '.png', '.webp'):
                shutil.copyfile(src, dest / src.name)
    for test in TESTS:
        doc = 'guide.html' if test == 'book-test' else 'AINAN-Channel.html' if test in STANDALONE else 'index.html'
        page = (BASE / doc).read_text(encoding='utf-8')
        if page.count('<script>') != 1 or page.count('</script>') != 1:
            raise ValueError('Check script injection for ' + doc)
        if test == 'reload':
            if 'ainan.v8.journal' not in page:
                raise ValueError('No journal key found')
            page = page.replace('ainan.v8.journal', 'test.ainan.' + str(uuid.uuid4()))
        elif test != 'book-test':
            page = page.replace('<script>', '<script>' + MEMORY, 1)
        script = (BASE / 'qa' / (test + '.js')).read_text(encoding='utf-8')
        if test not in ('book-test', 'reload', 'layers-test'):
            # Time-compressed fixtures jump directly to scenes that normally
            # have seconds of lead time. Prime their artwork after the real boot.
            script = ('\nwindow.paused=true;\n'
                      'Promise.all(Object.keys(assetData).map(loadArt)).then(ok=>{\n'
                      ' if(ok.includes(false))throw Error("fixture artwork")\n'
                      + script + '\n})')
        page = page.replace('</script>', '\n' + script + '\n</script>')
        (out / (test + '.html')).write_text(page, encoding='utf-8')
    # Simulate a short phone in landscape, including a home indicator.
    short = (BASE / 'index.html').read_text(encoding='utf-8')
    for side, n in [('left', 44), ('right', 44), ('bottom', 21), ('top', 0)]:
        short = short.replace('env(safe-area-inset-' + side + ')', str(n) + 'px')
    script = (BASE / 'qa' / 'insets-test.js').read_text(encoding='utf-8')
    short = short.replace('<script>', '<script>' + MEMORY, 1)
    (out / 'insets-test.html').write_text(short.replace('</script>', '\n' + script + '\n</script>'), encoding='utf-8')
    return [(t, w, h) for w, h in VIEWS for t in TESTS if t != 'reload' or w == 390] + [
        ('insets-test', 844, 270)]


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('out', type=Path, help='A new directory outside the prototype')
    for name, width, height in prepare(cli.parse_args().out.resolve()):
        print(name + '.html', width, height)
