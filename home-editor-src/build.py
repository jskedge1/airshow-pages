# usage: python3 build.py <editor> [out.html]      editor = home | hub
# Builds a page editor: the page sources are embedded, drafts are kept in the editor artifact's own database
# (draft/<page key>, draftimg/<page key>~<element id>).
import json,sys,hashlib,os,subprocess
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here)
def page(key,file,title,demo=False):
    src=open(os.path.join(root,file),encoding='utf-8').read()
    p={'file':file,'title':title,'src':src,'sid':hashlib.sha1(src.encode()).hexdigest()[:12],'demoHead':'','demoBar':''}
    if demo:  # member view: the same swap tools-hub-demo.py makes (example data instead of the Wix members window)
        subprocess.run([sys.executable,'tools-hub-demo.py'],cwd=root,check=True,capture_output=True)
        d=open(os.path.join(root,'previews','hub-login-demo.html'),encoding='utf-8').read()
        i=d.index('<!-- Working preview only'); p['demoHead']=d[i:d.index('</head>',i)]
        j=d.index('<div id="demoBar">'); p['demoBar']=d[j:d.index('</body>',j)]
    return key,p
CONFIGS={
 'home':('Home Page','home page',[page('home','home.html','Home page')],[{'label':'Home page','page':'home','demo':False}]),
 'hub':('Airshow Hub','Airshow Hub',
   [page('my-airshow-hub','my-airshow-hub.html','My Airshow Hub',demo=True),page('join-my-airshow-hub','join-my-airshow-hub.html','How the hub works'),page('show-day','show-day.html','Show Day')],
   [{'label':'My Airshow Hub: visitor (logged out)','page':'my-airshow-hub','demo':False},
    {'label':'My Airshow Hub: member (example data)','page':'my-airshow-hub','demo':True},
    {'label':'How the hub works and joining','page':'join-my-airshow-hub','demo':False},
    {'label':'Show Day (the hub\'s Show Day tab)','page':'show-day','demo':False}]),
}
name=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else os.path.join(here,name+'-editor.html')
title,lower,pages,views=CONFIGS[name]
t=open(os.path.join(here,'editor.tpl.html'),encoding='utf-8').read()
js=lambda o:json.dumps(o).replace('</','<\\/')
t=t.replace('__PAGES__',js(dict(pages))).replace('__VIEWS__',js(views)).replace('__TITLE__',title).replace('__LOWER__',lower)
open(out,'w',encoding='utf-8').write(t)
print(name,{k:v['sid'] for k,v in pages},len(t),'->',out)
