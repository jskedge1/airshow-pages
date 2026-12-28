#!/usr/bin/env python3
"""Pip's tips (28 Dec 2026): one small, still Pip with a short line, on the first timer and family guides only.

Follows the rules on the Meet Pip page: Pip "isn't on everything", and she steps aside on news, remembrance,
security, safety, medical and accessibility pages (so never on calm-visit, airshow-security or first-airshow-safety).
One tip a page, no box, no movement. The labels are Pip's three jobs from Meet Pip.

Change the words in TIPS below, then run both:
    python3 previews/version-b-src/build.py      the guides, where a template says {{PIP:key}}
    python3 previews/pip-tips/pip_tips.py        the two pages edited by hand (PAGES), between their pip-tip comments
The drawings in poses.json come from pip/mascot.js.
"""
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SITE = "https://www.ukairshowguide.co.uk"
PLAN, INFORM, PACK = ("Plan it with Pip", "#0E7C78"), ("Pip explains", "#1F4E8C"), ("Pack it, Pip!", "#B23535")

# key: (pose, job, words, link words, link)
TIPS = {
    "first": ("hello", INFORM, "Bringing little ones? My cartoons show them what an airshow day is like.", "Meet Pip", "/meet-pip"),
    "whichshow": ("map", PLAN, "Let the little ones help choose. Would they like the seaside, or a big airfield?", "", ""),
    "ontheday": ("point", INFORM, "When you pick your meeting point, say it out loud and point at it together.", "", ""),
    "whattopack": ("loud", PACK, "When it gets loud, my ear defenders go on. Pop yours on before the flying starts.", "", ""),
    "nightbefore": ("tip", PACK, "Got a small backpack? Let the children pack it tonight, and carry it themselves tomorrow.", "", ""),
    "rainy": ("rain", PACK, "Rain doesn't bother me. Aircraft parked on the ground still count on your spotter cards.", "Get the cards", "/aircraft-spotter-cards"),
    "quiz": ("cheer", PLAN, "Found your show? Next, see what to pack for the children.", "What to pack", "/first-airshow-what-to-pack"),
    "spotter": ("photo", INFORM, "Look on the ground as well as up in the sky. Parked aircraft count too.", "", ""),
}
PAGES = {"family-airshow-quiz.html": "quiz", "spotter-cards.html": "spotter"}

CSS = """
/* Pip's tip, from previews/pip-tips/pip_tips.py: small and still, no box */
.pipt{display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;align-items:center;margin:24px 0 0;max-width:60ch;text-align:left}
.pipt svg{display:block;width:64px;height:auto;overflow:visible}
.pipt p{margin:0;max-width:none;font:500 16px/1.45 "Barlow",system-ui,sans-serif;color:#3E4C57}
.pipt b{display:block;font-weight:700;font-size:15px;color:var(--pc)}
.pipt a{color:#0E7C78;font-weight:600;text-underline-offset:3px;white-space:nowrap}
.after .pipt{margin:0}
@media print{.pipt{display:none}}
"""


def tip(key):
    pose, (job, colour), words, link, href = TIPS[key]
    svg = json.loads((HERE / "poses.json").read_text(encoding="utf8"))[pose]
    a = ' <a href="%s%s" target="_top">%s</a>' % (SITE, href, link) if link else ""
    return '<div class="pipt" style="--pc:%s">%s<p><b>%s</b>%s%s</p></div>' % (colour, svg, job, words, a)


def fill(s):
    """Swap {{PIP:key}} for the tip, and add the styles only to a page that has one."""
    if "{{PIP:" not in s:
        return s
    s = re.sub(r"\{\{PIP:(\w+)\}\}", lambda m: tip(m.group(1)), s)
    return s.replace("</style>", CSS + "</style>", 1)


if __name__ == "__main__":
    for name, key in PAGES.items():
        f = ROOT / name
        s = f.read_text(encoding="utf8")
        block = "<!-- pip-tip --><style>" + CSS + "</style>" + tip(key) + "<!-- /pip-tip -->"
        s, n = re.subn(r"<!-- pip-tip -->.*?<!-- /pip-tip -->", lambda _: block, s, flags=re.S)
        assert n == 1, name + " needs one pip-tip comment pair"
        f.write_text(s, encoding="utf8")
        print("wrote", name)
