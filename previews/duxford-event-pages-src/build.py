#!/usr/bin/env python3
"""Builds the preview of the redesigned show pages from the live page.

    python3 previews/duxford-event-pages-src/build.py            Duxford
    python3 previews/duxford-event-pages-src/build.py eastbourne  another show, from show_eastbourne.py

Reads the live page named in show.py (never writes to it), keeps every section and tool in it, and puts them inside
the new page layout. Content is moved, not retyped. It will only write to previews/duxford-event-pages.html."""
import base64, datetime, html, json, math, os, re, subprocess, sys, tempfile

sys.dont_write_bytecode = True

import importlib
NAME = next((a for a in sys.argv[1:] if a.isalpha()), 'duxford')
S = importlib.import_module('show' if NAME == 'duxford' else 'show_' + NAME)
DUX = NAME == 'duxford'

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
# WIX=1 makes the version that goes inside Wix: no stand in header, and full addresses for the pictures kept beside this script
WIX = bool(os.environ.get('WIX'))
if WIX:
    S.SITE_HEADER = False
    S.OUTPUT = S.OUTPUT.replace('.html', '-wix.html')
OUT = os.path.join(ROOT, S.OUTPUT)
ALLOWED = [os.path.join(ROOT, 'previews', n) for n in (NAME + '-event-pages.html', NAME + '-event-pages-wix.html')]
# a link standing in for the preview could point at the live page, so that is refused too
if os.path.normpath(OUT) not in ALLOWED or os.path.islink(OUT) or os.path.realpath(OUT) == os.path.realpath(os.path.join(ROOT, S.SOURCE)):
    raise SystemExit('Refusing to write to %s. This builder only writes the preview.' % OUT)


def read(*p):
    with open(os.path.join(*p), encoding='utf-8', newline='') as f:
        return f.read()


import photo_rules
photo_rules.apply(S, NAME)
src = read(ROOT, S.SOURCE)
page = src

# ---------- wording changes, each one must be found ----------
# the last way home board left out services like "Last 12 to Brighton" and "Last bus from IWM Duxford". The live pages still do
S.REPLACEMENTS = S.REPLACEMENTS + [
    ("|| /^last\\b.* from /i.test(sv)) return;", "|| (/^last\\b.* from /i.test(sv) && !(rx && rx.test(sv.split(/ from /i)[1])))) return;", 1),
    ("/\\blast (direct |high speed )?(train|bus|coach|tram)/i.test(sv + '. ' + dt)", "/\\blast (direct |high speed )?(\\d+\\w* to|train|bus|coach|tram)/i.test(sv + '. ' + dt)", 1),
    ("/^last (direct )?(train|bus|coach|tram)/i.test(sv)", "/^last (direct )?(\\d+\\w* to|train|bus|coach|tram)/i.test(sv)", 1),
]
for old, new, times in S.REPLACEMENTS:
    n = page.count(old)
    if n != times:
        raise SystemExit('Wording change not applied: found %d times, expected %d:\n  %s' % (n, times, old))
    page = page.replace(old, new)


if 'id="stayGroups"' not in page and '<div class="stay-group reveal">' in page:  # some live pages list their places without the wrapper the Find a place tool looks for
    _a = page.index('<div class="stay-group reveal">')
    _b = page.index('</ul>', page.rindex('<div class="stay-group reveal">'))
    _b = page.index('</div>', _b) + 6
    page = page[:_a] + '<div id="stayGroups">' + page[_a:_b] + '</div>' + page[_b:]


def once(text, old, new, what):
    if text.count(old) != 1:
        raise SystemExit('%s: found %d times, expected 1' % (what, text.count(old)))
    return text.replace(old, new)


def between(text, start, end, what):
    a = text.find(start)
    b = text.find(end, a + len(start)) if a > -1 else -1
    if a < 0 or b < 0:
        raise SystemExit('Not found in the live page: ' + what)
    return a, b


# ---------- small pieces ----------
ICON = {
    'arrow': '<path d="M4 12h15M13 6l6 6-6 6"/>',
    'left': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    'out': '<path d="M7 17L17 7M8 7h9v9"/>',
    'chev': '<path d="M5 9l7 7 7-7"/>',
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
    'pin': '<path d="M12 21s-6.500-6.200-6.500-11a6.500 6.500 0 0 1 13 0c0 4.800-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.400"/>',
    'dial': '<circle cx="12" cy="12" r="9"/><path d="M12 12l5-4M12 5.500v1M5.500 12h1M17.500 12h1"/>',
    'moon': '<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 5v4M4.500 9.500l2 2M19.500 9.500l-2 2"/>',
    'ticket': '<path d="M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 8v10"/>',
    'calendar': '<path d="M4 5.500h16V20H4zM4 10h16M8 3v5M16 3v5"/>',
    'clock': '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
    'plane': '<path d="M21 12.500l-8-1.500V5.500L12 3l-1 2.500V11l-8 1.500v2l8-1v4L8.500 19v1.500L12 20l3.500.500V19L13 17.500v-4l8 1z"/>',
    'camera': '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.600"/>',
    'eye': '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
    'star': '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800-5.200-2.800-5.200 2.800 1-5.800L3.500 9.700l5.900-.8z"/>',
    'list': '<path d="M9 6h11M9 12h11M9 18h11M3.500 6l1 1 2-2M3.500 12l1 1 2-2M3.500 18l1 1 2-2"/>',
    'question': '<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .500-1.500 1.200-1.500 2.300M12 18.500v.100"/>',
    'info': '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.100"/>',
    'ear': '<path d="M7 9.500a5.500 5.500 0 0 1 11 0c0 4-4 4.500-4 8a3 3 0 0 1-5.500 1.500M10 9.500a2.500 2.500 0 0 1 5 0c0 1.500-1.500 2-1.500 3.500"/>',
    'chair': '<circle cx="10" cy="4" r="1.600"/><path d="M10 7.500v6h5l2.500 5.500M10 10h4.500M7.500 11a5 5 0 1 0 6.500 7"/>',
    'paw': '<circle cx="6.500" cy="11" r="1.600"/><circle cx="10" cy="7" r="1.600"/><circle cx="14" cy="7" r="1.600"/><circle cx="17.500" cy="11" r="1.600"/><path d="M12 12c-2.500 0-4.500 2.500-4.500 4.500S9 19 12 19s4.500-.5 4.500-2.500S14.500 12 12 12z"/>',
    'phone': '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    'cup': '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>',
    'tent': '<path d="M12 4L3 20h18zM12 11l-4 9M12 11l4 9M12 4l1.500-1.500"/>',
    'bed': '<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5M7 12.500v.100"/>',
    'family': '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="10" r="2.200"/><path d="M2.500 20c0-4 2.200-6.500 5.500-6.500s5.500 2.500 5.500 6.500M14.500 15.500c.7-.600 1.500-.900 2.500-.900 2.600 0 4.200 2 4.200 5.400"/>',
    'swap': '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
    'battery': '<path d="M3 8h15v8H3zM21 11v2M10.500 9.500l-2 2.500h3l-2 2.500"/>',
    'bag': '<path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16M12 12v2.500"/>',
    'rain': '<path d="M3 12a9 9 0 0 1 18 0zM12 3V1.500M12 12v7.500a2.500 2.500 0 0 1-5 0"/>',    'wind': '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
}


def svg(name):
    return '<svg viewBox="0 0 24 24" aria-hidden="true">%s</svg>' % ICON[name]


def esc(t):
    return html.escape(t, quote=True)


used_photos = {}


def img(name, view, lazy=True):
    """One photo. A photo may only appear once on any page."""
    u, alt, wide, phone = S.PHOTOS[name]
    seen = used_photos.setdefault(view, set())
    if name in seen:
        raise SystemExit('Photo %s is on the %s page twice' % (name, view))
    seen.add(name)
    return '<img src="%s" alt="%s" style="--pw:%s;--pp:%s"%s decoding="async">' % (
        u, esc(alt), wide, phone, ' loading="lazy"' if lazy else '')


VIEW = {v['id']: v for v in S.VIEWS}
# the menu, the overview tiles and Next and Previous all read in one order
S.VIEWS = [VIEW[i] for i in S.ORDER] + [v for v in S.VIEWS if v.get('parent')]
KIDS = {i: S.PARTS.get(i) or [v['id'] for v in S.VIEWS if v.get('parent') == i] for i in S.ORDER}
for _i in S.ORDER:
    if sorted(KIDS[_i]) != sorted(v['id'] for v in S.VIEWS if v.get('parent') == _i):
        raise SystemExit('PARTS does not match the pages under ' + _i)


OWN_SITE = 'https://www.ukairshowguide.co.uk/'


def link(target, to=None):
    if target.startswith(OWN_SITE):  # his own site opens in the same tab, like the rest of the guide
        return 'href="%s" target="_top"' % esc(target)
    if target.startswith('http'):
        return 'href="%s" target="_blank" rel="noopener"' % esc(target)
    return 'href="#%s" data-evpage="%s"%s' % (target.lstrip('#'), target.lstrip('#'), ' data-evpage-to="%s"' % to if to else '')


def tile(view, target, photo, title, text, to=None, cls=''):
    ext = target.startswith('http') and not target.startswith(OWN_SITE)
    return ('<a class="ev-tile%s" %s><span class="ev-ph">%s<span class="ev-sq">%s</span></span>'
            '<span class="ev-tx"><strong>%s</strong><span>%s%s</span></span></a>') % (
        ' ' + cls if cls else '', link(target, to), img(photo, view), svg('out' if ext else 'arrow'),
        esc(title), esc(text), ' Opens in a new tab.' if ext else '')


def page_tile(view, target, cls=''):
    v = VIEW[target]
    return tile(view, target, v['photo'], v['tile'][0], v['tile'][1], cls=cls)


def flow_nav(v):
    """The foot of every page: where you are, the next page and the one before. Main pages run in ORDER, and the pages
    inside a section run one after another and then carry on to the next section."""
    vid, p = v['id'], v.get('parent')
    if p:
        row, n = KIDS[p], KIDS[p].index(vid)
        after = S.ORDER.index(p) + 1
        nxt = row[n + 1] if n + 1 < len(row) else S.ORDER[after] if after < len(S.ORDER) else 'overview'
        prev = row[n - 1] if n else p
        where = '%s, page %d of %d' % (VIEW[p]['nav'], n + 1, len(row)) if len(row) > 1 else 'Part of ' + VIEW[p]['nav']
        done, total = n + 1, len(row)
    else:
        n = S.ORDER.index(vid)
        nxt, prev = S.ORDER[n + 1] if n + 1 < len(S.ORDER) else 'overview', S.ORDER[n - 1] if n else None
        where, done, total = 'Page %d of %d' % (n + 1, len(S.ORDER)), n + 1, len(S.ORDER)

    def card(t, kind):
        used = used_photos.setdefault(vid, set())
        photo = next((x for x in [S.HUB_PHOTO.get((vid, t)), VIEW[t]['photo']] + list(S.PHOTOS) if x and x not in used and 'kit' not in x), VIEW[t]['photo'])
        name = 'Back to the start' if kind == 'Next' and t == 'overview' else VIEW[t]['title']
        line = 'The overview, with every page of the guide.' if t == 'overview' else VIEW[t]['tile'][1]
        return '<a class="fl-%s" %s><span class="ev-ph">%s</span><span class="fl-t"><em>%s</em><strong>%s</strong><small>%s</small></span><i aria-hidden="true">%s</i></a>' % (
            'n' if kind == 'Next' else 'p', link(t), img(photo, vid), kind, esc(name), esc(line), svg('arrow' if kind == 'Next' else 'left'))
    bars = ''.join('<i%s></i>' % (' class="on"' if k < done else '') for k in range(total)) if total > 1 else ''
    return '<nav class="ev-next ev-flow" aria-label="Next and previous page"><div class="ev-wrap"><p class="fl-w"><b>%s</b><span aria-hidden="true">%s</span></p><div class="fl-c%s">%s%s</div></div></nav>' % (
        esc(where), bars, '' if prev else ' one', card(nxt, 'Next'), card(prev, 'Previous') if prev else '')


