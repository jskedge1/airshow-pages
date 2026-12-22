#!/usr/bin/env python3
"""Version B design, live (22 Dec 2026).

Two pages in the version B design (square corners, structured grid, the guide's navy, teal and red, Barlow),
approved by Jack from the "Stonehenge Campsite redesign" preview:

    previews/big-guide-to-riat-src/version-b/camping/stonehenge-campsite.html
        The Stonehenge Campsite page. golive.py uses this file in place of the preview build's own page,
        so run golive.py after this script:  python3 previews/big-guide-to-riat-src/golive.py
    food-and-drink.html
        The Food and drink planning guide (Wix page /foodanddrinkatairshows), written straight to the live file.

The words, rules and prices are the ones on the pages before the redesign. Edit the templates here and run:
    python3 previews/version-b-src/build.py
"""
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
GH = "https://jskedge1.github.io/airshow-pages/"

ICO = lambda d: ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
                 'stroke-linecap="square" aria-hidden="true"><path d="%s"/></svg>' % d)
ARROW, DOWN, OUT = ICO("M4 12h15M13 6l6 6-6 6"), ICO("M12 4v15M6 13l6 6 6-6"), ICO("M14 4h6v6M20 4l-9 9M18 14v6H4V6h6")


def read(name):
    return (HERE / name).read_text(encoding="utf8")


def common(s):
    """Live versions: no preview ribbon or preview search tag; colours also reach the shadow root on Wix."""
    s = re.sub(r'<div class="rib">.*?</div></div>\n', "", s, count=1, flags=re.S)
    s = re.sub(r'<meta name="claude:search" content="[^"]*">\n', "", s)
    s = s.replace(":root{color-scheme:light;", ":root,:host,.ae-body{color-scheme:light;", 1)
    return s.replace("{{ARROW}}", ARROW).replace("{{DOWN}}", DOWN).replace("{{OUT}}", OUT)


def campsite():
    s = read("b-template.html")
    s = s.replace("{{RADAR}}", read("radar.svg.part"))
    # phone list for the show week: the two quiet days just say the campsite is open
    s = s.replace("`<span class=\"e\">${d.d === 12 ? 'Campsite opens' : 'Arrive early'}</span>`}${d.x ? `<p>${esc(d.x)}</p>` : ''}<p class=\"op\">Campsite open</p>",
                  "`<span class=\"e\">${d.d === 12 ? 'Campsite opens' : 'Campsite open'}</span>`}${d.x ? `<p>${esc(d.x)}</p>` : ''}${d.pv || d.fly ? '<p class=\"op\">Campsite open</p>' : ''}")
    s = common(s)
    # the site header above already carries the logo, so the guide's tab bar starts with its tabs
    s = re.sub(r'\s*<a class="logo" href="https://www.ukairshowguide.co.uk/"[^>]*><img[^>]*></a>', '', s, count=1)
    s = s.replace("<title>Stonehenge Campsite, version B</title>",
                  "<title>Stonehenge Campsite: camping for RIAT 2027 | The Big Guide to UK Airshows</title>\n"
                  '<meta name="description" content="A four acre family run site three miles from Stonehenge, with glamping, bell tents, tent and motorhome pitches, and its own coach to the Air Tattoo.">')
    # photos: the page sits in camping/, the photos in the guide's img/ folder (golive.py makes them full addresses)
    s = re.sub(r'(src|href)="img/', r'\1="../img/', s)
    s = s.replace("src=\"img/${x[0]}\"", "src=\"${IMG}${x[0]}\"").replace("'img/' + PH[at][0]", "IMG + PH[at][0]")
    s = s.replace("const $ = i => document.getElementById(i);",
                  "const IMG = '" + GH + "big-guide-to-riat/img/';\nconst $ = i => document.getElementById(i);", 1)
    assert "{{" not in s and "'img/" not in s and '"img/' not in s
    out = ROOT / "previews" / "big-guide-to-riat-src" / "version-b" / "camping" / "stonehenge-campsite.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(s, encoding="utf8")
    return out


