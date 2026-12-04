#!/usr/bin/env python3
"""Export the airshow-pages website as Markdown notes for the Command Center (3D Brain).

One note per live page: title, live address, description, section headings and
links to the other pages it links to. The airshow-pages README is split into one
note per section (the site handbook). Run again any time the site changes:

    python3 tools/command-center/export_site.py --site . --out /tmp/notes

sync.mjs runs this for the live Command Center. Output is replaced on each run. Only reads the site.
"""
import argparse, html, json, os, re, shutil, subprocess, sys
from collections import defaultdict

SITE_URL = "https://www.ukairshowguide.co.uk/"
GH = "https://jskedge1.github.io/airshow-pages/"

# Folders and files that are not live pages.
SKIP_DIRS = {"backups", "previews", "saved", "templates", "studio", "dark-camera", "hub-parts",
             "layouts-pt", "img", ".git", ".github", "node_modules", "velo", "search", "youtube",
             "brand", "pip", "extras-src", "home-editor-src"}
SKIP_FILES = {"home-old.html", "landing.html", "footer.html", "groups-header.html", "hub-badge.html",
              "forum-clean.html", "forum-hud.html", "airshow-photography-hub.html", "riat-moving.html",
              "camping-layout/cosford-design-1.html", "camping-layout/cosford-design-2.html",
              "camping-layout/cosford-design-3.html", "riat-camping/sample.html"}
# Old root show pages: the live versions are in camping-layout/.
OLD_SHOW_FILES = {"ayr.html", "blackpool.html", "clacton.html", "duxford.html", "eastbourne.html",
                  "headcorn.html", "raf-cosford.html", "riat.html", "shuttleworth.html", "southport.html",
                  "little-gransden.html", "wales-national-airshow.html", "midlands-air-festival.html"}

# Wix address -> file, where the README does not say it plainly.
SLUG_OVERRIDES = {
    "": "home.html", "riat": "camping-layout/riat.html", "cosfordairshow": "camping-layout/cosford.html",
    "duxfordairshows": "camping-layout/duxford.html", "shuttleworthairshows": "camping-layout/shuttleworth.html",
    "little-gransden-air-and-car-show": "camping-layout/gransden.html", "eastbourneairshow": "camping-layout/eastbourne.html",
    "clactonairshow": "camping-layout/clacton.html", "walesairshow": "camping-layout/wales.html",
    "midlandsairfestival": "camping-layout/midlands.html", "blackpool-air-show": "camping-layout/blackpool.html",
    "southport-air-show": "camping-layout/southport.html", "international-ayr-show": "camping-layout/ayr.html",
    "headcorn-air-show": "camping-layout/headcorn.html",
    "air-shows-guides": "find-your-airshow.html", "airshow-photography-hub": "photography-hub.html",
    "camping-at-airshows": "camping-hub.html", "airshow-questions": "questions-and-answers.html",
    "community-forum": "forum.html", "airshow-public-transport": "public-transport.html",
    "visitorplanningguides": "visitor-planning-guides.html", "airshow-traders": "traders/directory.html",
    "trader-hub": "traders/trader-hub.html", "foodanddrinkatairshows": "food-and-drink.html",
    "meettheteam": "meet-the-team.html", "how-the-forum-works": "forum-how-it-works.html",
    "how-my-airshow-hub-works": "join-my-airshow-hub.html", "build-your-kit-calculator": "kit-calculator.html",
    "night-before-an-airshow": "night-before.html", "getting-home-from-an-airshow": "getting-home.html",
    "calm-airshow-visit": "calm-visit.html", "airshow-rainy-day-plan": "rainy-day-plan.html",
    "site-admin": "admin/board.html", "show-day-live": "show-day.html", "clacton-by-road": "road-routes/clacton.html",
    "airshow-aircraft-a-to-z": "aircraft-a-to-z.html", "aircraft-spotter-cards": "spotter-cards.html",
    "contact-us": "contact.html", "policies": "policies.html", "websitetermsandconditions": "policies.html",
    "privacypolicy": "policies.html", "cookiepolicy": "policies.html", "bus-route": "bus-routes/index.html",
    "train-to-swansea": "train-routes/wales.html", "train-to-little-gransden": "train-routes/gransden.html",
}

