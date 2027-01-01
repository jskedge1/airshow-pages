"""Build compare-airshows.html from compare-src/shows.json, template.html and the
Good to know facts in extras-src/<show>.json. Run: python3 compare-src/build.py"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

data = json.load(open(os.path.join(HERE, 'shows.json'), encoding='utf-8'))
titles = None
for s in data['shows']:
    ex = json.load(open(os.path.join(ROOT, 'extras-src', s['extras'] + '.json'), encoding='utf-8'))
    s['gtk'] = [{'ans': g['ans'], 'state': g['state'], 'text': g['text']} for g in ex['gtk']]
    if titles is None:
        # Short titles, without the explanations some shows carry in brackets
        titles = [re.sub(r'\s*\(.*\)$', '', g['title']) for g in ex['gtk']]
out = {'gtkTitles': titles, 'shows': data['shows']}

page = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
page = page.replace('__DATA__', json.dumps(out, ensure_ascii=False).replace('</', '<\\/'))
page = page.replace('__CHECKED__', data['lastChecked'])
open(os.path.join(ROOT, 'compare-airshows.html'), 'w', encoding='utf-8').write(page)
print('compare-airshows.html built,', len(data['shows']), 'shows')
