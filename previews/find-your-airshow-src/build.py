#!/usr/bin/env python3
"""Builds the three Find your Air Show design previews.

Each design-*.html template holds its own look and its window.FYA_VIEW drawing code.
The shared pieces (SEO tags, radar, Before You Go links and core.js with the live show
data) are dropped in at the {{...}} markers. Output: previews/find-your-airshow/<name>.html

    python3 previews/find-your-airshow-src/build.py
"""
import json
import pathlib

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent / "find-your-airshow"

SEO = """<meta name="description" content="Browse UK airshows and open a visitor guide for each one, with dates, getting there, parking, where to watch and photography tips.">
<link rel="canonical" href="https://www.ukairshowguide.co.uk/air-shows-guides">
<meta property="og:url" content="https://www.ukairshowguide.co.uk/air-shows-guides">
<meta property="og:title" content="Featured Airshows 2027 | The Big Guide to UK Airshows">
<meta property="og:description" content="Browse UK airshows and open a visitor guide for each one, with dates, getting there, parking, where to watch and photography tips.">
<meta property="og:site_name" content="The Big Guide to UK Airshows">
<meta property="og:type" content="website">
<meta property="og:image" content="https://static.wixstatic.com/media/a0546b_e9ac2e401b564c6083fb2a13997c3349~mv2.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>"""

CAR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 16v-4l2-5h14l2 5v4zM3 16v2h3v-2M18 16v2h3v-2M7 13h.01M17 13h.01"/></svg>'
TRAIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM4 11h16M8 21l2-3M16 21l-2-3M8 15h.01M16 15h.01"/></svg>'
ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'

RADAR_SCOPE = '<div class="scope" role="img" aria-label="Small radar showing featured airshows around your home city" id="scope"></div>'

RADAR_PANEL = f"""<label class="r-lbl" for="home">Home city</label>
<select class="homesel" id="home"></select>
<div class="mode" role="group" aria-label="How you are travelling">
<button type="button" class="mbtn on" data-mode="car" aria-pressed="true">{CAR}By car</button>
<button type="button" class="mbtn" data-mode="train" aria-pressed="false">{TRAIN}By train</button>
</div>
<div class="rs">
<div class="kv"><span>Selected</span><span id="rs-sel"></span></div>
<div class="kv"><span id="rs-legl"></span><span id="rs-legv"></span></div>
<div class="kv"><span>Show day weather</span><span id="rs-wx"></span></div>
<div class="kv"><span>Closest show</span><span id="rs-close"></span></div>
</div>
<p class="rnote" id="rs-note"></p>
<a class="r-open" id="rs-open" href="#" target="_top"><span>Open guide</span>{ARROW}</a>"""

LINKS_DATA = [
    ("planning-your-first-airshow", "Planning your first airshow", "Start here if you are new"),
    ("uk-airshow-calendar", "UK Airshow Calendar", "Every show by date"),
    ("airshow-map", "UK Airshow Map", "Shows, railways and motorways"),
    ("camping-at-airshows", "Camping at Airshows", "Campsites and what to pack"),
    ("airshow-photography-hub", "Airshow Photography Hub", "Settings, kit and where to stand"),
    ("airshow-news", "Airshow News", "The latest from every show"),
    ("my-airshow-hub", "My Airshow Hub", "Your saved shows and trip plans"),
]
LINKS = "\n".join(
    f'<li><a href="https://www.ukairshowguide.co.uk/{p}" target="_top"><span><b>{t}</b><small>{s}</small></span><i aria-hidden="true">{ARROW}</i></a></li>'
    for p, t, s in LINKS_DATA
)


def main():
    data = json.loads((SRC / "live-data.json").read_text())
    core = (SRC / "core.js").read_text().replace("/*@FALLBACK@*/[]", json.dumps(data, ensure_ascii=False))
    OUT.mkdir(exist_ok=True)
    for tpl in sorted(SRC.glob("design-*.html")):
        html = tpl.read_text()
        for key, val in {"SEO": SEO, "RADAR_SCOPE": RADAR_SCOPE, "RADAR_PANEL": RADAR_PANEL,
                         "LINKS": LINKS, "CORE": core}.items():
            html = html.replace("{{" + key + "}}", val)
        assert "{{" not in html, tpl.name
        (OUT / tpl.name).write_text(html)
        print("wrote", (OUT / tpl.name).relative_to(SRC.parent.parent))


if __name__ == "__main__":
    main()