def ybox(title, rows=(), body='', cls='', tag='h2'):
    """The yellow i box, as on Public transport ("Check before you go")."""
    r = '<dl class="yb-rows n%d">%s</dl>' % (len(rows), ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (esc(k), esc(v)) for k, v in rows)) if rows else ''
    return '<div class="yb%s"><%s class="yb-h"><span class="yb-i" aria-hidden="true">i</span><b>%s</b></%s>%s%s</div>' % (
        ' ' + cls if cls else '', tag, esc(title), tag, r, '<div class="yb-b">%s</div>' % body if body else '')


def button(label, target, to=None, red=False):
    ext = target.startswith('http') and not target.startswith(OWN_SITE)
    return '<a class="tv-btn%s" %s>%s%s</a>' % (' red' if red else '', link(target, to), esc(label), svg('out' if ext else 'arrow'))


def ai_note():
    """Says the pictures are AI until there are real ones from this show, and asks for them (Jack, 30 December 2026)."""
    if not getattr(S, 'AI_NOTE', None):
        return ''
    title, words, label = S.AI_NOTE
    from urllib.parse import quote
    mail = 'mailto:contactus@ukairshowguide.co.uk?subject=' + quote('My photos from ' + S.SHOW)
    return '<section class="ev-sec ai-note">%s</section>' % ybox(title, body=''.join('<p>%s</p>' % esc(w) for w in words) + '<a class="tv-btn red" href="%s">%s%s</a><p class="ai-m">contactus@ukairshowguide.co.uk</p>' % (mail, esc(label), svg('arrow')))


def h2(title):
    return '<h2>%s</h2>' % esc(title)


def glance(vid):
    if vid not in S.GLANCE:
        return ''
    box = ybox(*S.GLANCE[vid])
    if vid in S.GLANCE_BIG:  # fuller look: a line under the title and an icon ring beside each fact, like "Six checks before you travel"
        line, icons = S.GLANCE_BIG[vid]
        box = box.replace('class="yb"', 'class="yb yb-big"', 1).replace('</b></h2>', '<small>%s</small></b></h2>' % esc(line), 1)
        for k, c in icons:
            box = box.replace('<div><dt>', '<div class="yb-c" style="--c:%s"><span class="yb-r" aria-hidden="true">%s</span><dt>' % (c, svg(k)), 1)
    return '<section class="ev-sec ev-first">%s</section>' % box + (ai_note() if vid in ('overview', 'photography') else '')


CYCLE = ['teal', 'sky', 'purple', 'red', 'amber', 'teal']


def hubs(vid):
    if vid not in S.HUBS:
        return ''
    title, items = S.HUBS[vid]
    out = ''
    if vid == 'photography':  # C1 and X2 tiles that open and close on this page, under an S6 heading
        for (t, i, x, *more), op in zip(items, ('#F2B233', '#32B4AF', '#6950A1', '#D74949', '#00A6E2', '#32B4AF')):
            ext = t.startswith('http')
            name, to = more if more else (t if ext else VIEW[t]['tile'][0], None)
            out += ('<button type="button" class="x2 x2c pt" style="--op:%s" aria-expanded="false" data-pt="%s"%s><span class="x2-ph">%s</span><span class="x2-h"><strong>%s</strong></span>'
                    '<span class="x2-f"><span class="x2-p">%s</span><i class="pt-x" aria-hidden="true"></i></span><span class="pt-ic" hidden>%s</span></button>') % (
                op, esc(t), ' data-pt-to="%s"' % to if to else '', img('ai_battery' if ext else S.HUB_PHOTO.get((vid, t), VIEW[t]['photo']), vid), esc(name), esc(x), svg(i))
        return '<section class="ev-sec" id="phChoose"><div class="s6" style="--mc:#32B4AF"><span aria-hidden="true">%s</span><div><h2>%s</h2><p>%s</p></div></div><div class="pt-grid">%s</div></section>' % (
            svg('camera'), esc(title), esc(S.PHOTO_CHOOSE), out)
    if vid in S.HUBS_X2:  # site part X2: navy title bar, coloured line, grey body
        for (t, i, x, *more), op in zip(items, ('#32B4AF', '#D74949', '#6950A1', '#00A6E2', '#F2B233', '#32B4AF') * 3):
            name, to = more if more else (VIEW[t]['tile'][0], None)
            # with C1 on top: the photo of the page it opens, and the teal button
            out += '<a class="x2 x2c" style="--op:%s" %s><span class="x2-ph">%s</span><span class="x2-h"><strong>%s</strong></span><span class="x2-f"><span class="x2-p">%s</span><i aria-hidden="true">%s</i></span></a>' % (
                op, link(t, to), img(S.HUB_PHOTO.get((vid, t), VIEW[t]['photo']), vid), esc(name), esc(x), svg('arrow'))
        return '<section class="ev-sec">%s<div class="x2s">%s</div></section>' % (h2(title), out)
    # plain boxes, with no rings or coloured lines, so they don't look like transport
    for t, i, x, *more in items:
        name, to = more if more else (VIEW[t]['tile'][0], None)
        out += '<a %s>%s<span><b>%s</b><small>%s</small></span><i aria-hidden="true">%s</i></a>' % (link(t, to), svg(i), esc(name), esc(x), svg('arrow'))
    return '<section class="ev-sec">%s<div class="ev-plan">%s</div></section>' % (h2(title), out)


# ---------- the words at the top of each page, from the live page ----------
def panel_html(pid):
    a = page.index('<section class="panel', page.index('id="%s" role="tabpanel"' % pid) - 60)
    m = re.compile(r'<section class="panel|</main>').search(page, a + 20)
    return page[a:m.start()]


def intro_for(v):
    k = v['intro']
    if not k:
        return ''
    if k.startswith('='):  # his words given in show.py. A | starts a second paragraph
        a, _, b = k[1:].partition('|')
        return '<p class="ev-lead">%s</p>%s' % (esc(a), '<p>%s</p>' % esc(b) if b else '')
    if k == 'hero':
        m = re.search(r'<p class="hx-intro">(.*?)</p>', page, re.S)
    elif k.startswith('part:'):
        m = re.search(r'id="f-%s">.*?<div class="panel-head">\s*<h2>.*?</h2>\s*<p>(.*?)</p>' % k[5:], page[page.index('<template id="rfySrc"'):], re.S)
    elif k.startswith('section:'):
        ph = panel_html('photo')
        m = re.search(r'<p class="note">(.*?)</p>', ph[ph.index('id="%s"' % k[8:]):], re.S)
    elif k == 'lineup':
        m = re.search(r'id="luLede">(.*?)</p>', page, re.S)
    else:
        m = re.search(r'<div class="panel-head reveal">\s*<div>.*?</div>\s*<p[^>]*>(.*?)</p>', panel_html(k.partition(':')[0]), re.S)
    if not m:
        raise SystemExit('No opening words found for ' + v['id'])
    words = m.group(1).strip()
    if k.endswith(':first'):
        words = words.partition('. ')[0] + '.'
    if k.startswith('section:'):
        words = words.partition('. ')[0] + '.'
    first, dot, rest = words.partition('. ')
    if not rest:
        return '<p class="ev-lead">%s</p>' % words
    return '<p class="ev-lead">%s.</p><p>%s</p>' % (first, rest)


def crumbs(v):
    out = ['<a href="https://www.ukairshowguide.co.uk/air-shows-guides" target="_top">Featured Airshows</a>']
    if v['id'] != 'overview':
        out.append('<a %s>%s</a>' % (link('overview'), esc(S.SHOW)))
    if v.get('parent'):
        p = VIEW[v['parent']]
        out.append('<a %s>%s</a>' % (link(p['id']), esc(p['nav'])))
    out.append('<span aria-current="page">%s</span>' % esc(v['title']))
    return '<nav class="ev-crumbs" aria-label="Breadcrumb"><ol>%s</ol></nav>' % ''.join('<li>%s</li>' % x for x in out)


def callout(v):
    if not v.get('callout'):
        return ''
    line, button, target, *to = v['callout']
    ext = target.startswith('http')
    return '<aside class="ev-call"><p>%s</p><a %s>%s%s</a></aside>' % (esc(line), link(target, *to), esc(button), svg('out' if ext else 'arrow'))


# ---------- page bodies ----------
def slot(name, cls=''):
    """An empty place that event.js fills with a piece of the live page."""
    return '<div class="ev-slot%s" data-slot="%s"></div>' % (' ' + cls if cls else '', name)


def sun_map():
    """The airfield cut out of the 3D view with a sun dial on it. sun-map.js draws it, event.js gives it the shows."""
    return '<div class="smap" data-sunmap="%s"></div>' % S.SUN_MAP


def box_3d():
    """Duxford in 3D on Photography: the picture box, then an info box on what it is, who it's for and what it does."""
    if WIX:      # it opens Jack's private page. Put it back once that page has a public address
        return ''
    pic = base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), NAME + '-3d.webp'), 'rb').read()).decode()
    feats = ''.join('<li>%s<span><b>%s</b>%s</span></li>' % (svg(i), esc(t), esc(x)) for i, t, x in S.D3_FEATURES)
    return ('<section class="ev-sec" id="%s">%s<a class="ev-3d" %s><span class="ev-3d-p"><img src="data:image/webp;base64,%s" width="1280" height="840" '
            'alt="%s" loading="lazy" decoding="async"></span>'
            '<span class="ev-3d-t"><strong>%s</strong><span>%s</span><b>Open %s%s</b></span></a>'
            '<div class="x1b d3i" style="--op:#F2B233"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b">'
            '<div class="d3i-t"><div><h4>What it is</h4><p>%s</p></div><div><h4>Who it is for</h4><p>%s</p></div></div><h4>Key features</h4><ul>%s</ul><p class="d3i-n">%s</p></div></div></section>') % (
        'duxford3d' if DUX else 'show3d', h2(S.D3_TITLE), link(S.SUN_LINK), pic, esc(S.D3_ALT), esc(S.D3_HEAD), esc(S.D3_LINE), esc(S.D3_TITLE), svg('out'), svg('info'), esc('About ' + S.D3_TITLE), esc(S.D3_WHAT), esc(S.D3_WHO), feats, esc(S.D3_NOTE))


def feature():
    """His own words about the flightline walk, beside his photo."""
    if not DUX:
        f = S.FEATURE
        return '<section class="ev-sec"><div class="ev-feat"><div class="ev-ph">%s</div><div class="ev-feat-t">%s%s%s</div></div></section>' % (
            img(f['photo'], 'overview'), h2(f['title']), ''.join('<p>%s</p>' % (esc(x) if n else '<b>%s</b>' % esc(x)) for n, x in enumerate(f['words'])), button(f['button'], f['page'], f.get('to'), red=True))
    m = re.search(r'<p class="ev-lead">(.*?)</p><p>(.*?)</p>', intro_for(VIEW['flightline-walk']), re.S)
    return ('<section class="ev-sec"><div class="ev-feat"><div class="ev-ph">%s</div><div class="ev-feat-t">%s<p><b>%s</b></p><p>%s</p><p>It runs on the mornings of the Summer and Battle of Britain Air Shows.</p>%s</div></div></section>') % (
        img('chipmunk', 'overview'), h2("Don't miss the flightline walk"), m.group(1), m.group(2), button('See how it works', 'flightline-walk', red=True))


