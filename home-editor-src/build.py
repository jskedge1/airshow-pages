# usage: python3 build.py <editor> [out.html]      editor = home | hub | shows-a | shows-b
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
 'shows-a':('Show Pages A to G','show pages a to g',[page('ayr','camping-layout/ayr.html','International Ayr Show'),page('blackpool','camping-layout/blackpool.html','Blackpool Air Show'),page('clacton','camping-layout/clacton.html','Clacton Air Show'),page('cosford','camping-layout/cosford.html','The RAF Air Show'),page('duxford','camping-layout/duxford.html','Duxford Air Shows'),page('eastbourne','camping-layout/eastbourne.html','Eastbourne Airshow'),page('gransden','camping-layout/gransden.html','Little Gransden Air and Car Show')],[{'label':'International Ayr Show','page':'ayr','demo':False},{'label':'Blackpool Air Show','page':'blackpool','demo':False},{'label':'Clacton Air Show','page':'clacton','demo':False},{'label':'The RAF Air Show','page':'cosford','demo':False},{'label':'Duxford Air Shows','page':'duxford','demo':False},{'label':'Eastbourne Airshow','page':'eastbourne','demo':False},{'label':'Little Gransden Air and Car Show','page':'gransden','demo':False}]),
 'shows-b':('Show Pages H to W','show pages h to w',[page('headcorn','camping-layout/headcorn.html','Headcorn Airshow'),page('midlands','camping-layout/midlands.html','Midlands Air Festival'),page('shuttleworth','camping-layout/shuttleworth.html','Shuttleworth Air Shows'),page('southport','camping-layout/southport.html','Southport Air Show'),page('wales','camping-layout/wales.html','Wales National Airshow')],[{'label':'Headcorn Airshow','page':'headcorn','demo':False},{'label':'Midlands Air Festival','page':'midlands','demo':False},{'label':'Shuttleworth Air Shows','page':'shuttleworth','demo':False},{'label':'Southport Air Show','page':'southport','demo':False},{'label':'Wales National Airshow','page':'wales','demo':False}]),
}
name=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else os.path.join(here,name+'-editor.html')
title,lower,pages,views=CONFIGS[name]
t=open(os.path.join(here,'editor.tpl.html'),encoding='utf-8').read()
js=lambda o:json.dumps(o).replace('</','<\\/')
t=t.replace('__PAGES__',js(dict(pages))).replace('__VIEWS__',js(views)).replace('__TITLE__',title).replace('__LOWER__',lower)
open(out,'w',encoding='utf-8').write(t)
print(name,{k:v['sid'] for k,v in pages},len(t),'->',out)