FOOD_IMG = {
    "img/food/food-vans-bar-bus.jpg": "https://static.wixstatic.com/media/a0546b_e3a4fc3770d246968e0ec41c1b8a32d2~mv2.jpg",
    "img/food/riat-crowd-line.jpg": "https://static.wixstatic.com/media/a0546b_f5be3449a2f84911955bf06c011fb80f~mv2.jpg",
    "img/food/hurricanes-deckchairs.jpg": "https://static.wixstatic.com/media/a0546b_f649b8e5e1644a3492f6069ce077aea6~mv2.jpg",
    "img/food/family-picnic-rug.jpg": GH + "food-img/family-picnic-rug.jpg",
    "img/food/trolley-cool-box.jpg": GH + "food-img/trolley-cool-box.webp",
    "img/food/water-station.jpg": GH + "food-img/water-station.webp",
    "img/food/food-vans.jpg": GH + "food-img/food-vans.webp",
    "img/food/food-stalls.jpg": GH + "food-img/food-stalls.webp",
}
SEO = """<!-- seo: matches the Wix page on ukairshowguide.co.uk -->
<meta name="description" content="What food and drink to expect at UK airshows, why it pays to take a picnic, and tips for avoiding the lunchtime queues.">
<link rel="canonical" href="https://www.ukairshowguide.co.uk/foodanddrinkatairshows">
<meta property="og:url" content="https://www.ukairshowguide.co.uk/foodanddrinkatairshows">
<meta property="og:title" content="Food and Drink at Airshows | The Big Guide to UK Airshows">
<meta property="og:description" content="What food and drink to expect at UK airshows, why it pays to take a picnic, and tips for avoiding the lunchtime queues.">
<meta property="og:site_name" content="The Big Guide to UK Airshows">
<meta property="og:type" content="website">
<meta property="og:image" content="https://static.wixstatic.com/media/a0546b_e9ac2e401b564c6083fb2a13997c3349~mv2.png">
<meta name="twitter:card" content="summary_large_image">
<!-- /seo -->
"""


def food():
    b = read("b-template.html")
    css = b[b.find("<style>") + 7:b.find("/* radar map")]
    s = read("food-template.html").replace("{{BCSS}}", css)
    s = common(s)
    s = s.replace("<title>Food and drink at airshows, version B</title>",
                  "<title>Food and Drink at Airshows | The Big Guide to UK Airshows</title>")
    s = s.replace("</style>\n</head>", "</style>\n" + SEO + "</head>", 1)
    for k, v in FOOD_IMG.items():
        s = s.replace(k, v)
    # the kit calculator card, as on the page before
    s = s.replace('<div id="slot-m"></div>\n  </section>',
                  '<div id="slot-m"></div>\n    <div style="margin-top:24px"><ukag-kit-link data-list="food-and-drink"></ukag-kit-link></div>\n  </section>', 1)
    i = s.rfind("</body>")
    s = (s[:i] + '<script src="' + GH + 'kit-link.js"></script>\n'
         '<script src="' + GH + 'back-tab.js" defer></script>\n'
         '<script src="' + GH + 'section-links.js" defer></script>\n' + s[i:])
    s = s.rstrip("\n") + '\n<script src="' + GH + 'site-flow.js" defer></script>\n'
    s = s.replace("<head>", "<head>\n<!-- Built by previews/version-b-src/build.py from food-template.html. Edit the template and rebuild, not this file. -->", 1)
    assert "{{" not in s and 'src="img/' not in s, "relative photo left"
    out = ROOT / "food-and-drink.html"
    out.write_text(s, encoding="utf8")
    return out


if __name__ == "__main__":
    for p in (campsite(), food()):
        print("wrote", p.relative_to(ROOT))