def mosaic(names, vid):
    """Photos edge to edge in tidy rows: a big one with two beside it, then rows of three or two. No captions and nothing on top of them."""
    n = len(names); rows = [n] if n < 3 else [0]          # 0 is the big one with two beside it
    if n >= 3:
        left = n - 3; two = {0: 0, 1: 2, 2: 1}[left % 3]
        if left == 1: rows, left, two = [2, 2], 0, 0      # four photos make two rows of two
        three = (left - 2 * two) // 3
        while two or three:
            if three: rows.append(3); three -= 1
            if two: rows.append(2); two -= 1
    out, at = '', 0
    for r in rows:
        k = r or 3; out += '<div class="shg shg%d">%s</div>' % (r, ''.join('<span class="ev-ph">%s</span>' % img(x, vid) for x in names[at:at + k])); at += k
    return out


def roll():
    """The big photos on the front page, all from this show. A show without photos of its own goes without."""
    if not S.ROLL:
        return ''
    n = sum(len(k.split()) for _, k in photo_rules.GALLERY[NAME]); who = photo_rules.WHOSE.get(NAME)
    return '<section class="ev-sec ev-show" id="photoShow">%s%s%s%s</section>' % (
        h2('From the show' if NAME in ('midlands', 'blackpool') else 'Through my lens'), '<p class="ev-note">%s</p>' % esc(who) if who else '', mosaic(S.ROLL, 'overview'), button('See all %d photos' % n, 'photos', red=True))


def body_photos(v):
    return ''.join('<section class="ev-sec">%s%s</section>' % (h2(t), mosaic([n for n in ['@' + k for k in ks.split()] if n != v['photo']], 'photos')) for t, ks in photo_rules.GALLERY[NAME])


def faqs():
    out = ''
    for q in S.FAQS:
        m = re.search(r'<summary[^>]*>(?:<span>)?%s(?:</span>)?</summary>\s*<p[^>]*>(.*?)</p>' % re.escape(q), page, re.S)
        if not m:
            raise SystemExit('Quick answer not found: ' + q)
        out += '<details><summary>%s</summary><p>%s</p></details>' % (esc(q), m.group(1).strip())
    return '<section class="ev-sec ev-faq">%s<div>%s</div><p class="ac-l"><a class="ev-more" %s>All quick answers%s</a></p></section>' % (h2('Quick answers'), out, link('help-on-the-day'), svg('arrow'))


def body_overview(v):
    big = [x['id'] for x in S.VIEWS if not x.get('parent') and x['id'] != 'overview']
    big += ['getting-home'] if len(big) % 3 == 2 else []   # Jack, 30 Dec 2026: the larger boxes, three across, on every guide
    if len(big) % 3:
        raise SystemExit('The front page boxes do not fill three across')
    tiles = ''.join(page_tile('overview', x) for x in big)
    return ('<section class="ev-sec">%s<div class="ev-tiles n4%s">%s</div></section>%s'
            '<section class="ev-sec">%s' + (day_strip() + '<ol class="ev-dates" id="evDates" hidden></ol>' if hasattr(S, 'DAY_STRIP') else '<ol class="ev-dates" id="evDates"></ol>') + '</section>%s%s%s%s%s') % (
        h2('Plan your visit'), ' by3' if tiles.count('<a ') % 3 == 0 else '', tiles, roll(), h2(S.CAL_TITLE), feature(), hubs('overview'), '', faqs(), slot('panels', 'ev-panels'))


def body_tickets_one(v):
    """Tickets for a show with one date: what a ticket covers and costs, then the page's own tools."""
    return ('<section class="ev-sec" id="ticket-info">%s%s</section><section class="ev-sec" id="buying">%s%s</section>%s') % (
        h2(S.TICKET_TITLE), x1s(S.TICKETS), h2(S.BUYING_TITLE), x1s(S.BUYING), pick_day() + slot('panels', 'ev-panels'))


def pick_day():
    """A heading over the live page's day picker, for a show with more than one day."""
    return '<section class="ev-sec ev-picksec" id="pick">%s<p class="ev-note">%s</p></section>' % (h2(S.PICK_DAY[0]), esc(S.PICK_DAY[1])) if hasattr(S, 'PICK_DAY') else ''


def body_tickets_many(v):
    """Tickets for a season of shows: what a ticket covers, the live page's calendar, then its show picker."""
    return ('<section class="ev-sec" id="ticket-info">%s%s</section><section class="ev-sec cal-many" id="calendar">%s%s</section>'
            '<section class="ev-sec ev-picksec" id="pick">%s<p class="ev-note">%s</p></section>%s') % (
        h2(S.TICKET_TITLE), x1s(S.TICKETS), h2(S.CAL_TITLE), slot('calendar'), h2('Pick your show'), esc(S.PICK_NOTE), slot('panels', 'ev-panels'))


def day_strip():
    """In place of a calendar, for a show with one date: the times that matter, in order."""
    return '<ol class="ds">%s</ol>' % ''.join('<li><b>%s</b><strong>%s</strong><span>%s</span></li>' % (esc(t), esc(n), esc(x)) for t, n, x in S.DAY_STRIP)


def body_static(v):
    """A page made of info boxes, each group under its own heading."""
    return ''.join('<section class="ev-sec%s" id="%s">%s%s%s</section>' % (' ev-first' if not n else '', i, h2(t), '<p class="ev-note">%s</p>' % esc(line) if line else '', x1s(items)) for n, (i, t, line, items) in enumerate(S.PAGES[v['id']]))


def body_tickets(v):
    m = re.search(r'<span class="tag">Tickets</span><span>(.*?)</span></div></div>', page, re.S)
    t = re.search(r'If you are not sure about going to one of the big Duxford air shows, then why not try.*?(?=</p>)', page, re.S)
    if not m or not t:
        raise SystemExit('Tickets notice or his Flying Days advice not found')
    return ('<section class="ev-sec ev-first" id="ticket-info">%s</section>'
            '<section class="ev-sec" id="calendar">%s%s</section>'
            '<section class="ev-sec ev-picksec" id="pick">%s<p class="ev-note">%s</p></section>%s') % (
        ybox('Before you book', S.TICKET_ROWS, '<p>%s</p>' % m.group(1).strip()), h2('The 2027 calendar'), slot('calendar'),
        h2('Pick your show'), t.group(0).strip(), slot('panels', 'ev-panels'))


def body_things(v):
    if DUX:
        m = re.search(r'<h3[^>]*>The museum</h3>(.*?)</div>', panel_html('overview'), re.S)
        if not m:
            raise SystemExit('Museum words not found')
        lead = ybox('The museum', body=''.join(re.findall(r'<p[^>]*>.*?</p>', m.group(1), re.S)))
    else:
        lead = ybox(S.THINGS_LEAD[0], body=''.join('<p>%s</p>' % x for x in S.THINGS_LEAD[1:]))
    boxes = ''.join('<div class="x1b" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><p>%s</p></div></div>' % (
        c, svg(i), esc(t), esc(x)) for t, i, c, x in S.MUSEUM)
    near = ''.join('<a %s>%s<span><b>%s</b><small>%s</small></span><i aria-hidden="true">%s</i></a>' % (link(u), svg(i), esc(t), esc(x), svg('out')) for t, i, x, u in S.NEARBY)
    return ('<section class="ev-sec ev-first" id="museum">%s</section><section class="ev-sec" id="inside">%s<div class="x1s">%s</div><div class="ev-gap">%s</div></section>%s'
            '<section class="ev-sec" id="weekend">%s<p class="ev-note">%s</p><div class="ev-plan two">%s</div></section>') % (
        lead, h2(S.INSIDE_TITLE), boxes, ybox(S.MUSEUM_NOTE_TITLE, body='<p>%s</p>' % S.MUSEUM_NOTE),
        hubs('things-to-do'), h2(S.WEEKEND_TITLE), esc(S.NEARBY_NOTE), near)


def photo_part(pid):
    ph = panel_html('photo')
    a, b = between(ph, 'id="%s"' % pid, '</section>', pid)
    return ph[a:b]


def note_of(pid):
    return re.search(r'<p class="note">(.*?)</p>', photo_part(pid), re.S).group(1).strip()


def body_photo(v):
    ideas = re.findall(r'<li>(.*?)</li>', photo_part('phCreative'), re.S)
    if len(ideas) != S.IDEAS:
        raise SystemExit('Get creative: expected %d ideas, found %d' % (S.IDEAS, len(ideas)))
    words = lambda x: ideas[x] if isinstance(x, int) else esc(x)

    def card(title, photo, inner, h='h4'):
        return '<div class="ev-idea%s">%s<%s>%s</%s>%s</div>' % ('' if photo else ' no-ph', '<div class="ev-ph">%s</div>' % img(photo, v['id']) if photo else '', h, esc(title), h, inner)
    chips = ''.join('<button type="button" data-cr="%s" aria-pressed="%s">%s</button>' % (k, 'false' if j else 'true', esc(n)) for j, (k, n, _) in enumerate(S.CREATE_SHOWS))
    first = ''.join(card(t, p, ''.join('<p data-crt="%s"%s>%s</p>' % (k, ' hidden' if n else '', words(x[i])) for n, (k, _, x) in enumerate(S.CREATE_SHOWS)), 'h3') for i, (t, p) in enumerate(S.CREATE_CARDS))
    rows = ('<div class="ev-crs" role="group" aria-label="%s">%s</div><div class="ev-ideas" id="crShow" aria-live="polite">%s</div>' % (esc(getattr(S, 'CREATE_LABEL', 'Choose your show')), chips, first)
            + ''.join('<h3>%s</h3><div class="ev-ideas">%s</div>' % (esc(g), ''.join(card(t, p, '<p>%s</p><p class="ev-set"><b>%s</b> %s</p>' % (words(x), 'Pack' if g.startswith('Light') else 'Settings', esc(s))) for t, p, x, s in cards)) for g, cards in S.CREATE_GROUPS)
            + '<p class="ac-l"><a class="ev-more" %s>Work out your own settings%s</a><a class="ev-more" %s>Tick off your kit list%s</a></p>' % (link('camera-settings'), svg('arrow'), link('kit-and-checklists'), svg('arrow')))
    dial = ('<section class="ev-sec" id="sunDial">%s<p class="ev-note">Pick %swhere you want to stand and the time. The dial shows where the sun will be and which way the shadows fall.</p>%s</section>') % (
        h2('Where the sun will be'), 'your show, ' if DUX else '' if hasattr(S, 'DAY_STRIP') else 'your day, ', sun_map())
    return dial + box_3d() + '%s<section class="ev-sec" id="creative">%s<p class="ev-note">%s</p>%s</section>%s' % (
        hubs('photography'), h2('Get creative'), esc(S.CREATE_NOTE), rows, slot('panels', 'ev-photo-rest'))


def looking(times):
    """The way a spot looks, worked back from its sun times: the sun counts as in front of you within 45 degrees."""
    import math, datetime as D
    M = json.loads(read(HERE, 'sun-map/%s.json' % S.SUN_MAP)); la, lo = M['la'], M['lo']; day = D.datetime(2027, *S.LIGHT_DAY)
    def az(m):
        n = (day + D.timedelta(minutes=m - 60) - D.datetime(2000, 1, 1, 12)).total_seconds() / 86400
        g = math.radians((357.528 + .9856003 * n) % 360); L = (280.46 + .9856474 * n) % 360
        lam = math.radians(L + 1.915 * math.sin(g) + .02 * math.sin(2 * g)); e = math.radians(23.439)
        ra = math.atan2(math.cos(e) * math.sin(lam), math.cos(lam)); dec = math.asin(math.sin(e) * math.sin(lam))
        h = math.radians(((18.697374558 + 24.06570982441908 * n) % 24) * 15 + lo) - ra; p = math.radians(la)
        return math.degrees(math.atan2(-math.sin(h), math.tan(dec) * math.cos(p) - math.sin(p) * math.cos(h))) % 360
    T = lambda x: [int(a) * 60 + int(b) for a, b in re.findall(r'(\d\d):(\d\d)', x)]
    into, behind = T(times[0]), T(times[2]); f = []
    if len(into) == 2: f += [az(into[0]) + 45, az(into[1]) - 45]
    elif into: f += [az(into[0]) - 45 if times[0].startswith('Until') else az(into[0]) + 45]
    if behind: f += [az(behind[0]) - 90 if times[2].startswith('From') else az(behind[0]) + 90]
    if not f or max(f) - min(f) > 5:
        raise SystemExit('The sun times do not agree on which way this spot looks: %s %s' % (times, f))
    return ('north,north north east,north east,east north east,east,east south east,south east,south south east,south,south south west,south west,west south west,west,west north west,north west,north north west').split(',')[round(sum(f) / len(f) / 22.5) % 16]


