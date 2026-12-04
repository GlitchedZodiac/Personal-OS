"""Static checks for the watch canvas boards in ./watch. ASCII output only.

Usage: python -I check-boards.py [File.dc.html ...]   (no args = every board)
Exit code 1 when any board has a problem. The script check needs Node.

Watch only: the 24 px floor is the watch's legibility floor at twice size.
The phone boards may use smaller text.
"""
import os
import re
import subprocess
import sys
import tempfile
from html.parser import HTMLParser

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'watch')
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr',
        'circle', 'rect', 'path', 'line', 'ellipse', 'polygon', 'polyline', 'use', 'stop', 'animate',
        'animatetransform', 'animatemotion', 'set', 'feGaussianBlur'.lower(), 'feoffset', 'feblend',
        'fecolormatrix', 'feflood', 'fecomposite', 'femergenode', 'image'}
SVG_VOIDISH = {'circle', 'rect', 'path', 'line', 'ellipse', 'polygon', 'polyline', 'use', 'stop', 'animate',
               'animatetransform', 'animatemotion', 'set', 'image'}


class Walker(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.problems = []
        self.in_a = 0

    def handle_starttag(self, tag, attrs):
        if tag in ('meta', 'link', 'br', 'img', 'input', 'hr'):
            return
        if tag == 'a':
            if self.in_a:
                self.problems.append('nested <a> at line %d' % self.getpos()[0])
            self.in_a += 1
        if tag == 'button' and self.in_a:
            self.problems.append('<button> inside <a> at line %d (it swallows the click)' % self.getpos()[0])
        if tag == 'a' and any(t == 'button' for t in self.stack):
            self.problems.append('<a> inside <button> at line %d' % self.getpos()[0])
        self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        return

    def handle_endtag(self, tag):
        if tag in ('meta', 'link', 'br', 'img', 'input', 'hr'):
            return
        # pop to the matching tag; anything skipped that is not svg-voidish is a problem
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                skipped = self.stack[i + 1:]
                for t, ln in skipped:
                    if t not in SVG_VOIDISH:
                        self.problems.append('<%s> opened at line %d is never closed' % (t, ln))
                del self.stack[i:]
                if tag == 'a':
                    self.in_a -= 1
                return
        self.problems.append('</%s> at line %d closes nothing' % (tag, self.getpos()[0]))


def check(name):
    out = []
    path = os.path.join(ROOT, name)
    try:
        src = open(path, encoding='utf-8').read()
    except OSError:
        return ['file missing']
    m = re.search(r'<x-dc>(.*?)</x-dc>', src, re.S)
    if not m:
        return ['no <x-dc> template']
    tpl = m.group(1)
    sm = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S)
    script = sm.group(1) if sm else ''
    if not sm:
        out.append('no x-dc script')

    # 1. holes
    for hole in sorted(set(re.findall(r'\{\{(.*?)\}\}', tpl, re.S))):
        h = hole.strip()
        if not re.fullmatch(r'[A-Za-z_$][\w$]*(\.[\w$]+)*', h):
            out.append('hole is not a plain lookup: {{ %s }}' % h[:40])
            continue
        root = h.split('.')[0]
        if not re.search(r'(?<![\w$.])' + re.escape(root) + r'\s*[:,}\n]', script):
            # sc-for "as" names are fine
            if not re.search(r'as="' + re.escape(root) + '"', tpl):
                out.append('hole {{ %s }} has no value in renderVals' % h)

    # 2. imports and links
    for imp in set(re.findall(r'<dc-import[^>]*\bname="([^"]+)"', tpl)):
        if not os.path.exists(os.path.join(ROOT, imp + '.dc.html')):
            out.append('dc-import of a missing board: %s' % imp)
    for ref in set(re.findall(r'href="([^"{#]+\.dc\.html)"', tpl)) | set(re.findall(r"'([A-Za-z0-9]+\.dc\.html)'", script)):
        if not os.path.exists(os.path.join(ROOT, ref)):
            out.append('link to a missing board: %s' % ref)

    # 3. smallest text
    for size in re.findall(r'font-size:\s*([\d.]+)px', src):
        if float(size) < 24:
            out.append('font-size below 24px: %spx' % size)
    for size in re.findall(r'font-size="([\d.]+)"', src):
        if float(size) < 24:
            out.append('svg font-size below 24: %s' % size)
    for size in set(re.findall(r"fontSize:\s*'?([\d.]+)", script)):
        if float(size) < 24:
            out.append('script fontSize below 24: %s' % size)

    # 4. structure
    w = Walker()
    try:
        w.feed(tpl)
        w.close()
    except Exception as e:  # pragma: no cover
        out.append('template did not parse: %s' % str(e)[:80])
    out.extend(w.problems)
    for t, ln in w.stack:
        if t not in SVG_VOIDISH and t not in ('helmet', 'style'):
            out.append('<%s> opened at line %d is never closed' % (t, ln))

    # 5. script syntax
    if script.strip():
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
            f.write('class DCLogic {}\n' + script)
            tmp = f.name
        try:
            r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if r.returncode != 0:
                msg = [l for l in r.stderr.splitlines() if l.strip()]
                out.append('script syntax: ' + ' | '.join(msg[1:5])[:200].encode('ascii', 'replace').decode('ascii'))
        finally:
            os.unlink(tmp)
        if 'Component extends DCLogic' not in script:
            out.append('script has no "class Component extends DCLogic"')

    # 6. kit sanity: a board that listens must name itself
    dm = re.search(r"h\.dest !== '([^']+)'", script)
    if dm and dm.group(1) != name:
        out.append('arrive() listens for %s but the file is %s' % (dm.group(1), name))
    if 'pitaya.hand' in script and 'onClick' not in tpl and 'landed' not in script:
        out.append('script has the hand-off kit but nothing uses it')

    # 7. non-ASCII punctuation that he asked to avoid is fine; but flag em dashes in visible copy
    return [o.encode('ascii', 'replace').decode('ascii') for o in out]


def main():
    names = sys.argv[1:] or sorted(n for n in os.listdir(ROOT) if n.endswith('.dc.html'))
    bad = 0
    for n in names:
        probs = check(n)
        if probs:
            bad += 1
            print('FAIL %s' % n)
            for p in probs:
                print('   - %s' % p)
    print('%d boards checked, %d with problems' % (len(names), bad))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
