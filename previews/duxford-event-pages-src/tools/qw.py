import subprocess,re,os,html,sys
S='/private/tmp/claude-501/s/200433823892/scratchpad'
t=open(S+'/share/index.html').read()
js='<script>setTimeout(function(){var R;try{R=(function(){'+open(sys.argv[2]).read()+'})()}catch(e){R="ERR "+e}Promise.resolve(R).then(function(v){document.body.innerHTML="<pre id=out></pre>";document.getElementById("out").textContent=JSON.stringify(v,null,1)})},7000)</script>'
open(S+'/share/_t'+sys.argv[1]+'.html','w').write(t+js)
w=sys.argv[1]
r=subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new',f'--user-data-dir={S}/cpq{sys.argv[1]}','--allow-file-access-from-files',f'--window-size={w},900','--virtual-time-budget=16000','--dump-dom','file://'+S+'/share/_t'+sys.argv[1]+'.html#getting-here'],capture_output=True,text=True,timeout=55).stdout
os.remove(S+'/share/_t'+sys.argv[1]+'.html')
m=re.search(r'<pre id="out">(.*?)</pre>',r,re.S);print(html.unescape(m.group(1))[:16000] if m else r[-300:])
