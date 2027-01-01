#!/usr/bin/env python3
"""Pip's Kids' Corner for the 12 show pages (12 Dec 2026).

  python3 previews/kids-corner-src/build_kids.py            all shows
  python3 previews/kids-corner-src/build_kids.py cosford    one show
  python3 previews/kids-corner-src/build_kids.py --check    changes nothing, says what would change

Puts the same section (and the same kids-js script) into camping-layout/<show>.html and
previews/<show>-new-design-src/live-source.html. It only ever replaces what is between <section ... id="kids" ...> and
its </section>, and the <script id="kids-js"> block. Safe to run again.

  planes.json    the aircraft: photo, words, credit, and which cards each show has
  words.json     each show's words for children, plus the page's own tips, badge and saved-tick key
  pip-svgs.json  Pip's drawings, made once from pip/mascot.js (classes renamed from pip- to pk-)
  kids.css / kids.js   the styles and the script
"""
import json, os, re, sys
from html import escape

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
BASE = 'https://jskedge1.github.io/airshow-pages/'
PIP_PAGE = 'https://www.ukairshowguide.co.uk/meet-pip'
CARDS_PAGE = 'https://www.ukairshowguide.co.uk/aircraft-spotter-cards'
read = lambda n: open(os.path.join(HERE, n), encoding='utf8').read()
PL, WD, PIP = json.loads(read('planes.json')), json.loads(read('words.json')), json.loads(read('pip-svgs.json'))
EPISODES = {1: 'The Big Sky Day', 2: 'Pip’s Big New Job', 3: 'Gilly’s First Show', 4: 'Pip’s Trip to Cosford', 7: 'The Surprise Guest'}
HELIS, TEAMS = {'chinook', 'apache', 'wildcathelo'}, {'reds', 'raven', 'wingwalker'}

# a simple hot air balloon in Pip's colours and 3px ink line
BALLOON = ('<svg class="pk-draw" viewBox="0 0 320 180" role="img" aria-label="__ALT__"><path fill="#BFE6F2" d="M0 0h320v180H0z"/>'
  '<g fill="#fff" stroke="#10202F" stroke-width="3" stroke-linejoin="round"><path d="M26 64q2-13 15-12 5-13 19-9 12-6 17 7 13 0 12 14z"/><path d="M236 106q2-13 15-12 5-13 19-9 12-6 17 7 13 0 12 14z"/></g>'
  '<g stroke="#10202F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path fill="#1F4E8C" d="M160 12c-36 0-58 25-58 54 0 30 26 46 42 66h32c16-20 42-36 42-66 0-29-22-54-58-54z"/>'
  '<path fill="#32B4AF" d="M160 12c-24 0-36 25-36 54 0 30 16 46 26 66h20c10-20 26-36 26-66 0-29-12-54-36-54z"/><path fill="#FFC23A" d="M160 12c-10 0-15 25-15 54 0 30 7 46 11 66h8c4-20 11-36 11-66 0-29-5-54-15-54z"/>'
  '<path fill="none" d="M146 132l3 18M174 132l-3 18"/><path fill="#D74949" d="M145 150h30l-3 20h-24z"/><path fill="none" d="M147 158h26"/></g></svg>')