def body_sun_sea(v):
    """Sun and light at a seafront show: the dial, when the sun comes round at each spot, and what the sea does to the light."""
    spots = ''.join('<div class="x1b lt" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><dl><div><dt>Into the sun</dt><dd>%s</dd></div>'
                    '<div><dt>Side light</dt><dd>%s</dd></div><div><dt>Sun behind you</dt><dd>%s</dd></div></dl>%s</div></div>' % (c, svg('sun'), esc(n), esc(a), esc(b), esc(d), '<p class="lt-w">Looking %s</p>' % looking((a, b, d)) if hasattr(S, 'LIGHT_DAY') else '') for n, c, a, b, d in S.LIGHT)
    for old, new in zip(('Into the sun', 'Side light', 'Sun behind you'), getattr(S, 'LIGHT_ROWS', ())):
        spots = spots.replace('<dt>%s</dt>' % old, '<dt>%s</dt>' % esc(new))
    haze = ''.join('<div class="x1b" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><p>%s</p></div></div>' % (c, svg(i), esc(n), esc(x)) for n, i, c, x in S.HAZE)
    return ('<section class="ev-sec ev-first">%s</section>'
            '<section class="ev-sec" id="sun">%s<p class="ev-note">Pick %s where you want to stand and the time. The dial shows where the sun will be and which way the shadows fall.</p>%s</section>'
            + ('<section class="ev-sec">%s%s</section>' % (h2('The sun at each show'), slot('phShows')) if 'id="phShows"' in src and getattr(S, 'SHOW_SUN', True) else '') +
            '<section class="ev-sec" id="light">%s<p class="ev-note">%s</p><div class="x1s two">%s</div></section>'
            '<section class="ev-sec" id="haze">%s<div class="x1s">%s</div></section>') % (
        ybox(getattr(S, 'LIGHT_LEAD', 'Shooting over the sea'), body='<p>%s</p>' % note_of('phCreative')), h2('Sun direction in 3D'), '' if hasattr(S, 'DAY_STRIP') else 'your day,', sun_map(), h2(getattr(S, 'LIGHT_TITLE', 'The sun at each spot')), esc(S.LIGHT_NOTE), spots, h2(getattr(S, 'HAZE_TITLE', 'Haze and glare')), haze)


def body_days(v):
    """The four days of a free show, then the live page's stay planner."""
    boxes = ''.join('<div class="x1b" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><p>%s</p></div></div>' % (c, svg(i), esc(n), esc(x)) for n, i, c, x in S.DAYS)
    return '<section class="ev-sec" id="pick">%s<div class="x1s two">%s</div></section><section class="ev-sec" id="plan">%s</section>%s' % (h2('Which day to pick'), boxes, h2('Plan your stay'), slot('panels', 'ev-panels'))


def eat(vid):
    """Cafés and restaurants near the seafront, from S.EAT."""
    from urllib.parse import quote_plus
    out = ''
    for n, (group, places) in enumerate(S.EAT):
        cards = ''.join('<div class="x1b et" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h4>%s</h4></div><div class="xb-b"><p>%s</p><p class="et-a">%s<b>%s</b></p>'
                        '<p class="et-l"><a class="ev-more" %s>Website%s</a><a class="ev-more" %s>Map%s</a></p></div></div>' % (
            ('#32B4AF', '#6950A1')[n % 2], svg('cup'), esc(t), esc(x), esc(a), esc(o), link(u) + ' aria-label="%s website"' % esc(t), svg('out'),
            link('https://www.google.com/maps/search/?api=1&query=' + quote_plus(t + ', ' + a + ', Eastbourne')) + ' aria-label="%s on Google Maps"' % esc(t), svg('out')) for t, a, x, o, u in places)
        if n == len(S.EAT) - 1:
            cards += '<div class="x1b" style="--op:#F2B233"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h4>%s</h4></div><div class="xb-b"><p>%s</p></div></div>' % (svg('clock'), esc(S.EAT_TIP[0]), esc(S.EAT_TIP[1]))
        out += '<h3 class="et-h">%s</h3><div class="x1s">%s</div>' % (esc(group), cards)
    return '<section class="ev-sec" id="%s">%s<p class="ev-note">%s</p>%s<div class="ev-gap">%s</div></section>' % (vid, h2(S.EAT_TITLE), esc(S.EAT_LINE), out, ybox('Before you go', body='<p>%s</p>' % esc(S.EAT_NOTE)))


# which 3D seafront: its folder, the view it opens with on a phone, that view's picture, and the lowest and highest sea on the tide line
SEA = dict(base='duxford-event-pages-src/seafront-3d/', phone='pier', poster='poster-pier.webp', y=[1, 8], boat='From your own boat', **{}) | getattr(S, 'SEA_3D', {})


def sea_data():
    """Jack's own tide heights for the show days, out of the live page's seafront map."""
    i = page.index('var SF={"order"') + len('var SF=')
    loc = json.JSONDecoder().raw_decode(page[i:])[0]['loc'][NAME]
    return {'days': [{k: d[k] for k in ('label', 'iso', 'ev', 'curve')} for d in loc['tides']['days']], 'beach': loc['beach'], 'wall': loc['wall'],
            'spots': [{'id': s[0], 'n': str(n), 'label': s[1]} for n, s in enumerate(S.SEA_SPOTS, 1)], 'base': SEA['base'], 'phone': SEA['phone'], 'y': SEA['y'], 'fly': [list(f) for f in S.SEA_FLY], 'shut': SEA.get('shut', '')}


