# usage: python3 build.py <home.html>  -> index.html (editor with the page source embedded)
import json,sys,hashlib
src=open(sys.argv[1],encoding='utf-8').read()
sid=hashlib.sha1(src.encode()).hexdigest()[:12]
t=open('editor.tpl.html',encoding='utf-8').read()
t=t.replace('__SOURCE__',json.dumps(src).replace('</','<\\/')).replace('__SOURCE_ID__',json.dumps(sid))
open('index.html','w',encoding='utf-8').write(t);print(sid,len(t))