CATEGORIES = [  # (folder, test) first match wins
    ("site-tools", lambda f: f.startswith("admin/") or f in {"team-admin.html", "traders/admin.html", "teleprompter/index.html"}),
    ("traders-and-adverts", lambda f: f.startswith("traders/") or f == "advertise-with-us.html"),
    ("getting-there", lambda f: f.split("/")[0] in {"train-routes", "bus-routes", "road-routes"} or f in {"public-transport.html", "getting-home.html"}),
    ("camping", lambda f: f.startswith("riat-camping/") or "/camping/" in f or f == "camping-hub.html"),
    ("shows", lambda f: f.startswith("camping-layout/") or f.startswith("big-guide-to-riat/") or f in {"uk-airshow-calendar.html", "find-your-airshow.html", "airshow-map.html", "show-day.html", "plan-your-2027-airshow.html", "airshow-news.html"}),
    ("photography", lambda f: any(k in f for k in ("photo", "camera", "nikon", "kit-calculator", "spotter", "aircraft-a-to-z"))),
    ("community", lambda f: any(k in f for k in ("forum", "hub", "team", "profile", "community", "join", "meet-", "volunteer", "youtube", "contact", "pip"))),
    ("planning-guides", lambda f: True),
]

def git_date(site, rel):
    try:
        out = subprocess.run(["git", "-C", site, "log", "-1", "--format=%cs", "--", rel], capture_output=True, text=True).stdout.strip()
        return out or None
    except Exception:
        return None

