#!/usr/bin/env python3
"""Faster pages (25 Dec 2026). Run it on page files after editing them:

    python3 tools-perf.py                 every live page file (see FILES)
    python3 tools-perf.py camping-layout/duxford.html ...

Two changes, both only in the page's HTML (never inside <script> or <style>, so no code changes):

1. Photos load as the visitor scrolls: every <img> without a loading setting gets
   loading="lazy" decoding="async", except the first two on the page (the logo and the top photo,
   which should show straight away).
2. Google maps load when they are shown: a map written into the page with src="https://...google.../maps..."
   gets data-src instead, and a small loader (script#ukag-lazy-maps) sets the real address once the map
   is on screen. A map in a closed section or tab costs nothing until it is opened, and scripts that move
   sections around no longer make every map load again. On the live site search/page-tidy.js does the
   same inside the guide.

Running it twice changes nothing the second time.
"""
import glob
import re
import sys

FILES = (glob.glob('*.html') + glob.glob('camping-layout/*.html') + glob.glob('train-routes/*.html')
         + glob.glob('road-routes/*.html') + glob.glob('bus-routes/*.html')
         + glob.glob('big-guide-to-riat/**/*.html', recursive=True) + glob.glob('riat-camping/*.html')
         + glob.glob('traders/*.html'))

KEEP_EAGER = 2
BLOCK = re.compile(r'(<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>|<!--.*?-->)', re.S | re.I)
IMG = re.compile(r'<img\b[^>]*>', re.I)
MAP_IFRAME = re.compile(r'<iframe\b[^>]*\ssrc="https://(?:www\.|maps\.)?google\.[a-z.]+/maps[^"]*"[^>]*>', re.I)

LOADER = ('<script id="ukag-lazy-maps">/* Maps load when they come into view (tools-perf.py, 25 Dec 2026). '
          'Sections that scripts rebuild or move are picked up again. */'
          '(function(){var io;function go(f){if(f.hasAttribute("data-src")){f.src=f.getAttribute("data-src");f.removeAttribute("data-src");}}'
          'function run(){var fs=document.querySelectorAll("iframe[data-src]");if(!fs.length)return;'
          'if(!("IntersectionObserver" in window)){[].forEach.call(fs,go);return;}'
          'io=io||new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.boundingClientRect.height>0){go(e.target);io.unobserve(e.target);}});},{rootMargin:"400px 0px"});'
          '[].forEach.call(fs,function(f){if(!f.__lm){f.__lm=1;io.observe(f);}});}'
          'var t;function later(){clearTimeout(t);t=setTimeout(run,100);}'
          'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();'
          'new MutationObserver(later).observe(document.documentElement,{childList:true,subtree:true});})();</script>')
OLD_LOADER = re.compile(r'<script id="ukag-lazy-maps">.*?</script>', re.S)


def fix(text):
    parts = BLOCK.split(text)
    seen = 0
    maps = 0
    for i in range(0, len(parts), 2):          # even parts are page HTML, odd parts scripts/styles/comments
        def img(m):
            nonlocal seen
            tag = m.group(0)
            seen += 1
            if seen <= KEEP_EAGER or re.search(r'\sloading\s*=', tag, re.I):
                return tag
            add = ' loading="lazy"' + ('' if re.search(r'\sdecoding\s*=', tag, re.I) else ' decoding="async"')
            return tag[:4] + add + tag[4:]

        def frame(m):
            nonlocal maps
            maps += 1
            return re.sub(r'\ssrc="', ' data-src="', m.group(0), count=1)

        parts[i] = MAP_IFRAME.sub(frame, IMG.sub(img, parts[i]))
    out = OLD_LOADER.sub(lambda m: LOADER, ''.join(parts))
    parts = BLOCK.split(out)
    if 'ukag-lazy-maps' not in out and re.search(r'<iframe\b[^>]*\sdata-src="https://(?:www\.|maps\.)?google\.', out, re.I):
        # before the last </body> that is page HTML (never one inside a script's text)
        for i in range(len(parts) - 1, -1, -1):
            k = parts[i].lower().rfind('</body>') if i % 2 == 0 else -1
            if k > -1:
                parts[i] = parts[i][:k] + LOADER + '\n' + parts[i][k:]
                break
        else:
            parts.append('\n' + LOADER + '\n')
        out = ''.join(parts)
    return out


def main():
    files = sys.argv[1:] or FILES
    changed = 0
    for f in sorted(set(files)):
        if '/backups/' in f or f.startswith('backups/'):
            continue
        s = open(f, encoding='utf8').read()
        t = fix(s)
        if t != s:
            open(f, 'w', encoding='utf8').write(t)
            changed += 1
    print(changed, 'of', len(set(files)), 'files changed')


if __name__ == '__main__':
    main()
