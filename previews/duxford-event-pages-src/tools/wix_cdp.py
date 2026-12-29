"""Opens the real Wix page in a private headless Chrome and answers its request for the guide with a local file."""
import socket,os,base64,json,struct,subprocess,time,urllib.request,sys,threading,mimetypes
P='/Users/jackskedge/airshow-pages-repo/previews/'
class WS:
    def __init__(s,url):
        h,p=url[5:].split('/',1); host,port=h.split(':'); s.k=socket.create_connection((host,int(port))); s.b=b''
        s.k.sendall(f'GET /{p} HTTP/1.1\r\nHost: {h}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {base64.b64encode(os.urandom(16)).decode()}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
        while b'\r\n\r\n' not in s.b: s.b+=s.k.recv(4096)
        s.b=s.b.split(b'\r\n\r\n',1)[1]
    def rd(s,n):
        while len(s.b)<n:
            d=s.k.recv(1<<20)
            if not d: raise EOFError
            s.b+=d
        r,s.b=s.b[:n],s.b[n:]; return r
    def recv(s):
        out=b''
        while 1:
            a,b=s.rd(2); n=b&127
            if n==126: n=struct.unpack('>H',s.rd(2))[0]
            elif n==127: n=struct.unpack('>Q',s.rd(8))[0]
            out+=s.rd(n)
            if a&128: return out.decode('utf8','replace')
    def send(s,t):
        d=t.encode();m=os.urandom(4);n=len(d)
        h=bytes([129])+(bytes([128|n]) if n<126 else bytes([254])+struct.pack('>H',n) if n<65536 else bytes([255])+struct.pack('>Q',n))
        x=int.from_bytes(d,'big')^int.from_bytes((m*(n//4+1))[:n],'big') if n else 0
        s.k.sendall(h+m+x.to_bytes(n,'big'))
class Tab:
    def __init__(s,port,w,h,mobile,new):
        s.p=subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new',f'--remote-debugging-port={port}',f'--user-data-dir=/private/tmp/claude-501/s/200433823892/scratchpad/wix/prof{port}','--hide-scrollbars',f'--window-size={w},{h}','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for _ in range(60):
            try: t=[x for x in json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json')) if x['type']=='page'][0]; break
            except Exception: time.sleep(.25)
        s.ws=WS(t['webSocketDebuggerUrl']); s.i=0; s.res={}; s.log=[]; s.new=new; s.lock=threading.Lock()
        threading.Thread(target=s.loop,daemon=True).start()
        for m in ('Page.enable','Runtime.enable','Log.enable'): s.cmd(m)
        s.cmd('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=mobile)
        if mobile: s.cmd('Emulation.setUserAgentOverride',userAgent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'); s.cmd('Emulation.setTouchEmulationEnabled',enabled=True)
        if new: s.cmd('Fetch.enable',patterns=[{'urlPattern':'*camping-layout/%s.html*'%os.environ.get('SHOW','duxford')},{'urlPattern':'*previews/duxford-event-pages-src/*'}])
    def raw(s,m,**k):
        with s.lock: s.i+=1; i=s.i; s.ws.send(json.dumps({'id':i,'method':m,'params':k}))
        return i
    def cmd(s,m,t=60,**k):
        i=s.raw(m,**k); e=time.time()+t
        while i not in s.res:
            if time.time()>e: raise TimeoutError(m)
            time.sleep(.01)
        return s.res.pop(i)
    def loop(s):
        try:
            while 1:
                d=json.loads(s.ws.recv())
                if 'id' in d: s.res[d['id']]=d.get('result',d); continue
                m,p=d['method'],d['params']
                if m=='Fetch.requestPaused':
                    u=p['request']['url'].split('?')[0]
                    f=s.new if u.endswith('camping-layout/%s.html'%os.environ.get('SHOW','duxford')) else P+u.split('/previews/')[1]
                    s.raw('Fetch.fulfillRequest',requestId=p['requestId'],responseCode=200,responseHeaders=[{'name':'Access-Control-Allow-Origin','value':'*'},{'name':'Content-Type','value':'text/html; charset=utf-8' if f.endswith('html') else mimetypes.guess_type(f)[0] or 'image/webp'}],body=base64.b64encode(open(f,'rb').read()).decode())
                elif m=='Runtime.exceptionThrown': s.log.append('EXC '+str(p['exceptionDetails'].get('exception',{}).get('description',''))[:300])
                elif m=='Runtime.consoleAPICalled' and p['type']=='error': s.log.append('ERR '+' '.join(str(a.get('description',a.get('value','')))[:300] for a in p['args']))
        except (EOFError,OSError): pass
    def js(s,e):
        r=s.cmd('Runtime.evaluate',expression=e,awaitPromise=True,returnByValue=True); return r.get('result',{}).get('value',r.get('exceptionDetails',r))
    def shot(s,f): open(f,'wb').write(base64.b64decode(s.cmd('Page.captureScreenshot',format='jpeg',quality=80)['data']))
    def open(s,u):
        s.cmd('Page.navigate',url=u); time.sleep(6); s.js('window.scrollBy(0,30)'); 
        for _ in range(40):
            if s.js("!!(document.querySelector('airshow-page[src]')&&document.querySelector('airshow-page[src]').shadowRoot&&document.querySelector('airshow-page[src]').shadowRoot.querySelector('.ae-body'))"): break
            time.sleep(.5)
        time.sleep(4)
    def close(s): s.p.terminate()
