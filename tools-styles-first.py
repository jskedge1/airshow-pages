"""Gather every <style> block of a page at the top, in the <head>, keeping the order.

Why: a feature page is one big file. A browser draws the page while the file is still arriving,
so any styling that sits low in the file is missing for the first few seconds and icons are drawn
huge and black. With all the styling in the head, the page is drawn correctly from the first paint.
The order of the blocks is kept, so the finished page looks exactly the same.

    python3 tools-styles-first.py camping-layout/duxford.html [more pages]
"""
import sys, pathlib
from html.parser import HTMLParser

HEAD_TAGS = {'html', 'head', 'meta', 'link', 'title', 'script', 'style', 'base', 'noscript', 'template'}

class Finder(HTMLParser):
    """Finds real <style> elements (not text inside scripts) and checks the first one is in the head."""
    def __init__(self, text):
        super().__init__(convert_charrefs=False)
        self.text = text
        self.starts = [0]
        for line in text.split('\n'):
            self.starts.append(self.starts[-1] + len(line) + 1)
        self.open = None
        self.inert = 0            # depth inside <template>, whose contents are not part of the page
        self.blocks = []          # (start, end) of each <style>...</style>
        self.content_before = None  # first page content tag seen before any <style>
        self.feed(text)
    def off(self):
        line, col = self.getpos()
        return self.starts[line - 1] + col
    def handle_starttag(self, tag, attrs):
        if tag == 'template':
            self.inert += 1
        if tag == 'style' and self.open is None and not self.inert:
            self.open = self.off()
        elif not self.blocks and self.open is None and tag not in HEAD_TAGS and self.content_before is None:
            self.content_before = tag
    def handle_endtag(self, tag):
        if tag == 'style' and self.open is not None:
            end = self.text.index('>', self.off()) + 1
            self.blocks.append((self.open, end))
            self.open = None
        elif tag == 'template' and self.inert:
            self.inert -= 1

def styles_first(h):
    """All style blocks are gathered, in order, where the first one sits (in the head)."""
    f = Finder(h)
    if len(f.blocks) < 2 or f.content_before:
        return h, 0
    first = f.blocks[0][0]
    gathered = '\n'.join(h[a:b] for a, b in f.blocks) + '\n'
    if h[first:f.blocks[-1][1]].strip() == gathered.strip():
        return h, 0     # already together
    out, pos = [], 0
    for a, b in f.blocks:
        out.append(h[pos:a]); pos = b
    out.append(h[pos:])
    rest = ''.join(out)
    return rest[:first] + gathered + rest[first:], len(f.blocks)

if __name__ == '__main__':
    for p in sys.argv[1:]:
        f = pathlib.Path(p)
        h, n = styles_first(f.read_text(encoding='utf8'))
        if n:
            f.write_text(h, encoding='utf8')
        print(p, 'moved', n, 'style blocks')
