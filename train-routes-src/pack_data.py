"""Packs a train page's timetable DATA so the page downloads and opens faster.

Repeated text and repeated blocks are stored once, and the field names of each object shape once.
A small function in front of the data rebuilds exactly the same DATA object when the page opens.
On hand-built pages (Headcorn, Shuttleworth) DATA.hubs is a spare copy that the page replaces with
DATA.byDay[0] on load; it is dropped there, and only there.

build.py calls pack_js() for every page it builds. Tools that change a page's DATA (hubs-tools, c2c-tools)
use read_data() and write_data(). For a page that is not built by build.py:
    python3 train-routes-src/pack_data.py train-routes/headcorn.html [more pages...]
It refuses a page that is already packed: rebuild it with the full DATA first."""
import json, sys, gzip
from collections import Counter

MARK = '/* timetable packed'
PRE = (MARK + ' to save download: repeated text and blocks are stored once and rebuilt here (train-routes-src/pack_data.py) */\n'
       '(function(P){var K=P.k,T=P.t,S=P.s;function R(x){if(typeof x==="string"){var c=x.charAt(0);'
       'if(c==="~")return R(T[parseInt(x.slice(1),36)]);if(c==="^")return S[parseInt(x.slice(1),36)];return x;}'
       'if(Array.isArray(x)){var f=x[0];if(typeof f==="string"&&f.charAt(0)==="`"){var ks=K[parseInt(f.slice(1),36)],o={};for(var j=0;j<ks.length;j++)o[ks[j]]=R(x[j+1]);return o;}'
       'var a=new Array(x.length);for(var i=0;i<x.length;i++)a[i]=R(x[i]);return a;}'
       'return x;}return R(P.d);})(')
J = lambda x: json.dumps(x, separators=(',', ':'), ensure_ascii=False)


def b36(i):
    c = '0123456789abcdefghijklmnopqrstuvwxyz'; r = ''
    while True:
        r = c[i % 36] + r; i //= 36
        if not i: return r


def pack_js(d, drop_hubs=False):
    """d: the DATA object. Returns a JS expression that evaluates to d (without hubs when drop_hubs)."""
    d = dict(d)
    if drop_hubs: d.pop('hubs')
    cnt, scnt = Counter(), Counter()

    def walk(x):
        if isinstance(x, str):
            assert x[:1] not in ('~', '^', '`'), 'a string starts with a marker: ' + x[:40]
            scnt[x] += 1
        elif isinstance(x, (dict, list)):
            k = J(x)
            if len(k) >= 24: cnt[k] += 1
            for v in (x.values() if isinstance(x, dict) else x): walk(v)
    walk(d)
    strs = [k for k, c in scnt.most_common() if c > 1 and len(k) >= 5]
    sid = {k: i for i, k in enumerate(strs)}
    T, tid, K, kid = [], {}, [], {}

    def enc(x, top=False):
        if isinstance(x, str):
            return '^' + b36(sid[x]) if x in sid else x
        if isinstance(x, (dict, list)):
            k = J(x)
            if not top and cnt.get(k, 0) > 1:
                if k not in tid:
                    tid[k] = len(T); T.append(None)
                    T[tid[k]] = enc(x, True)
                return '~' + b36(tid[k])
            if isinstance(x, dict):
                ks = ','.join(x.keys())
                if ks not in kid: kid[ks] = len(K); K.append(list(x.keys()))
                return ['`' + b36(kid[ks])] + [enc(v) for v in x.values()]
            return [enc(v) for v in x]
        return x
    body = enc(d, True)
    P = J({'k': K, 't': T, 's': strs, 'd': body})
    return PRE + P.replace('</', '<\\/') + ')'


def hubs_is_spare(page, d):
    """True when the page sets DATA.hubs from DATA.byDay[0] before it reads DATA.hubs anywhere."""
    if 'byDay' not in d or 'hubs' not in d: return False
    a = page.find('var DATA=')
    rest = page[a + 9:]
    set_at = rest.find('DATA.hubs = DATA.byDay[0]')
    return set_at >= 0 and set_at == rest.find('DATA.hubs')


def unpack(P):
    """The Python twin of the function in the page: P (the packed payload) back to DATA."""
    K, T, S = P['k'], P['t'], P['s']
    def R(x):
        if isinstance(x, str):
            if x[:1] == '~': return R(T[int(x[1:], 36)])
            if x[:1] == '^': return S[int(x[1:], 36)]
            return x
        if isinstance(x, list):
            if x and isinstance(x[0], str) and x[0][:1] == '`':
                return {k: R(v) for k, v in zip(K[int(x[0][1:], 36)], x[1:])}
            return [R(v) for v in x]
        return x
    return R(P['d'])


def read_data(page):
    """For tools that change a page's timetable: returns (DATA, start, end), where page[start:end] is the
    DATA expression, packed or not. On a packed hand-built page the spare DATA.hubs is put back
    (a copy of byDay[0]), so the data looks as it did before packing. Write it back with write_data()."""
    a = page.index('var DATA=') + len('var DATA=')
    if page.startswith(PRE, a):
        P, n = json.JSONDecoder().raw_decode(page[a + len(PRE):])
        end = a + len(PRE) + n + 1
        assert page[end - 1] == ')' and page[end] == ';'
        d = unpack(P)
        if 'byDay' in d and 'hubs' not in d:
            hubs = json.loads(J(d['byDay'][0]))  # a separate copy, as before packing
            d = dict([(k, v) for k, v in d.items() if k in ('stops', 'seg')] + [('hubs', hubs)] + [(k, v) for k, v in d.items() if k not in ('stops', 'seg')])
        return d, a, end
    if page[a:a + 2] == '/*': raise ValueError('packed with an older pack_data.py')
    d, n = json.JSONDecoder().raw_decode(page[a:])
    assert page[a + n] == ';'
    return d, a, a + n


def write_data(page, d, start, end):
    """Puts DATA back into the page, packed."""
    return page[:start] + pack_js(d, hubs_is_spare(page, d)) + page[end:]


def pack_page(page):
    a = page.index('var DATA=') + len('var DATA=')
    if page[a:a + 2] == '/*': raise SystemExit('already packed: rebuild the page with the full DATA first')
    d, start, end = read_data(page)
    return write_data(page, d, start, end)


if __name__ == '__main__':
    for f in sys.argv[1:]:
        s = open(f).read()
        new = pack_page(s)
        open(f, 'w').write(new)
        print(f, len(s.encode()), '->', len(new.encode()), 'bytes; gzip', len(gzip.compress(s.encode(), 6)), '->', len(gzip.compress(new.encode(), 6)))