def body_seafront(v):
    """The new Seafront page: the beach in 3D, then the tides, the map, the mist, other places to watch from and the kit list."""
    sea = sea_data()
    hm = lambda m: '%02d:%02d' % (m // 60, m % 60)
    btn = lambda a, val, text, on, say='': '<button type="button" data-%s="%s" aria-pressed="%s"%s>%s</button>' % (a, val, 'true' if on else 'false', ' data-say="%s"' % esc(say) if say else '', esc(text))
    dates = [datetime.date.fromisoformat(d['iso']) for d in sea['days']]
    names = [d.strftime('%A') for d in dates]
    days = ''.join(btn('day', n, names[n], n == 0) for n in range(len(sea['days'])))
    mist = ''.join(btn('mist', a, b, n == 0, c) for n, (a, b, c) in enumerate(S.SEA_MIST))
    looks = ''.join(btn('view', a, b, n == 0) for n, (a, b) in enumerate(S.SEA_VIEWS))
    spots = ''.join('<li class="x1b sp" style="--op:#32B4AF" data-n="%s"><button type="button" class="xb-h" aria-pressed="false" aria-controls="ssb%d"><span class="xb-i" aria-hidden="true">%d</span><span class="sp-n">%s</span></button>'
                    '<div class="xb-b" id="ssb%d"><p>%s</p></div></li>' % (i, n, n, esc(t), n, esc(x)) for n, (i, t, x) in enumerate(S.SEA_SPOTS, 1))
    tip = '<li class="x1b" style="--op:#F2B233"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><p>%s</p></div></li>' % (svg('info'), esc(S.SEA_TIP[0]), esc(S.SEA_TIP[1]))
    if hasattr(S, 'SEA_MORE'):   # places past the edge of the model
        tip += '<li class="x1b" style="--op:#6950A1"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><p>%s</p></div></li>' % (svg('pin'), esc(S.SEA_MORE[0]), esc(S.SEA_MORE[1]))
    tides = ''
    for n, d in enumerate(sea['days']):
        a, b = S.SEA_FLY[n]
        at = lambda m: d['curve'][m // 10]
        up0, up1 = at(a + 30) > at(a + 20), at(b - 20) > at(b - 30)
        say = ('The tide goes out all through the flying, so the beach gets bigger as the day goes on.' if not up0 and not up1 else
               'The tide comes in all through the flying, so set up further back than you think you need to.' if up0 and up1 else
               'It turns during the flying, so the beach is at its biggest part way through.' if not up0 else
               'High tide falls during the flying, so the beach is at its narrowest part way through.')
        rows = ''.join('<div><dt>%s tide</dt><dd>About %s, %.1f m</dd></div>' % (e['t'], hm(e['m']), e['h']) for e in d['ev'] if 300 <= e['m'] <= 1320)
        tides += '<div class="x1b sbt" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><dl>%s</dl><p>%s</p><button type="button" class="sbt-b" data-seaday="%d">Show it on the model</button></div></div>' % (
            ('#32B4AF', '#6950A1', '#D74949', '#F2B233')[n], svg('calendar'), '%s %d %s' % (names[n], dates[n].day, dates[n].strftime('%B')), rows, say, n)
    box = lambda items: ''.join('<div class="x1b" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><p>%s</p></div></div>' % (c, svg(i), esc(n), esc(x)) for n, i, c, x in items)
    ways = ''.join('<div class="sb-way" style="--op:%s"><span class="x2-ph">%s</span><h3>%s</h3><p>%s</p></div>' % (c, img(p, v['id']), esc(n), esc(x)) for n, p, c, x in S.SEA_WAYS)
    hours = ''.join('<i style="left:%.2f%%">%s</i>' % ((h * 60 - 540) / 7.2, hm(h * 60)) for h in range(9, 22, 2))
    return ('<section class="ev-sec ev-first" id="beach3d">%s<p class="ev-note">%s</p><div class="sbx"><div class="sb-pic"><picture><source media="(max-width:640px)" srcset="%s"><img class="sb-post" src="%s" alt="%s" width="1600" height="900" loading="lazy" decoding="async"></picture><div class="sb-gl"></div><p class="sb-load" hidden>Loading the 3D seafront</p></div>'
            '<div class="sb-c"><div class="sb-now" aria-live="off"><b class="sb-t">14:30</b><span><strong></strong><small></small></span></div>'
            '<div class="sb-ch"><svg class="sb-svg" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"></svg><span class="sb-fl">Flying</span><span class="sb-ev"></span><span class="sb-line"></span><input class="sb-r" type="range" aria-label="Time of day"></div><div class="sb-h" aria-hidden="true">%s</div>'
            '<button type="button" class="sb-play">Play the day</button>'
            '<div class="sb-rows"><div><p>Show day</p><div class="sb-b" role="group" aria-label="Show day">%s</div></div><div><p>Sea mist</p><div class="sb-b" role="group" aria-label="Sea mist">%s</div></div><div><p>Look from</p><div class="sb-b" role="group" aria-label="Look from">%s</div></div></div>'
            '<p class="sb-mt" aria-live="polite">%s</p>'
            '</div></div><p class="ev-note sb-note">%s</p>'
            '<ul class="x1s sps sb-sp">%s%s</ul></section>'
            '<section class="ev-sec" id="tides">%s<p class="ev-note">%s</p><div class="x1s two">%s</div><div class="ev-gap">%s</div></section>'
            '<section class="ev-sec" id="pitch">%s<div id="sbMap"></div></section>'
            '<section class="ev-sec" id="ways">%s<div class="sb-ways">%s</div><div class="ev-gap">%s</div></section>'
            '<div class="sb-old">%s</div>') % (
        h2(S.SEA_TITLE), esc(S.SEA_LINE), SEA['base'] + SEA['poster'], SEA['base'] + 'poster.webp', esc(S.SEA_ALT), hours, days, mist, looks, esc(S.SEA_MIST[0][2]), esc(S.SEA_NOTE), spots, tip,
        h2('Tides on the show days'), esc(S.SEA_TIDES), tides, ybox('Does the sea reach the sea wall? ' + sea['wall']['ans'], body='<p>%s</p>' % esc(sea['wall']['text'])),
        h2('Pick your pitch on the map'),
        h2('Other ways to see it'), ways, ybox(SEA['boat'], body='<p>%s</p>' % esc(S.SEA_BOAT)), slot('panels'))


def body_seafront_map(v):
    """The Seafront page for a show without a 3D model of the beach: Eastbourne's layout, with the spots, tides and map from the live page."""
    i = page.index('var SF={"order"') + len('var SF=')
    loc = json.JSONDecoder().raw_decode(page[i:])[0]['loc'][NAME]
    tidy = lambda t: html.unescape(t).replace('\u2019', "'")
    hm = lambda m: '%02d:%02d' % (m // 60, m % 60)
    card = lambda c, icon, title, body, cls='': '<div class="x1b%s" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b">%s</div></div>' % (cls, c, icon, esc(title), body)
    tip = card('#F2B233', svg('info'), tidy(loc['tip'][0]), '<p>%s</p>' % esc(tidy(loc['tip'][1])))
    spots = ''.join(card('#32B4AF', str(n), tidy(s['n']), '<p>%s</p>' % esc(tidy(s['t']))) for n, s in enumerate(loc['spots'], 1))
    if len(loc['spots']) % 3 == 2:   # the tip fills the last place in the row
        spots, tip = spots + tip, ''
    tides = ''
    for n, d in enumerate(loc['tides']['days']):
        day = datetime.date.fromisoformat(d['iso'])
        a, b = d['fly'][0]
        at = lambda m: d['curve'][m // 10]
        up0, up1 = at(a + 30) > at(a + 20), at(b - 20) > at(b - 30)
        say = S.SEA_SAY if getattr(S, 'SEA_SAY', '') else (
            'The tide goes out all through the afternoon flying, so the beach gets bigger as it goes on.' if not up0 and not up1 else
            'The tide comes in all through the afternoon flying, so set up further back than you think you need to.' if up0 and up1 else
            'It turns during the afternoon flying, so the beach is at its biggest part way through.' if not up0 else
            'High tide falls during the afternoon flying, so the beach is at its narrowest part way through.')
        rows = ''.join('<div><dt>%s tide</dt><dd>About %s, %.1f m</dd></div>' % (e['t'], hm(e['m']), e['h']) for e in d['ev'] if 300 <= e['m'] <= 1320)
        tides += card(('#32B4AF', '#6950A1', '#D74949', '#F2B233')[n], svg('calendar'), '%s %d %s' % (day.strftime('%A'), day.day, day.strftime('%B')), '<dl>%s</dl>%s' % (rows, '' if S.SEA_SAY == '-' else '<p>%s</p>' % esc(say)), ' sbt')
    one = len(loc['tides']['days']) == 1
    ways = ''.join('<div class="sb-way" style="--op:%s"><span class="x2-ph">%s</span><h3>%s</h3><p>%s</p></div>' % (c, img(p, v['id']), esc(n), esc(x)) for n, p, c, x in S.SEA_WAYS)
    return ('<section class="ev-sec ev-first" id="spots">%s<p class="ev-note">%s</p><div class="x1s">%s</div></section>'
            '<section class="ev-sec" id="tides">%s<p class="ev-note">%s</p><div class="x1s two%s">%s</div>%s<div class="ev-gap">%s</div></section>'
            '<section class="ev-sec" id="pitch">%s<div id="sbMap"></div></section>'
            '<section class="ev-sec" id="ways">%s<div class="sb-ways">%s</div><div class="ev-gap">%s</div></section>'
            '<div class="sb-old">%s</div>') % (
        h2('The seafront, spot by spot'), esc(S.SEA_LINE), spots,
        h2('Tides on the show day' if one else 'Tides on the show days'), esc(S.SEA_TIDES), ' sb-one' if one else '', tides, '<div class="x1s sb-one ev-gap">%s</div>' % tip if tip else '',
        ybox('Does the sea reach the sea wall? ' + tidy(loc['wall']['ans']), body='<p>%s</p>' % esc(tidy(loc['wall']['text']))),
        h2('Pick your pitch on the map'),
        h2('Other ways to see it'), ways, ybox('From the water', body='<p>%s</p>' % esc(S.SEA_BOAT)), slot('panels'))


def body_watch(v):
    """Where to watch, then the photo points on the 3D picture. event.js joins the pins to the boxes."""
    cards = ''.join('<li class="x1b sp%s" style="--op:#32B4AF" data-n="%s"><button type="button" class="xb-h" aria-pressed="%s" aria-controls="spb%s"><span class="xb-i" aria-hidden="true">%s</span><span class="sp-n">%s</span></button>'
                    '<div class="xb-b" id="spb%s"><p>%s</p><p><b>My tip.</b> %s</p></div></li>' % ('' if i else ' on', n, 'false' if i else 'true', n, n, esc(name), n, esc(get), esc(tip)) for i, (n, name, get, tip) in enumerate(S.SPOTS))
    return slot('panels', 'ev-panels' + (' no-pm' if 'id="photoMap"' in src else '')) + ('<section class="ev-sec" id="' + ('photoPoints' if 'id="photoMap"' in src else 'photoMap') + '">%s<p class="ev-note">%s</p><div class="smap" id="spotMap"></div><p class="pm3-n">%s</p><ul class="x1s sps">%s</ul></section>') % (
        h2(S.SPOTS_TITLE), esc(S.SPOTS_LINE), esc(S.SPOTS_FAR), cards)


def body_sun(v):
    # the wind forecast is a small page of its own, so it works without the old drawing. Its advice about the drawing's
    # runway switch goes, because that switch only turned the drawing.
    a, b = between(page, '<div class="sg-sec sg-wind" id="sgWind">', '</iframe>', 'wind on the runway')
    w = page[a:b] + '</iframe>'
    note = re.search(r'<p class="sg-wind-note">(.*?)</p>', w, re.S).group(1)
    note = once(note, 'Check it on the day and set the runway switch on the aerial view above to match.', 'Check it on the day.', 'wind note')
    return ('<section class="ev-sec ev-first">%s</section>'
            '<section class="ev-sec" id="sun">%s<p class="ev-note">Pick your show, where you want to stand and the time of day. The dial shows where the sun will be and which way the shadows fall.</p>%s</section>'
            '<section class="ev-sec">%s%s</section>'
            '<section class="ev-sec ev-wind" id="wind">%s<p class="ev-note">%s</p>%s</section>') % (
        ybox('When to shoot', body='<p>%s</p>' % note_of('phCreative')), h2('Sun direction in 3D'), sun_map(),
        h2('The sun at each show'), slot('phShows'), h2('Wind on the runway'), note, w[w.index('<iframe'):])


def body_camera(v):
    how = note_of('phCalc').partition('. ')[2]
    return '<section class="ev-sec ev-first">%s</section><section class="ev-sec">%s</section>' % (slot('phCalc'), ybox('How it works', body='<p>%s</p>' % how))


def body_kit(v):
    tools = ''.join(
        '<section class="ev-fold"><h2><button type="button" aria-expanded="%s" aria-controls="ev-%s" id="evb-%s">%s</button></h2>'
        '<div class="ev-foldb" id="ev-%s" role="region" aria-labelledby="evb-%s"%s data-slot="%s"></div></section>' % (
            'true' if n == 0 else 'false', i, i, esc(t), i, i, '' if n == 0 else ' hidden', i)
        for n, (i, t) in enumerate([('phKit', 'Kit planner'), ('phPack', 'Packing list'), ('phCheck', 'Settings checklist'), ('phDl', 'Print my lists')]))
    return '<section class="ev-sec ev-first"><div class="ev-folds">%s</div></section>' % tools


BODY = {'overview': body_overview, 'tickets': body_tickets, 'things-to-do': body_things, 'photography': body_photo,
        'sun-and-light': body_sun, 'camera-settings': body_camera, 'kit-and-checklists': body_kit}
if not DUX:
    BODY['sun-and-light'] = body_sun_sea
    BODY['where-to-watch'] = body_watch
    BODY['your-days'] = body_days
if hasattr(S, 'TICKETS'):
    BODY['tickets'] = body_tickets_many if hasattr(S, 'PICK_NOTE') else body_tickets_one
for _p in getattr(S, 'PAGES', {}):
    BODY[_p] = lambda v: body_static(v)
if hasattr(S, 'SEA_SPOTS'):
    BODY['seafront'] = body_seafront
elif hasattr(S, 'SEA_WAYS'):
    BODY['seafront'] = body_seafront_map


def tap_boxes(items):
    return ''.join('<details class="x1b acd" open style="--op:%s"><summary class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></summary><div class="xb-b"><p>%s</p></div></details>' % (
        c, svg(i), esc(t), esc(x)) for t, i, c, x in items)


def important():
    return '<section class="ev-sec" id="important">%s<p class="ev-note">%s</p><div class="x1s">%s</div><p class="ac-l"><a class="ev-more" %s>%s%s</a><a class="ev-more" %s>Everything you can and can\'t bring%s</a></p></section>' % (
        h2('Important information'), esc(S.IMPORTANT_NOTE), tap_boxes(S.IMPORTANT), link(S.IMPORTANT_URL), esc(S.IMPORTANT_LINK), svg('out'), link('food-and-facilities', 'gtk'), svg('arrow'))


def x1s(items, two=False):
    return '<div class="x1s%s">%s</div>' % (' two' if two else '', ''.join('<div class="x1b" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><p>%s</p></div></div>' % (
        c, svg(i), esc(t), esc(x)) for t, i, c, x in items))


def body_weather(v):
    return '<section class="ev-sec ev-first mv">%s</section><section class="ev-sec">%s%s<div class="ev-gap">%s</div><a class="rain-go" %s><u aria-hidden="true">%s</u><span><b>My rainy day plan</b><i>What to wear, refunds, keeping kids busy and muddy car parks.</i></span><em>Open the plan%s</em></a></section>' % (
        slot('weather', 'ev-panels'), h2(S.WEATHER_TITLE), x1s(S.WEATHER, True), ybox('Good to know', body='<p>%s</p>' % esc(S.WEATHER_NOTE)), link(S.RAINY), svg('rain'), svg('arrow'))


def pack_list():
    """A list to tick off, for shows whose live page hasn't got one. event.js keeps the ticks on the device."""
    return '<div class="pk-l" data-pack="%s"><p class="pk-n"><b>0 of %d packed</b><button type="button">Start again</button></p><div class="x1s">%s</div></div>' % (
        NAME, sum(len(i) for _, _, _, i in S.PACK), ''.join('<div class="x1b" style="--op:%s"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></div><div class="xb-b"><ul>%s</ul></div></div>' % (
            c, svg(i), esc(t), ''.join('<li><label><input type="checkbox"><span><b>%s</b>%s</span></label></li>' % (esc(a), esc(b)) for a, b in items)) for t, i, c, items in S.PACK))


def body_pack(v):
    return '<section class="ev-sec ev-first mv">%s</section><section class="ev-sec">%s<p class="ac-l"><a class="ev-more" %s>Everything you can and can\'t bring%s</a><a class="ev-more" %s>Kit for photographers%s</a></p></section>' % (
        pack_list() if hasattr(S, 'PACK') else slot('packing', 'sf ev-panels'), ybox(S.PACK_NOTE[0], body='<p>%s</p>' % esc(S.PACK_NOTE[1])), link('food-and-facilities', 'gtk'), svg('arrow'), link('kit-and-checklists'), svg('arrow'))


def body_home(v):
    return '<section class="ev-sec ev-first mv">%s</section><section class="ev-sec">%s%s<p class="ac-l"><a class="ev-more" %s>More on getting home from any airshow%s</a></p></section>' % (
        slot('home', 'ev-panels'), h2(S.HOME_TITLE), x1s(S.HOME, True), link(S.HOME_LINK), svg('arrow'))


def access():
    """Accessibility and needs, on On the day. Boxes open on a computer, title bars to tap on a phone (event.js closes them)."""
    boxes = ''.join('<details class="x1b acd" open style="--op:%s"><summary class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3>%s</h3></summary><div class="xb-b"><p>%s</p></div></details>' % (
        c, svg(i), esc(t), esc(x)) for t, i, c, x in S.ACCESS)
    links = ''.join('<a class="ev-more" %s>%s%s</a>' % (link(u), esc(t), svg('out')) for t, u in S.ACCESS_LINKS)
    return '<section class="ev-sec" id="accessibility">%s<p class="ev-note">%s</p><div class="x1s">%s</div><div class="ev-gap">%s</div><p class="ac-l">%s</p></section>' % (
        h2('Accessibility and needs'), esc(S.ACCESS_NOTE), boxes, ybox(S.ACCESS_SMALL_TITLE, body='<p>%s</p>' % esc(S.ACCESS_SMALL)), links)


def gallery(vid):
    """A grid of his own photos. No captions, just alt text."""
    if vid not in getattr(S, 'GALLERY', {}):
        return ''
    title, names = S.GALLERY[vid]
    return '<div class="ev-body"><section class="ev-sec" id="my-photos">%s<div class="pg">%s</div></section></div>' % (h2(title), ''.join('<span class="ev-ph">%s</span>' % img(n, vid) for n in names))


STAY = json.loads(read(HERE, 'stay-map/%s.json' % NAME)) if hasattr(S, 'STAY_BASES') else None   # made by stay-map/make_map.py


def stay_map():
    """Where to stay on a map: the show in the middle, a ring for the distance and a button for each town. stay-map.js opens the towns."""
    if not STAY:
        return ''
    M = STAY; good = {n: g for n, g, p in S.STAY_BASES}
    if [(n, sorted(p)) for n, g, p in S.STAY_BASES] != [(b['n'], sorted(p[0] for p in b['p'])) for b in M['bases']]:
        raise SystemExit('The towns have changed. Run: python3 stay-map/make_map.py %s' % NAME)
    rings = ''.join('<circle r="%d"/>%s' % (r, '<text x="%d" y="%d">%s</text>' % (x, y, n) if n else '') for r, n, x, y in M['rings'])
    pins = '' if M['centre'] else '<b class="stm-x"><i aria-hidden="true">%s</i><span>%s</span></b>' % (svg('plane'), esc(S.STAY_MID))
    data = []
    for i, b in enumerate(M['bases']):
        n = len(b['p'])
        pins += '<button type="button" class="sm-b %s%s" style="left:%s%%;top:%s%%" data-b="%d" aria-pressed="false" aria-label="%s, %d place%s"><i>%d</i><span>%s</span></button>' % (
            b['c'], ' me' if b['on'] else '', b['x'], b['y'], i, esc(b['n']), n, '' if n == 1 else 's', n, esc(getattr(S, 'STAY_SHORT', {}).get(b['n'], b['n'])))
        data.append({'n': b['n'], 'g': good[b['n']], 'w': b['w'], 'on': b['on'], 'p': b['p']})
    names = [b['n'] for b in M['bases']]; shows = getattr(S, 'STAY_SHOWS', [])
    data = {'bases': data, 'on': getattr(S, 'STAY_ON', 'On site'), 'picks': [[a, names.index(b)] for a, b in S.STAY_PICKS], 'shows': [b for a, b in shows]}
    ask = '<label for="stmShow">%s</label><select id="stmShow"><option value="">%s</option>%s</select><p class="stm-s"></p>' % (
        esc(S.STAY_ASK[0]), esc(S.STAY_ASK[1]), ''.join('<option value="%d">%s</option>' % (i, esc(a)) for i, (a, b) in enumerate(shows))) if shows else ''
    return ('<div class="ev-body"><section class="ev-sec ev-first" id="stayMap">%s<p class="ev-note">%s</p><div class="stm-k" role="group" aria-label="What matters most to you">%s</div>'
            '<div class="stm"><div class="stm-m"><svg viewBox="-330 -330 660 660" aria-hidden="true"><circle class="ld" r="%d"/><path class="se" d="%s"/><g class="rg">%s</g><path class="rl" d="%s"/><path class="rd" d="%s"/><g class="rn">%s</g></svg>%s</div>'
            '<div class="stm-p" aria-live="polite"><div class="xb-h"><span class="xb-i" aria-hidden="true">%s</span><h3></h3></div><div class="stm-c"><p class="stm-g"></p><ul></ul>%s</div></div></div>'
            '<p class="ev-note stm-o">Distances are in a straight line, so the drive will be a bit further. The map is squeezed at the edges to fit everything in.%s Map data from OpenStreetMap.</p>'
            '<script type="application/json" id="stmData">%s</script></section></div>') % (
        h2('Pick a base on the map'), esc(S.STAY_LINE), ''.join('<button type="button" data-k="%d" aria-pressed="false">%s</button>' % (i, esc(a)) for i, (a, b) in enumerate(S.STAY_PICKS)),
        M['disc'], M['sea'], rings, M['rail'], M['roads'], ''.join('<text x="%d" y="%d">%s</text>' % tuple(n) for n in M['names']), pins,
        svg('bed'), ask, ' ' + esc(S.STAY_OFF) if getattr(S, 'STAY_OFF', '') else '', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))


def back(v):
    if not v.get('parent'):
        return ''
    p = VIEW[v['parent']]
    return '<a class="ev-back" %s>%sBack to %s</a>' % (link(p['id']), svg('left'), esc(p['nav']))


def countdown():
    return ('<section class="ev-count" id="evCount" aria-label="Next show" hidden><div class="ev-wrap">'
            '<p class="ev-count-n"><b></b><span></span></p><p class="ev-count-s"><span></span><strong></strong><em></em></p>'
            '<a %s>Show details%s</a></div></section>') % (link(S.CAL['page'], S.CAL.get('to')), svg('arrow'))


def view_html(v, first):
    vid = v['id']
    slim = v.get('hero') is False
    pic = '' if slim else '<div class="ev-open-p">%s</div>' % img(v['photo'], vid, lazy=not first)
    after = ''
    if vid == 'overview':  # next show countdown, filled by event.js from the show list
        after = countdown()
    # the opening: words on navy beside the whole photo, so the title and first button are on the first screen
    hero = '<div class="ev-open%s"><div class="ev-open-t">%s<h1 tabindex="-1">%s</h1>%s%s%s</div>%s</div>%s' % (
        ' slim' if slim else '', crumbs(v), esc(v['title']), intro_for(v), callout(v), back(v), pic, after)
    head = ''
    if vid in S.JUMPS:
        head = '<nav class="ev-jump" aria-label="On this page"><div class="ev-wrap"><b>On this page</b><ul>%s</ul></div></nav>' % ''.join(
            '<li><button type="button" data-jump="%s">%s</button></li>' % (esc(to), esc(name)) for name, to in S.JUMPS[vid] if not (WIX and to in ('#show3d', '#duxford3d')))
    body = BODY[vid](v) if vid in BODY else slot('panels', 'folds' if vid == 'getting-here' else 'ev-panels')
    # travel, line-up and the framed parts bring their own margins, so only the new pieces get the page margins
    inner = '<div class="ev-body">%s%s%s</div>' % (glance(vid), hubs(vid) + important() + '<section class="ev-sec" id="dayplan">%s</section>' % h2('Make your day plan') if vid == 'on-the-day' else '', body)
    if vid == 'where-to-stay':
        inner = stay_map() + inner
    rel = '' if vid in ('overview', 'photography', 'things-to-do', 'on-the-day') else hubs(vid)
    if vid == 'where-to-stay':
        rel += '<section class="ev-sec" id="staytips">%s<div class="x1s">%s</div></section>' % (h2('Before you book'), tap_boxes(S.STAY_TIPS))
    nxt = flow_nav(v)
    return '<article class="ev-view%s" id="v-%s" data-view="%s"%s>%s%s%s%s%s</article>' % (
        ' ev-wait' if vid == 'getting-here' else ' ev-re', vid, vid, '' if first else ' hidden inert' if vid == 'getting-here' else ' hidden', hero, head, inner, gallery(vid) + ('<div class="ev-body">%s</div>' % rel if rel else ''), nxt)


BODY.update({'accessibility': lambda v: access(), 'weather': body_weather, 'what-to-pack': body_pack, 'getting-home': body_home})
if NAME in photo_rules.GALLERY:
    BODY['photos'] = body_photos
if hasattr(S, 'EAT'):
    BODY['cafes-and-restaurants'] = lambda v: eat('eat')
if STAY and re.search(r"name:'[^\n]*,mi:", page):   # the miles on the live list, measured again from the show itself
    for _n, _m in [p[:2] for b in STAY['bases'] if not b['on'] for p in b['p']]:
        page, _c = re.subn(r"(name:'%s',town:'(?:[^'\\\\]|\\\\.)*',mi:)[\d.]+" % re.escape(_n), lambda m: m.group(1) + str(_m), page)
        if _c != 1:
            raise SystemExit('Stay list: %s found %d times' % (_n, _c))
elif STAY:   # the lists that carry their miles in the words
    for _n, _m in [p[:2] for b in STAY['bases'] if not b['on'] for p in b['p']]:
        page = re.sub(r"(<b>%s</b>\s*<span>[^<]*?[Aa]bout )[\d.]+ miles?" % re.escape(esc(_n)), lambda m: '%s%g mile%s' % (m.group(1), _m, '' if _m == 1 else 's'), page)
views = ''.join(view_html(v, i == 0) for i, v in enumerate(S.VIEWS))

photo_rules.check(views, NAME)

# every section of the live page has a home
live_panels = re.findall(r'<section class="panel[^"]*" id="([a-z]+)" role="tabpanel"', src)
placed = [p for v in S.VIEWS for p in v['panels']] + ([] if S.KEEP_REMOVED else list(S.REMOVED_PANELS))
if sorted(live_panels) != sorted(placed):
    raise SystemExit('Sections without a page: %s' % (set(live_panels) ^ set(placed)))

# ---------- header, section bar, footer ----------
with tempfile.TemporaryDirectory() as t:
    small = os.path.join(t, 'logo.png')
    subprocess.run(['sips', '-Z', '440', os.path.join(ROOT, 'brand', 'ukag-header-logo.png'), '--out', small],
                   check=True, capture_output=True)
    with open(small, 'rb') as f:
        logo = 'data:image/png;base64,' + base64.b64encode(f.read()).decode()

menu = json.loads(read(HERE, 'site-menu.json'))
SITE = 'https://www.ukairshowguide.co.uk'
CV = '<svg class="cv" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>'


def mlink(l):
    return '<a href="%s" target="_top">%s%s</a>' % (esc(SITE + l[1]), esc(l[0]), '<small>%s</small>' % esc(l[2]) if len(l) > 2 else '')


def door(n, d):
    cols = ''.join('<div class="mgc"><span class="mgh">%s</span>%s</div>' % (esc(g[0]), ''.join(mlink(l) for l in g[1])) for g in d['groups'])
    if len(d['groups']) < 2:
        cols += '<div class="mgc"></div>'
    f = d['f']
    return ('<li><button type="button" class="t" aria-expanded="false" aria-controls="evDoor%d">%s%s</button><div class="mg" id="evDoor%d"><div class="mgi" style="--n:%d">%s'
            '<a class="mgf" href="%s" target="_top"><small>%s</small><b>%s</b><span>%s</span><i>%s &rarr;</i></a></div></div></li>') % (
        n, esc(d['n']), CV, n, max(len(d['groups']), 2), cols, esc(SITE + f[3]), esc(f[0]), esc(f[1]), esc(f[2]), esc(f[4]))


def phone_door(n, d):
    return '<li><button type="button" aria-expanded="false" aria-controls="evPh%d">%s%s</button><div class="ms" id="evPh%d"><a href="%s" target="_top">All of %s</a>%s</div></li>' % (
        n, esc(d['n']), CV, n, esc(SITE + d['h']), esc(d['n'].lower()), ''.join(
            ('<span class="msh">%s</span>' % esc(g[0]) if len(d['groups']) > 1 else '') + ''.join(mlink(l[:2]) for l in g[1]) for g in d['groups']))


LOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>'
ME = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5" r="3"/><path d="M2 15c0-3.300 2.700-5 6-5s6 1.700 6 5"/></svg>'
site_header = '' if not S.SITE_HEADER else (
    '<!-- site header stand in: Wix supplies the real one. show.py SITE_HEADER = False takes this block out -->'
    '<header class="ev-hd" id="evHd"><div class="w"><a class="ev-logo" href="%s/" target="_top"><img src="%s" width="440" height="146" alt="UK Airshow Guide, by The Big Guide to UK Airshows"></a>'
    '<nav aria-label="Site"><ul class="doors">%s<li><a class="look" href="%s/" target="_top" aria-label="Search on the main site">%s</a></li><li><a class="me" href="%s/my-profile" target="_top">%s My Profile</a></li></ul></nav>'
    '<button type="button" class="ev-burger" aria-expanded="false" aria-controls="evSite">Menu<span class="bars"><i></i><i></i><i></i></span></button></div>'
    '<nav class="ev-site" id="evSite" aria-label="Site menu"><ul>%s<li><a class="me" href="%s/my-profile" target="_top">%s My Profile</a></li></ul></nav></header><!-- end of site header stand in -->') % (
    SITE, logo, ''.join(door(n, d) for n, d in enumerate(menu)), SITE, LOOK, SITE, ME, ''.join(phone_door(n, d) for n, d in enumerate(menu)), SITE, ME)
sections = ''.join('<li><a %s>%s</a></li>' % (link(v['id']), esc(v['nav'])) for v in S.VIEWS if not v.get('parent'))
header = ('<a class="ev-skip" href="#evMain">Skip to the page</a><div class="ev-top" id="evTop">%s'
          '<nav class="ev-bar" aria-label="%s sections"><div class="ev-wrap">'
          '<button type="button" class="ev-cur" aria-expanded="false" aria-controls="evBar"><span id="evCur">Overview</span>%s</button>'
          '<ul id="evBar">%s</ul></div></nav></div>') % (site_header, esc(S.SHOW), svg('chev'), sections)

a, b = between(page, '<section class="useful"', '</section>', 'Useful links')
useful = re.search(r'<ul>.*?</ul>', page[a:b], re.S).group(0)
a, b = between(page, '<footer class="small-print">', '</footer>', 'small print')
small_print = re.search(r'<div class="wrap">(.*)</div>', page[a:b], re.S).group(1)
checked = re.search(r'<p class="sx-checked">(.*?)</p>', page, re.S)
if not checked:
    raise SystemExit('Last checked line not found')
footer = ('<footer class="ev-ft"><div class="ev-wrap"><div><h2>Useful links</h2>%s</div><div class="ev-small">%s%s</div></div></footer>') % (
    useful, '<p>%s</p>' % checked.group(1).strip(), small_print)

# ---------- put it together ----------
# the old sun path widget goes: the new sun page takes its place. The table of times under it is drawn elsewhere and stays.
if 'id="phSun"' in page:  # some live pages never had it
    a, b = between(page, '<div class="sun-embed reveal" id="phSun">', S.SUN_END, 'sun path widget')
    page = page[:a] + page[b:]
a, b = between(page, '<section class="ph-sec" id="phCreative"', '<section class="ph-sec" id="phCalc"', 'Get creative')
page = page[:a] + page[b:]

data = {'show': S.SHOW, 'cal': S.CAL, 'place': S.PLACE, 'train': S.TRAIN, 'facts': S.FACTS, 'stay': S.STAY_KINDS, 'gh': S.GETTING_HERE, 'gone': {} if S.KEEP_REMOVED else S.REMOVED_PANELS, 'icons': {k: svg(k) for k in ICON}, 'views': [{k: v.get(k) for k in ('id', 'title', 'parent', 'panels', 'nav')} for v in S.VIEWS]}
boot, main_js = read(HERE, 'event.js').split('/* ===== SPLIT ===== */')
sun = json.loads(read(HERE, 'sun-map/%s.json' % S.SUN_MAP))
sun.update(img='duxford-event-pages-src/sun-map/%s-' % S.SUN_MAP, url='' if WIX else S.SUN_LINK)
data['sun'] = sun
if hasattr(S, 'SEA_SPOTS'):
    data['sea'] = sea_data()
headjs = '<script id="ev-boot">window.EV_DATA=%s;\n%s</script>' % (json.dumps(data, ensure_ascii=False), boot)
page = once(page, '<script id="ukag-style-guard">', '@@BOOT@@<script id="ukag-style-guard">', 'first script') if page.count('<script id="ukag-style-guard">') == 1 else \
    page.replace('<script id="ukag-style-guard">', '@@BOOT@@<script id="ukag-style-guard">', 1)
page = page.replace('@@BOOT@@', headjs)
page = once(page, '<div id="hx" class="hx hx-a">', header + '<div class="ev-old" id="evOld" hidden><div id="hx" class="hx hx-a">', 'old header')
page = once(page, '<main>', '</div><main id="evMain">' + views, 'main')
page = photo_rules.panels(page, NAME)
page = page.replace('</main>', '</main>' + footer, 1)   # the first one: Eastbourne's tide table has a <main> of its own further down

# the calendar's Line-up buttons open the line-up page (they called the old tabs)
if DUX:
    page = once(page, "show('lineup',false,true);", "if(window.EV&&EV.go)EV.go('line-up');", 'calendar line-up buttons')
# the quick checker's reading list named a section that has gone, so it names the page it opens
if not S.KEEP_REMOVED:
    page = once(page, 'see:"What you\'ll see"', 'see:"Aircraft line-up"', 'quick checker line-up')
# planner: no flightline walk after it has closed
if DUX:
    page = once(page, "steps.push([Math.max(at+20,555),'Flightline walk',", "if(at+20>690) tips.push('The flightline closes at about 12:00, so I would arrive earlier if you want to walk it.'); else steps.push([Math.max(at+20,555),'Flightline walk',", 'planner flightline')
if DUX:
    page = once(page, 'Calculated for IWM Duxford on each 2027 show date, with the crowd facing south south east.', 'Calculated for IWM Duxford on each 2027 show date, with the crowd facing south south east. For the two day shows I’ve used the Saturday, and the Sunday is within about five minutes.', 'sun note')

# traders box: fill the space beside the navy card while nobody is listed
page = once(page, "body = '<div class=\"empty\"><h3>The first traders", "body = '<style>.main{display:flex;flex-direction:column}.empty{flex:1;display:flex;flex-direction:column;justify-content:center}</style><div class=\"empty\"><h3>The first traders", 'traders box')

if DUX:
    # By train: the Park and Ride option (train, then the free shuttle) goes last (Jack, 29 Dec 2026)
    i, j = page.index("    {id:'rail-shuttle',"), page.index("    {id:'rail-", page.index("    {id:'rail-shuttle',") + 9)
    k = page.index("    {g:'By bus'", j)
    if not i < j < k or k - i > 12000 or not page[i:j].rstrip().endswith('},') or not page[j:k].rstrip().endswith('},'):
        raise SystemExit('Train options not where expected')
    page = page[:i] + page[j:k] + page[i:j] + page[k:]

    # By bus: Jack asked for local buses first, then the Park and Ride shuttle (29 Dec 2026)
    i, j = page.index("    {id:'bus-pr',"), page.index("    {id:'bus-local',")
    k = page.index("    {g:", j)
    if not i < j < k or k - i > 9000 or not page[i:j].rstrip().endswith('},') or not page[j:k].rstrip().endswith('},'):
        raise SystemExit('Bus options not where expected')
    page = page[:i] + page[j:k] + page[i:j] + page[k:]

# Wix runs the page's scripts inside a function, where a plain var isn't shared. The new pages read the show list from window
page = once(page, 'var SW_SHOWS=', 'var SW_SHOWS=window.SW_SHOWS=', 'show list for Wix') if 'var SW_SHOWS=[' in page else once(page, 'var SW_SHOWS =', 'var SW_SHOWS = window.SW_SHOWS =', 'show list for Wix')

# The Americans: its own words say the 2027 times aren't confirmed, so the times say so too
if DUX:
    page = once(page, "swFmt(s.gates[1])+'</dd></div><div><dt>Flying</dt><dd>'+fly+' (approx.)</dd></div>", "swFmt(s.gates[1])+(s.id==='americans'?' (to be confirmed)':'')+'</dd></div><div><dt>Flying</dt><dd>'+fly+(s.id==='americans'?' (to be confirmed)':' (approx.)')+'</dd></div>", 'Americans times')
if DUX:
    page = once(page, "tips=[], warn='';", "tips=[], warn=''; if(s.id==='americans') tips.push('The opening times for this one are still to be confirmed for 2027, so please check the official page before you plan around these.');", 'Americans planner')

# the two sections he took off the live page: the page's own script removes them, unless the switch in show.py brings them back
if S.KEEP_REMOVED:
    page = once(page, "['postcard','whatyousee'].forEach(function(id){", "[].forEach(function(id){", 'removed sections')

# the live transport look comes from two shared scripts that only start on Jack's GitHub address or the Wix site. The
# preview has to look right wherever it is opened, so it carries copies of them that always start. On the site, the live
# page's own script tags do this job.
flow = '<script>window.__flowHere="/%s";window.__siteFlowTag=1;</script>' % S.PATH
for name in ('transport-clean', 'transport-look'):
    page = once(page, '<script src="https://jskedge1.github.io/airshow-pages/%s.js" defer></script>' % name, '', name + ' tag')
    code = read(HERE, 'live-scripts', name + '.js')
    if name == 'transport-clean':
        code = once(code, "var GH=/github\\.io$/i.test(location.hostname);", 'var GH=true;', 'transport-clean start')
    if '</script' in code.lower():
        raise SystemExit(name + ' cannot be put inside the page')
# on the live page they run once the page has been read, just before the other scripts' own start. The order matters,
    # because they copy colours the others go on to change, so event.js runs them first thing
    flow += '\n<script id="live-%s">\n(window.EV_LIVE=window.EV_LIVE||[]).push(function(){\n%s\n});\n</script>' % (name, code)

# on phones the live page lightens dark boxes in the sections, and it does that as the page loads. It finds them through
# this empty slot's parent, so the slot moves into the main part. It is kept to the transport section, so Getting here
# looks as it does live and the new pages keep their own colours.
page = once(page, '<div class="nz-notice-slot" id="nzNoticeSlot"></div>', '', 'notice slot')
page = once(page, '<main id="evMain">', '<main id="evMain"><div class="nz-notice-slot" id="nzNoticeSlot" hidden></div>', 'notice slot place')
page = once(page, "root.querySelectorAll('.fold-in *, #nzNoticeSlot *')", "root.querySelectorAll('#travel *, #nzNoticeSlot *')", 'phone boxes')

# the photo beside each spot on the map gets its own description (it had none)
if DUX:
    page = once(page, "var im=document.createElement('img');im.src=s;im.alt='';ph.appendChild(im);",
                "var im=document.createElement('img');im.src=s;im.alt=(document.querySelector('img[data-pic=\"'+PIC[n]+'\"][alt]')||{}).alt||%s;ph.appendChild(im);" % json.dumps(S.PHOTOS['spitfire_pan'][1], ensure_ascii=False), 'spot photo')

# the framed parts (quick checker, scores and so on) take the new type and lose their own headings
page = once(page, '<template id="rfySrc">', '<template id="rfySrc"><!--ev-->', 'framed parts')
i = page.index('</template>', page.index('<template id="rfySrc">'))
page = page[:i] + '<style id="ev-frame">%s</style>' % read(HERE, 'frame.css') + page[i:]

# the older sheets use very strong selectors, so every rule here that starts #evMain is made stronger still
# Jack: no page shows when something was last checked
from undate import undate
page = undate(page)
if True:  # and no "when I last checked" either, on any guide
    page = re.sub(r" ?I last checked [^<.]{0,120}20\d\d\.", '', page)
    page = re.sub(r'\bWhen I last checked,? (?:the )?(\w)', lambda m: (('The ' if 'the ' in m.group(0) else '') + (m.group(1) if 'the ' in m.group(0) else m.group(1).upper())), page)
    page = re.sub(r',? (?:when|at the time) I last checked,(?= )', ',', page)
    page = re.sub(r',? when I last checked\b,?', '', page)
if re.search(r'[Ll]ast checked</b>|[Ll]ast checked (?:these|them|it|this|on|in)\b[^<]{0,30}20\d\d', page):
    raise SystemExit('A last checked date is still on the page')

css = (read(HERE, 'event.css') + (read(HERE, 'stay-map/stay-map.css') if STAY else '') + (read(HERE, 'seafront.css') if hasattr(S, 'SEA_WAYS') else '')).replace('#evMain ', '#evMain' + ':not(#e)' * 9 + ' ') + '\n' + read(HERE, 'sun-map.css')
main_js = read(HERE, 'sun-map.js') + '\n' + main_js + ('\n' + read(HERE, 'stay-map/stay-map.js') if STAY else '') + ('\n' + read(HERE, 'seafront.js') if hasattr(S, 'SEA_SPOTS') else '\n' + read(HERE, 'seafront-map.js') if hasattr(S, 'SEA_WAYS') else '')
page += '\n' + flow + '\n<style id="ev-css">\n%s\n</style>\n<script id="ev-js">\n%s\n</script>\n' % (css, main_js)
page = re.sub(r'<title>.*?</title>', '<title>%s | UK Airshow Guide</title>' % esc(S.SHOW), page, count=1, flags=re.S)

# nothing may still say children go free without the condition
left = [m.start() for m in re.finditer(r'15 and under (?:go |get in |went )?free(?! with a [Ss]tandard [Aa]dult ticket)', page)]
if left and DUX:
    raise SystemExit('Child ticket wording without the condition: ' + '; '.join(page[x - 60:x + 80].replace('\n', ' ') for x in left))

# the tide words in the weather panel only talk about the show on the show's own days
_DAYS = {'eastbourne': '2027-08-12 2027-08-13 2027-08-14 2027-08-15', 'blackpool': '2027-08-07 2027-08-08', 'clacton': '2027-08-26 2027-08-27', 'southport': '2027-06-26', 'ayr': '2027-09-03 2027-09-04', 'wales': '2027-07-24 2027-07-25'}.get(NAME)
if _DAYS:
    page = once(page, 'var tTxt=hiShow.length?', "var onShow=%s.indexOf(day)>-1, hiAll=tide.ext.filter(function(e){return e[0]==='High';}).map(function(e){return hm(e[1][2]);});\n        var tTxt=!onShow?'This isn’t a show day, so it’s only here to give you an idea of the tides. '+(hiAll.length?'High tide is at about '+hiAll.join(' and ')+'.':'')+' I would look again nearer the show, as the times move on by about 50 minutes a day.':hiShow.length?" % json.dumps(_DAYS.split()), 'tide words')
    page = once(page, 'font-weight="500">Show hours</text>\'', 'font-weight="500">\'+(%s.indexOf(day)>-1?\'Show hours\':\'10:00 to 19:00\')+\'</text>\'' % json.dumps(_DAYS.split()).replace('"', "\\'").replace("\\'", '"'), 'tide show hours')
# a Tube ride between two trains is a change of its own, and so is getting off it
if 'function isLink' in page or 'isLink(' in page:
    page = once(page, 'var ch = p.rail.legs.filter(function (l) { return !isLink(l.li); }).length - 1;', 'var ch = changesOn(p.rail.legs);', 'changes 1')
    page = once(page, 'var ch = Math.max(0, trains.length - 1), sn', 'var ch = changesOn(p.rail.legs), sn', 'changes 2')
    if 'ch = Math.max(0, tr.length - 1), chg = [];' in page:
        page = once(page, 'ch = Math.max(0, tr.length - 1), chg = [];', 'ch = changesOn(legs), chg = [];', 'changes 3')
    if 'function hubRow(H)' in page:
        page = once(page, "        for (var i = 0; i < legs.length; i++) {\n          var l = legs[i], L = LINES[l.li];\n          if (isLink(l.li)) {\n", "        for (var i = 0; i < legs.length; i++) {\n          var l = legs[i], L = LINES[l.li], tubeOn = i > 0 && isLink(l.li) && L[0] !== 'Walk';\n          if (isLink(l.li)) {\n", 'changes 4')
    if 'function hubRow(H)' in page:
        page = once(page, "            html += '<span class=\"jq-leg jq-x\"><i>' + (L[0] === 'Walk'", "            if (tubeOn && i < legs.length - 1) chg.push(STA[to][0]);\n            html += '<span class=\"jq-leg jq-x\"><i>' + (L[0] === 'Walk'", 'changes 5')
    page = once(page, '    function card(p, S, o) {\n', "    /* how many times you change: from one train to the next, plus one more for a Tube ride across London in between */\n    function changesOn(legs) {\n      var n = -1, tube = 0, seen = 0;\n      legs.forEach(function (l, i) {\n        if (!isLink(l.li)) { n++; seen = 1; return; }\n        if (seen && LINES[l.li][0] !== 'Walk' && legs.slice(i + 1).some(function (x) { return !isLink(x.li); }) && !(i && isLink(legs[i - 1].li) && LINES[legs[i - 1].li][0] !== 'Walk')) tube++;\n      });\n      return Math.max(0, n) + tube;\n    }\n    function card(p, S, o) {\n", 'changes 6')
# one line on the last way home board, saying which timetables the times are from
page = once(page, '<small>Leave the showground in time for these</small>', '<small>From the winter timetables that started in December 2026, or the 2026 show for Park and Ride. The summer 2027 ones aren’t out yet, so check yours again before you travel</small>', 'timetable note')
page = re.sub(r"You(?:’|&rsquo;|')ll still see them, just (?:flying )?a different (?:routine|display)\.", 'If it’s very low, they may not be able to fly at all.', page)

# packing list and settings checklist: each group is a standard info box, and the keyboard stays on the line you ticked
_tg = {'Camera & lenses': ('camera', '#32B4AF'), 'Power & storage': ('battery', '#F2B233'), 'Protection & cleaning': ('rain', '#00A6E2'),
       'Carrying': ('bag', '#6950A1'), 'Comfort': ('sun', '#D74949'), 'Planning & extras': ('list', '#32B4AF'),
       'The night before': ('moon', '#6950A1'), 'Camera settings': ('dial', '#32B4AF'), 'Before the flying starts': ('plane', '#D74949')}
_tg = json.dumps({k: [svg(i), c, '#fff' if c in ('#6950A1', '#D74949') else '#0E2131'] for k, (i, c) in _tg.items()}).replace('</', '<\\/')
page = once(page, 'function tickList(boxId,', 'var TG=' + _tg + ';\n    function tickList(boxId,', 'tick list icons')
page = once(page, """return '<div class="tgroup"><h4>'+E(g.g)+'<small>'+gd+'/'+items.length+'</small></h4>'+items.map(""",
            """var tg=TG[g.g]||TG['Planning & extras'];return '<div class="tgroup'+(gd===items.length?' all':'')+'" style="--op:'+tg[1]+';--oi:'+tg[2]+'"><h4><i aria-hidden="true">'+tg[0]+'</i><span>'+E(g.g)+'</span><small>'+gd+' of '+items.length+'</small></h4><div class="tlist">'+items.map(""", 'tick list boxes')
page = once(page, """'</span></label>';
        }).join('')+'</div>';
      }).join('');
      var bar=document.getElementById(barId);""", """'</span></label>';
        }).join('')+'</div></div>';
      }).join('');
      var bar=document.getElementById(barId);""", 'tick list end')
page = once(page, "delete ticks[c.dataset.id];save(key,ticks);renderKit();};", "delete ticks[c.dataset.id];save(key,ticks);renderKit();var again=box.querySelector('[data-id=\"'+c.dataset.id+'\"]');if(again)again.focus({preventScroll:true});};", 'tick list focus')
# the lists print from a clean sheet of their own, so the site's menu and footer can't sit on top. If the browser blocks it, the page prints as before
_pc = '@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:10pt/1.35 Barlow,Arial,sans-serif;color:#000}h1{font-size:22pt;line-height:1.1;margin:0 0 3pt}.meta{margin:0 0 10pt;font-size:9pt;color:#333}h2{font-size:15pt;margin:0 0 8pt;padding-bottom:3pt;border-bottom:1.5pt solid #13293C;color:#13293C}h2.pb{break-before:page}.cols{columns:2;column-gap:22pt}.grp{break-inside:avoid;margin:0 0 12pt}h3{font-size:11pt;margin:0 0 4pt}.grp p{margin:0 0 5pt;padding-left:16pt;text-indent:-16pt}.grp p span{display:inline-block;width:16pt;text-indent:0;font-size:12pt}'
page = once(page, "document.body.classList.add('print-kit');\n      window.print();", """var w=null; try{w=window.open('','_blank');}catch(e){}
      if(w&&w.document){
        w.document.open(); w.document.write('<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My airshow photography lists</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;700;800&display=swap"><style>%s</style></head><body>'+p.innerHTML+'</body></html>'); w.document.close();
        p.innerHTML=''; setTimeout(function(){try{w.focus();w.print();}catch(e){}},700); return;
      }
      document.body.classList.add('print-kit');
      window.print();""" % _pc, 'print my lists')
page = once(page, "for(var k in ticks)delete ticks[k];save(key,ticks);renderKit();};", "for(var k in ticks)delete ticks[k];save(key,ticks);renderKit();bar.querySelector('button').focus({preventScroll:true});};", 'tick list clear focus')

# corrections from the fact check. Each one is (words on the page, what they become, why and where it was read)
_f = os.path.join(HERE, 'facts', NAME + '.py')
if os.path.exists(_f):
    _g = {}; exec(compile(read(HERE, 'facts/' + NAME + '.py'), _f, 'exec'), _g)
    _miss = []
    for _old, _new, _why in _g['FACTS']:
        _pat = re.escape(_old)      # plain words match however the page writes its apostrophes, pound signs and spaces
        for _a, _b in (("'", "(?:’|'|&rsquo;|&#x27;|&#39;|\\\\u2019)"), ('&', '&(?:amp;)?'), ('£', '(?:£|&pound;)'), ('\\ ', '(?:\\s|&nbsp;)+')):
            _pat = _pat.replace(re.escape(_a) if _a == '&' else _a, _b) if _a != '&' else re.sub(r'\\?&(?!(?:rsquo|#x27|#39|pound|nbsp);)', lambda m: _b, _pat)
        page, _k = re.subn(_pat, lambda m: _new if _why.startswith('RAW') else _new.replace("'", '’'), page)      # RAW is code, so its quotes stay as they are
        if not _k: _miss.append(_old[:110])
    if _miss:
        raise SystemExit('%d corrections not found:\n  %s' % (len(_miss), '\n  '.join(_miss)))

if WIX:
    page = page.replace('duxford-event-pages-src/', 'https://jskedge1.github.io/airshow-pages/previews/duxford-event-pages-src/')

with open(OUT, 'w', encoding='utf-8', newline='') as f:
    f.write(page)
assert read(ROOT, S.SOURCE) == src
print('Wrote %s, %.2f MB, %d pages, %d sections' % (OUT, len(page.encode()) / 1e6, len(S.VIEWS), len(placed)))
