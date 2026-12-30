import re,sys,html
s=open(sys.argv[1],encoding='utf-8').read()
i=s.index('id="%s" role="tabpanel"'%sys.argv[2])
m=re.compile(r'<section class="panel|</main>').search(s,i+20)
t=s[i:m.start()]
t=re.sub(r'<(script|style|svg)\b.*?</\1>','',t,flags=re.S)
t=re.sub(r'data:[^"\')]+','',t)
t=re.sub(r'</(p|li|h\d|div|dt|dd|summary|td|tr|a|button)>','\n',t)
t=html.unescape(re.sub(r'<[^>]+>',' ',t))
print('\n'.join(x for x in (re.sub(r'\s+',' ',l).strip() for l in t.split('\n')) if x))
