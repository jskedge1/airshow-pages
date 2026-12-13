#!/usr/bin/env python3
"""Bring the custom-built planning pages into the same type style as the rest: Barlow only, normal case,
no wide letter spacing, square corners, and headings sized for Barlow (it is wider than the condensed font).
Run once per page:  python3 guides-src/typepass.py page.html ...   A page already done is skipped."""
import re, sys
MARK = '<!-- guides: one type style, 12 Dec 2026 -->'
COND = re.compile(r'Barlow Condensed|var\(--c\)')
def scale(v, k):
    return re.sub(r'(\d*\.?\d+)(px|vw|rem)', lambda m: f'{float(m[1]) * k:.2f}'.rstrip('0').rstrip('.') + m[2], v)
def rule(m):
    sel, body = m[1], m[2]
    last = sel.strip().split(',')[0].strip().split()[-1:] or ['']
    if '--c:' in body: return m[0]
    if COND.search(body) or re.match(r'^h[123]\b', last[0]):
        def fs(x):
            v = x[2]; px = [float(n) for n in re.findall(r'(\d*\.?\d+)px', v)]
            return x[1] + (scale(v, .8) if px and max(px) >= 24 else scale(v, .88) if px and max(px) >= 19 else v)
        body = re.sub(r'(font-size:\s*)([^;}]+)', fs, body)
        body = re.sub(r'(font:\s*(?:italic )?\d{3} )((?:clamp\([^)]*\)|[\d.]+px))(/[\d.]+)?', lambda x: fs(['', x[1], x[2]]) + ('/1.15' if x[3] else ''), body)
        body = re.sub(r'line-height:\s*(?:0?\.\d+|1(?:\.0\d?)?)(?=[;}]|$)', 'line-height:1.15', body)
        body = re.sub(r'font-weight:\s*800', 'font-weight:700', body); body = re.sub(r'(font:\s*)800', r'\g<1>700', body)
    return sel + '{' + body + '}'
def css(t):
    t = re.sub(r'([^{}]+)\{([^{}]*)\}', rule, t)
    t = re.sub(r'(--c:\s*)["\']Barlow Condensed["\'],\s*', r'\1', t)
    t = re.sub(r'["\']Barlow Condensed["\'](,\s*["\']?Barlow["\']?)?', '"Barlow"', t)
    t = re.sub(r'text-transform:\s*uppercase', 'text-transform:none', t)
    t = re.sub(r'letter-spacing:\s*-?[\d.]+(?:em|px)', 'letter-spacing:0', t)
    return re.sub(r'border-radius:\s*(?!0|50%|var|300px)[\d.]+px(?:\s+[\d.]+(?:px)?){0,3}', 'border-radius:0', t)
for f in sys.argv[1:]:
    s = open(f).read()
    if MARK in s: print('already done', f); continue
    s = re.sub(r'(?s)(<style[^>]*>)(.*?)(</style>)', lambda m: m[1] + css(m[2]) + m[3], s)
    s = re.sub(r'&(?:amp;)?family=Barlow\+Condensed:wght@[\d;]+', '', s)
    s = s.replace('</head>', MARK + '\n</head>', 1) if '</head>' in s else MARK + '\n' + s
    open(f, 'w').write(s); print('done', f, 'condensed left:', len(re.findall('Barlow.Condensed', s)))
