"""Jack, 29 Dec 2026: no page shows the date something was last checked. undate(text) takes those words out.
Dates that belong to the fact itself stay (timetable start dates, show dates, the days a timetable covers)."""
import re
M = r'(?:January|February|March|April|May|June|July|August|September|October|November|December)'
D = r'(?:\d{1,2} )?' + M + r'(?: 20\d\d)?'
DY = r'(?:\d{1,2} )?' + M + r' 20\d\d'
DD = r'\d{1,2} ' + M + r'(?: 20\d\d)?'


def undate(t):
    up = lambda m: m.group(1).upper()
    R = [
        # code that prints a date
        (r'function checkedText\(d\)\{return d\?"Last checked "\+new Date\(d\)\.toLocaleDateString\([^)]*\):"[^"]*";\}', 'function checkedText(){return "";}'),
        (r" <b>Last checked '\+esc\(longDate\(NEWS\.lastChecked\)\)\+'\.</b>", ''),
        (r"Times last checked ' \+ esc\(ukDate\(D\.checked\)\) \+ '\. ", ''),
        (r"(minute read), updated " + DY, r'\1'),
        (r"""\$\("status"\)\.innerHTML=CHECKED\?'Official websites last checked on <b>'\+esc\(longDate\(CHECKED\)\)\+'</b>\.':'';""", '$("status").innerHTML="";'),
        (r'\s*<div class="hot"><dt>Last checked</dt><dd id="kdChecked">[^<]*</dd></div>', ''),
        (r'<span><svg (?:(?!</svg>).)*</svg>Checked ' + DY + r'</span>', ''),
        (r'\n\s*\$\("kdChecked"\)\.textContent=[^\n]*', ''),
        (r"'Fares checked " + DY + r"\. ", "'"),
        (r",\['Prices checked','" + DY + r"'\]", ''),
        # one offs, reworded
        (r'Prices checked on ' + DY + r', mostly at Decathlon UK', 'Prices are mostly from Decathlon UK'),
        (r' I checked the Towsure and Jacksons prices again on ' + DY + r'\.', ''),
        (r'I checked the prices(?: below)? in ' + DY + r', and they may', 'Prices may'),
        (r'When I checked the date and entry on ' + DY + r', the ', 'The '),
        (r'Prices and features were checked on (each maker.{1,8}s own pages) on ' + DY + r'\.', r'Prices and features are from \1.'),
        (r"Last checked '\+esc\(p\.checked\)\+'\. Today", 'Today'),
        (r"Times checked ?'\s*\+\s*esc\(fmtDate\((?:s|S|d|D|x|t)\.checked\)\)\s*\+\s*'\. ", ''),
        # whole sentences
        (r'<b>Last checked</b>\s+' + DY + r'\.\s*', ''),
        (r'(?<=>)Last checked ' + DY + r'\.\s+', ''), (r'(?<=[.!?] )Last checked ' + DY + r'\.\s+', ''),
        (r' The [^.<>"]{1,40} (?:was|were) last checked on ' + DY + r'\.', ''),
        (r'Checked on the official websites on ' + DD + r', apart from [^.]*?, which I last checked on ' + DD + r'\. ', ''),
        (r' (?:Prices c|C)hecked (?:on )?' + DY + r'\.(?= |<)', ''), (r'(?<=>)(?:Prices c|C)hecked (?:on )?' + DY + r'\. ', ''),
        (r'I last checked (?:these|them|this|it|these facts)(?: on IWM.{1,8}s website)? (?:on|in) ' + DY + r', so ([a-zA-Z])', up),
        (r'I last checked (?:these|them|this|it|these facts) (?:on|in) ' + DY + r'\.\s*', ''),
        (r'\bwere checked on ' + DY + r' and will', 'will'),
        (r'When I last checked, in ' + DY + r'\. ', ''),
        # parts of a sentence
        (r',? from when I last checked (?:on|in) ' + DY, ''),
        (r',? when I (?:last )?checked (?:in|on) ' + DY + r'(?=[.,])', ''),
        (r'When I last checked in ' + DY + r', ([a-z])', up),
        (r',? and (?:last )?checked (?:on|in) ' + DY, ''),
        (r',? (?:last )?checked (?:on |in )?' + DY, ''),
    ]
    for a, b in R:
        t = re.sub(a, b, t)
    return t


if __name__ == '__main__':
    import sys, subprocess, os
    root = sys.argv[1]; n = 0
    for f in subprocess.run(['git', '-C', root, 'ls-files'], capture_output=True, text=True).stdout.split('\n'):
        if not re.search(r'\.(html|js|json)$', f) or re.match(r'(backups|previews|admin)/', f):
            continue
        p = os.path.join(root, f); raw = open(p, 'rb').read()
        if b'hecked' not in raw and b'minute read, updated' not in raw:
            continue
        t = raw.decode('utf8'); u = undate(t)
        if u != t:
            open(p, 'wb').write(u.encode('utf8')); n += 1
    print(n, 'files changed')
