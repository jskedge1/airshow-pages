# usage: python3 build.py <page.html> ["Page Title"] [out.html]
# Builds an editor for one page: the page source is embedded, drafts are kept in the editor artifact's own database.
import json,sys,hashlib,os
src_path=sys.argv[1]; title=sys.argv[2] if len(sys.argv)>2 else 'Home Page'
out=sys.argv[3] if len(sys.argv)>3 else 'index.html'
src=open(src_path,encoding='utf-8').read()
sid=hashlib.sha1(src.encode()).hexdigest()[:12]
here=os.path.dirname(os.path.abspath(__file__))
t=open(os.path.join(here,'editor.tpl.html'),encoding='utf-8').read()
lower='home page' if title=='Home Page' else title
t=(t.replace('__SOURCE__',json.dumps(src).replace('</','<\\/')).replace('__SOURCE_ID__',json.dumps(sid))
     .replace('__PAGE_FILE__',json.dumps(os.path.basename(src_path))).replace('__TITLE__',title).replace('__LOWER__',lower))
open(out,'w',encoding='utf-8').write(t);print(os.path.basename(src_path),sid,len(t),'->',out)