def text(s):
    s = re.sub(r"<script\b.*?</script>|<style\b.*?</style>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def find_pages(site):
    pages = []
    for dp, dns, fns in os.walk(site):
        rel_dir = os.path.relpath(dp, site)
        parts = [] if rel_dir == "." else rel_dir.split(os.sep)
        if any(p in SKIP_DIRS or p.endswith("-src") or p.endswith("-img") or p.startswith(".") for p in parts):
            dns[:] = []
            continue
        for fn in fns:
            if not fn.endswith(".html"):
                continue
            rel = "/".join(parts + [fn])
            if rel in SKIP_FILES or rel in OLD_SHOW_FILES or fn == "sample.html":
                continue
            pages.append(rel)
    return sorted(pages)

def readme_slugs(site):
    m = {}
    path = os.path.join(site, "README.md")
    for line in open(path, encoding="utf-8"):
        if not line.startswith("|"):
            continue
        urls = re.findall(re.escape(GH) + r"([^\s|)<>]+\.html)", line)
        if len(urls) != 1:
            continue
        for slug in re.findall(r"Wix page (?:is )?/([a-z0-9-]+)", line):
            m.setdefault(slug, urls[0])
    return m

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", required=True)
    ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "knowledge", "website"))
    a = ap.parse_args()
    site, out = os.path.abspath(a.site), os.path.abspath(a.out)
    pages = find_pages(site)
    page_set = set(pages)

    slug_map = readme_slugs(site)
    slug_map.update(SLUG_OVERRIDES)
    by_base = {os.path.basename(p)[:-5].replace("-", ""): p for p in pages if "/" not in p}
    def resolve_slug(slug):
        if slug in slug_map:
            return slug_map[slug]
        if "train-to-" in slug and f"train-routes/{slug[9:]}.html" in page_set:
            return f"train-routes/{slug[9:]}.html"
        return by_base.get(slug.replace("-", ""))

    seen = set(slug_map)
    for p in pages:
        seen.update(re.findall(r"ukairshowguide\.co\.uk/([a-z0-9-]+)", open(os.path.join(site, p), encoding="utf-8", errors="replace").read()))
    live_addr = defaultdict(list)
    for slug in seen:
        f = resolve_slug(slug)
        if f in page_set:
            live_addr[f].append(slug)

    # Category and note path for every page.
    cat, note = {}, {}
    for p in pages:
        cat[p] = next(c for c, t in CATEGORIES if t(p))
        name = p[:-5].replace("/index", "").replace("/", "--") or "index"
        note[p] = f"{cat[p]}/{name}.md"

    unresolved = defaultdict(int)
    if os.path.isdir(out):
        shutil.rmtree(out)
    counts = defaultdict(int)
    edges = 0
    for p in pages:
        src = open(os.path.join(site, p), encoding="utf-8", errors="replace").read()
        title = text((re.search(r"<title[^>]*>(.*?)</title>", src, re.S | re.I) or [None, ""])[1]) \
            or text((re.search(r"<h1[^>]*>(.*?)</h1>", src, re.S | re.I) or [None, ""])[1]) or p
        title = title.split(" | ")[0].strip()
        desc = html.unescape((re.search(r'<meta\s+name="description"\s+content="([^"]*)"', src, re.I) or [None, ""])[1]).strip()
        heads = []
        for lvl, h in re.findall(r"<h([23])[^>]*>(.*?)</h\1>", src, re.S | re.I):
            t = text(h)
            if t and len(t) < 120 and "'+" not in t and "' +" not in t and (lvl, t) not in heads:
                heads.append((lvl, t))
        targets = set()
        for href in re.findall(r'href="([^"\']+)"', src):
            href = href.split("#")[0].split("?")[0]
            if not href:
                continue
            tgt = None
            mm = re.match(r"https?://(?:www\.)?ukairshowguide\.co\.uk/?([a-z0-9-]*)/?$", href)
            if mm:
                tgt = resolve_slug(mm.group(1))
                if not tgt:
                    unresolved[mm.group(1)] += 1
            elif href.startswith(GH):
                tgt = href[len(GH):]
            elif not re.match(r"^[a-z]+:", href) and href.endswith(".html"):
                tgt = os.path.normpath(os.path.join(os.path.dirname(p), href)).replace(os.sep, "/")
            if tgt and tgt.endswith("/"):
                tgt += "index.html"
            if tgt in page_set and tgt != p:
                targets.add(tgt)
        rel_dir = os.path.dirname(note[p])
        lines = ["---", f"title: {json.dumps(title)}", f"description: {json.dumps(desc[:300])}" if desc else None,
                 "type: website-page", f"updated: {git_date(site, p)}" if git_date(site, p) else None,
                 f"tags: website, {cat[p]}", "---", "", f"# {title}", ""]
        lines = [l for l in lines if l is not None]
        addrs = sorted(live_addr.get(p, []))
        if addrs:
            lines.append("**Live on the site:** " + ", ".join(f"{SITE_URL}{s}" for s in addrs))
        lines.append(f"**File:** `airshow-pages/{p}`  ")
        lines.append(f"**Page address:** {GH}{p}")
        if desc:
            lines += ["", desc]
        if heads:
            lines += ["", "## Sections", ""] + [("- " if l == "2" else "  - ") + t for l, t in heads[:60]]
        if targets:
            lines += ["", "## Links to", ""]
            for t in sorted(targets):
                lines.append(f"- [{os.path.basename(note[t])[:-3]}]({os.path.relpath(note[t], rel_dir)})")
                edges += 1
        lines += ["", "_Exported from the airshow-pages repo by scripts/export-website.py. Do not edit by hand._", ""]
        os.makedirs(os.path.join(out, rel_dir), exist_ok=True)
        open(os.path.join(out, note[p]), "w", encoding="utf-8").write("\n".join(lines))
        counts[cat[p]] += 1

    # Site handbook: one note per README section, linked to the pages it names.
    hb = os.path.join(out, "handbook")
    os.makedirs(hb, exist_ok=True)
    readme = open(os.path.join(site, "README.md"), encoding="utf-8").read()
    secs = re.split(r"^## ", readme, flags=re.M)
    head = secs[0]
    secs = [("Pages and their Wix addresses", head)] + [(s.split("\n", 1)[0].strip(), s.split("\n", 1)[1] if "\n" in s else "") for s in secs[1:]]
    used = set()
    for title, body in secs:
        slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:60] or "section"
        while slug in used:
            slug += "-2"
        used.add(slug)
        found = set()
        for f in re.findall(r"([a-z0-9][a-z0-9/_-]*\.html)", body):
            for cand in (f, f"camping-layout/{f}"):
                if cand in page_set:
                    found.add(cand)
                    break
        lines = ["---", f"title: {json.dumps(title)}", "type: handbook", "tags: website, handbook", "---", "", f"# {title}", "",
                 "From the airshow-pages README.", "", body.strip(), ""]
        if found:
            lines += ["## Pages this section covers", ""]
            for t in sorted(found):
                lines.append(f"- [{os.path.basename(note[t])[:-3]}]({os.path.relpath(note[t], 'handbook')})")
                edges += 1
            lines.append("")
        open(os.path.join(hb, slug + ".md"), "w", encoding="utf-8").write("\n".join(lines))
        counts["handbook"] += 1

    print(json.dumps({"pages": len(pages), "notes": dict(sorted(counts.items())), "links": edges,
                      "unresolved_slugs": dict(sorted(unresolved.items(), key=lambda x: -x[1]))}, indent=1))

if __name__ == "__main__":
    main()