ICONS = {
 'prop': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8C9 7 9.500 2.500 12 2.500S15 7 12 9.800M12 14.200c3 2.800 2.500 7.300 0 7.300s-3-4.500 0-7.300M9.800 12C7 15 2.500 14.500 2.500 12S7 9 9.800 12M14.200 12c2.800-3 7.300-2.500 7.300 0s-4.500 3-7.300 0"/></svg>',
 'noise': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500v5h4l5 4v-13l-5 4zM15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.200a8.200 8.200 0 0 1 0 11.600"/></svg>',
 'draw': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.200-5L16 4.200a2 2 0 0 1 2.800 0l1 1a2 2 0 0 1 0 2.800L9 18.800zM14 6.200l3.800 3.800"/></svg>'}
GAMES = [
 ('prop', '', 'Count the propellers', 'Pick a plane. How many propellers can you count? See who can find the plane with the most.'),
 ('noise', 't', 'Make the noise', 'Choose a plane and make its engine noise. Can your family guess which plane you are?'),
 ('draw', 'r', 'Draw your favourite', 'Draw the plane you like best. What colours will you use? Give it a funny name!')]


def css():
    """kids.css with every selector tied to the section and every line made important (see the note in that file)"""
    src = re.sub(r'/\*.*?\*/', '', read('kids.css'), flags=re.S)
    S = '#kids' * 6
    out, i = [], 0

    def split(sel):                       # commas outside brackets only
        parts, depth, cur = [], 0, ''
        for c in sel:
            depth += c in '([' ; depth -= c in ')]'
            if c == ',' and not depth: parts.append(cur); cur = ''
            else: cur += c
        return [p.strip() for p in parts + [cur]]

    def rule(sel, decl):
        ds = []
        for d in filter(None, (x.strip() for x in re.split(r';(?![^()]*\))', decl))):
            ds.append(d[:-1] if d.endswith('~') else d if d.startswith('--') else d + '!important')
        return ','.join(S + p[1:] if p.startswith('&') else S + ' ' + p for p in split(sel)) + '{' + ';'.join(ds) + '}'

    def block(a, b):
        i, o = a, []
        while True:
            j = src.find('{', i, b)
            if j < 0: return o
            head, depth, k = src[i:j].strip(), 1, j + 1
            while depth: depth += {'{': 1, '}': -1}.get(src[k], 0); k += 1
            if head.startswith('@keyframes'): o.append(head + re.sub(r'\s+', ' ', src[j:k]))
            elif head.startswith('@'): o.append(head + '{' + '\n'.join(block(j + 1, k - 1)) + '}')
            else: o.append(rule(head, src[j + 1:k - 1]))
            i = k
    return '<style id="pk-css">/* Pip\'s Kids\' Corner: made by previews/kids-corner-src/build_kids.py, change kids.css there */\n' + '\n'.join(block(0, len(src))) + '\n</style>'


def cards_for(show):
    out = []
    for c in PL['shows'][show]['cards']:
        p = dict(PL['planes'][c[1]]); p.update(c[2] if len(c) > 2 else {}); p.update(k=c[0], id=c[1]); out.append(p)
    return out


def section(show, tag):
    w, cards = WD['shows'][show], cards_for(show)
    n, f = len(cards), len(w['finds'])
    total = n + f
    L = []; a = L.append
    pic = lambda p: (BALLOON.replace('__ALT__', escape(p['alt'])) if p.get('draw') else
        f'<img src="{BASE}{p["photo"]}" alt="{escape(p["alt"])}" width="640" height="360" loading="lazy">') + \
        ('<span class="cm-credit pk-cm">© Chris Murgatroyd</span>' if p.get('cm') else '')
    pip = lambda pose, cls='', i='': f'<span class="pk-pip{cls}"{i}>{PIP[pose]}</span>'
    a(tag); a(css()); a('<div class="pk" id="pk">')
    a('''<div class="pk-board">
  <svg class="pk-swoosh" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 290q300 20 560 -120t300 -150" fill="none" stroke="#D74949" stroke-width="14" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M-20 322q320 10 590 -130t270 -130" fill="none" stroke="#32B4AF" stroke-width="14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
  <div class="pk-in">
    <div>
      <h2>P<span class="pk-i">i</span>p’s Kids’ Corner</h2>''')
    a(f'''      <p class="pk-intro">{w['intro']}</p>
      <div class="pk-jump"><button type="button" class="pk-btn sun" data-pk-go="pkPlanes">Find the planes</button><button type="button" class="pk-btn" data-pk-go="pkQuizH">Play the quiz</button><button type="button" class="pk-btn pk-print">Print the card</button></div>
    </div>
    <div class="pk-art"><p class="pk-bub down">{w['hi']} <span class="pk-nw">I’m Pip.</span></p>{pip('hello', ' pk-wave')}</div>
  </div>
</div>''')
    a(f'''<div class="pk-sec"><div class="pk-in">
  <h3 id="pkPlanes">{w.get('sky', 'Planes you might see')}</h3>
  <p class="pk-lead">The planes can change, so you might see some of these and not others. Tap a card when you spot one!</p>
  <p class="pk-tally">You have spotted 0 of {total}</p>
  <ul class="pk-cards{' six' if n == 6 else ''}">''')
    for p in cards:
        a(f'''    <li class="pk-card"><div class="pk-ph">{pic(p)}</div><div class="pk-tx"><h4>{p['name']}</h4><p class="pk-how"><b>How to spot it</b> {p['look']}</p><p class="pk-wow"><b>Wow!</b> {p['wow']}</p></div><button type="button" class="pk-saw" data-k="{p['k']}" aria-pressed="false"><span class="pk-box" aria-hidden="true"></span><span class="pk-lab">I saw it!</span><span class="pk-vh"> {p['name']}</span></button></li>''')
    a(f'''  </ul>
</div></div>
<div class="pk-sec"><div class="pk-in">
  <h3>More things to find</h3>
  <p class="pk-lead">Not everything on your mission can fly. Look all around you!</p>
  <p class="pk-tally">You have spotted 0 of {total}</p>
  <ul class="pk-finds">''')
    for k, name, hint in w['finds']:
        a(f'''    <li><button type="button" class="pk-find" data-k="{k}" aria-pressed="false"><span class="pk-box" aria-hidden="true"></span><span><b>{name}</b><span>{hint}</span></span></button></li>''')
    a(f'''    <li class="pk-more w4{-f % 4} w2{-f % 2}">{pip('tip')}<span>Found something else? Show your grown-up!</span></li>
  </ul>''')
    a(f'''  <div class="pk-score" id="pkScore">
    {pip('map', i=' id="pkFace" data-pose="map"')}
    <div class="pk-sc">
      <h3>Your score</h3>
      <p class="pk-n"><b id="pkN">0</b><span>of <span id="pkT">{total}</span> spotted</span></p>
      <div class="pk-bar" aria-hidden="true"><i id="pkBar"></i></div>
      <p class="pk-bub side" id="pkSay" aria-live="polite">I am ready when you are. Tap a card when you spot something!</p>
      <div class="pk-done" id="pkDone" hidden><b>{w['badge']}</b><span>{w['badge_text']}</span></div>
      <div class="pk-act"><button type="button" class="pk-btn sun pk-print">Print the card</button><button type="button" class="pk-btn line" id="pkReset">Start again</button></div>
      <p class="pk-save">Your ticks are saved on this phone, so you can keep going all day.</p>
    </div>
  </div>
</div></div>''')
    a(f'''<div class="pk-sec"><div class="pk-in">
  <h3 id="pkQuizH">Pip’s plane quiz</h3>
  <p class="pk-lead">Stuck? Have a peek at the cards. All the answers are there!</p>
  <div class="pk-quiz">
    <div class="pk-qh">{pip('tip', i=' id="pkQpip" data-pose="tip"')}<p class="pk-bub side" id="pkQsay" aria-live="polite">I have some questions for you!</p></div>
    <div class="pk-qb"><div class="pk-ph pk-qph" id="pkQph"><span class="pk-q" aria-hidden="true">?</span></div>
      <div><p class="pk-qc" id="pkQc">Question 1 of {len(w['quiz'])}</p><h4 id="pkQt" tabindex="-1">Are you ready?</h4><div class="pk-opts" id="pkQo"></div><button type="button" class="pk-btn sun pk-next" id="pkQn" hidden>Next question</button></div>
    </div>
  </div>
</div></div>
<div class="pk-sec"><div class="pk-in">
  <h3>Games to play while you wait</h3>
  <ul class="pk-games">''')
    for ic, c, t, d in GAMES:
        a(f'    <li><span class="pk-ic {c}">{ICONS[ic]}</span><h4>{t}</h4><p>{d}</p></li>')
    a(f'''  </ul>
</div></div>
<div class="pk-ears"><div class="pk-in">{pip('loud', ' pk-wave')}
  <div><p class="pk-bub side">When it gets loud, my ear defenders go on.</p><p class="pk-say">Put yours on too, then give your grown-up a thumbs up. Now you are ready for the noisy ones!</p></div>
</div></div>
<div class="pk-sec"><div class="pk-in">
  <h3>More from Pip</h3>
  <p class="pk-lead">Ask your grown-up if you can watch one of my cartoons.</p>
  <ul class="pk-eps">''')
    for e in w['covers']:
        a(f'    <li><a class="pk-ep" href="{PIP_PAGE}" target="_top"><img src="{BASE}pip/episodes/episode-{e}-cover.jpg" alt="Picture from the cartoon {EPISODES[e]}" width="960" height="540" loading="lazy"><b>{EPISODES[e]}</b><span>Watch Pip’s cartoons</span></a></li>')
    a(f'''  </ul>
  <div class="pk-prints">{pip('photo')}<div><h4>Plane cards to print</h4><p>Print my plane cards and take them with you.</p></div><a class="pk-btn sun" href="{CARDS_PAGE}" target="_top">See the plane cards</a></div>
</div></div>
<div class="pk-adults"><div class="pk-in">
  <h3>For grown-ups</h3>
  <h4>Making The Day Easier</h4>
  <div class="pk-tips">''')
    for t, d in w['tips']:
        a(f'    <div><b>{t}</b><p>{d}</p></div>')
    a(f'''  </div>
  <p class="pk-small">{w['small']}</p>
  <div class="pk-jack"><b>Jack&rsquo;s tip</b>{w['jack']}</div>
</div></div>
<div id="pkPoses" hidden>''' + ''.join(f'<span data-pose="{p}">{PIP[p].replace(" role=" + chr(34) + "img" + chr(34), "") if p != "hello" else re.sub(chr(32) + "role=.img. aria-label=.[^" + chr(34) + "]*.", " aria-hidden=" + chr(34) + "true" + chr(34), PIP[p])}</span>' for p in ('hello', 'map', 'point', 'photo', 'cheer', 'tip', 'oops')) + '</div>')
    a('</div>\n</section>')
    return '\n'.join(L)


def script(show):
    w = WD['shows'][show]; by = {p['k']: p for p in cards_for(show)}; quiz = []
    for kind, k, no in w['quiz']:
        i = by[k]['id']; assert all(x in by and x != k for x in no), (show, k, no)
        q = WD['ask'][i] if kind == 'ask' else 'Who is this?' if i in TEAMS else 'Can you name this helicopter?' if i in HELIS else 'Can you name this plane?'
        quiz.append(dict(k=k, q=q, no=no, **({'photo': 1} if kind == 'photo' else {})))
    J = lambda x: json.dumps(x, ensure_ascii=False)
    return (read('kids.js').strip().replace('__KEY__', J(w['key'])).replace('__CARD__', J(w['card']))
            .replace('__QUIZ__', J(quiz)).replace('__SKY__', w.get('sky', 'Planes you might see')).replace('__COLS__', '3' if len(by) == 6 else '4'))


def swap(html, show):
    a = re.search(r'<section class="panel" id="kids"[^>]*>', html); b = html.index('</section>', a.end()) + 10
    html = html[:a.start()] + section(show, a.group(0)) + html[b:]
    c = html.index('<script id="kids-js"'); d = html.index('</script>', c) + 9
    return html[:c] + script(show) + html[d:]


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]; check = '--check' in sys.argv
    for show in args or list(WD['shows']):
        w, cards = WD['shows'][show], cards_for(show)
        keys = [p['k'] for p in cards] + [x[0] for x in w['finds']]
        assert len(keys) == len(set(keys)), (show, 'same key twice')
        lost = [k for k in w['old_keys'] if k not in keys]; assert not lost, (show, 'lost', lost)
        for p in cards: assert p.get('draw') or os.path.exists(os.path.join(ROOT, p['photo'])), p
        for f in (f'camping-layout/{show}.html', f'previews/{show}-new-design-src/live-source.html'):
            path = os.path.join(ROOT, f)
            if not os.path.exists(path): continue   # englishriviera has no live-source.html, its page is edited directly
            old = open(path, encoding='utf8', newline='').read(); new = swap(old, show)
            if new != old and not check: open(path, 'w', encoding='utf8', newline='').write(new)
            print(('would change ' if check else 'changed ') if new != old else 'same    ', f, f'{len(cards)} photo cards, {len(w["finds"])} finds, {len(w["old_keys"])} old keys all kept')


if __name__ == '__main__': main()
