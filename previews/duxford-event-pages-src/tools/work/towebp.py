# towebp.py width quality in out  (canvas in a private Chrome)
import sys,subprocess,base64,re
w,q,i,o=sys.argv[1:5]; S='@WORK@'
b=base64.b64encode(open(i,'rb').read()).decode(); mt='webp' if i.endswith('webp') else 'jpeg'; crop=sys.argv[5] if len(sys.argv)>5 else ''
h='<img id=a src="data:image/%s;base64,%s"><script>a.onload=function(){var c=[%s],n=a.naturalWidth,m=a.naturalHeight,r=c.length?c:[0,0,n,m],k=document.createElement("canvas");k.width=%s;k.height=Math.round(%s*r[3]/r[2]);k.getContext("2d").drawImage(a,r[0],r[1],r[2],r[3],0,0,k.width,k.height);document.body.innerHTML="<pre>@@"+k.toDataURL("image/webp",%s)+"@@</pre>"}</script>'%(mt,b,crop,w,w,q)
p=S+'/twp_%s.html'%re.sub(r'\W','',o)[-30:]; open(p,'w').write(h)
r=subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-component-update','--disable-background-networking','--no-first-run','--disable-sync','--disk-cache-size=20000000','--user-data-dir='+S+'/cp_'+re.sub(r'\W','',o)[-20:],'--virtual-time-budget=4000','--dump-dom','file://'+p],capture_output=True,text=True).stdout
d=re.search(r'@@data:image/webp;base64,([^@]+)@@',r).group(1); open(o,'wb').write(base64.b64decode(d)); print(o.split('/')[-1],len(d)*3//4)
