"""Puts site-flow.js (the "Where next" block, the show pages' logo bar taken off, and plain red and navy
buttons with the opposite colour on hover) on the Plan your day pages that do not load transport-clean.js.
transport-clean.js loads site-flow.js itself on the show and transport pages. Safe to run again.
Run from the repository folder: python3 tools-site-flow.py"""
import os

TAG = '<script src="https://jskedge1.github.io/airshow-pages/site-flow.js" defer></script>\n'
PAGES = ['visitor-planning-guides.html', 'planning-your-first-airshow.html', 'first-airshow-which-show.html',
         'plan-your-2027-airshow.html', 'airshows-on-a-budget.html', 'first-airshow-accommodation.html',
         'camping-hub.html', 'night-before.html', 'first-airshow-what-to-pack.html', 'airshow-security.html',
         'first-airshow-where-to-watch.html', 'first-airshow-on-the-day.html', 'food-and-drink.html',
         'first-airshow-safety.html', 'first-airshow-weather.html', 'calm-visit.html']


def add(html):
    if 'site-flow.js' in html or 'transport-clean.js' in html:
        return html
    # at the very end of the file, like the other added scripts (some pages hold "</body>" inside a script)
    return html.rstrip('\n') + '\n' + TAG


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    for f in PAGES:
        p = os.path.join(here, f)
        s = open(p, encoding='utf-8').read()
        t = add(s)
        if t != s:
            open(p, 'w', encoding='utf-8').write(t)
            print('added', f)
