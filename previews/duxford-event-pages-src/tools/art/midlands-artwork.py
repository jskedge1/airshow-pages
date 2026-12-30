import math,subprocess,random
S='/private/tmp/claude-501/s/563763587329/scratchpad/art/'
N,D,T,R,P,Y,W,B='#13293C','#0E2131','#32B4AF','#D74949','#6950A1','#F2B233','#FFFFFF','#00A6E2'
k=0
def bal(cx,cy,r,a,b,glow=False,band=None):
    global k; k+=1
    e=f'M{-r},0 C{-r},{-1.32*r} {r},{-1.32*r} {r},0 C{r},{.62*r} {.36*r},{1.0*r} {.2*r},{1.32*r} L{-.2*r},{1.32*r} C{-.36*r},{1.0*r} {-r},{.62*r} {-r},0Z'
    g=lambda q:f'M{-q*r},0 C{-q*r},{-1.32*r} {q*r},{-1.32*r} {q*r},0 C{q*r},{.62*r} {q*.36*r},{1.0*r} {q*.2*r},{1.32*r} L{-q*.2*r},{1.32*r} C{-q*.36*r},{1.0*r} {-q*r},{.62*r} {-q*r},0Z'
    o=f'<g transform="translate({cx},{cy})"><clipPath id="c{k}"><path d="{e}"/></clipPath><path d="{e}" fill="{a}"/><path d="{g(.76)}" fill="{b}"/><path d="{g(.46)}" fill="{a}"/><path d="{g(.16)}" fill="{b}"/>'
    if band: o+=f'<g clip-path="url(#c{k})"><rect x="{-r}" y="{-.12*r}" width="{2*r}" height="{.3*r}" fill="{band}"/></g>'
    if glow: o+=f'<path d="M0,{1.22*r} C{-.16*r},{1.45*r} {-.09*r},{1.6*r} 0,{1.62*r} C{.09*r},{1.6*r} {.16*r},{1.45*r} 0,{1.22*r}Z" fill="{Y}"/>'
    s=max(2,r*.018)
    o+=f'<path d="M{-.19*r},{1.32*r} L{-.15*r},{1.68*r} M{.19*r},{1.32*r} L{.15*r},{1.68*r}" stroke="{D}" stroke-width="{s}" fill="none"/><path d="M{-.17*r},{1.68*r} H{.17*r} L{.14*r},{1.92*r} H{-.14*r}Z" fill="#7A4B2A"/><rect x="{-.19*r}" y="{1.65*r}" width="{.38*r}" height="{.055*r}" fill="#4F2F19"/></g>'
    return o
def hills(a,b,c): return f'<path d="M0,650 C220,560 420,640 640,600 S1040,540 1200,610 V800 H0Z" fill="{a}"/><path d="M0,710 C260,650 520,730 760,690 S1080,650 1200,690 V800 H0Z" fill="{b}"/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{w*.62}" fill="{c}"/>' for x,y,w in((60,700,58),(140,712,42),(1110,690,60),(1030,704,40),(420,716,30)))
sky='#BFE4EC'; cloud=lambda x,y,s:f'<g transform="translate({x},{y}) scale({s})" fill="#fff"><rect x="-90" y="-14" width="180" height="34" rx="17"/><circle cx="-28" cy="-14" r="34"/><circle cx="26" cy="-20" r="42"/></g>'
A={}
A['balloons']=f'<rect width="1200" height="800" fill="{sky}"/>'+cloud(980,120,.9)+cloud(180,90,.7)+hills('#5FA98B','#3E8570','#2C6A5B')+bal(890,190,62,P,W)+bal(150,300,70,Y,R)+bal(1070,360,92,T,N)+bal(720,430,54,R,Y)+bal(330,470,46,B,W)+bal(460,220,150,R,W,band=N)
A['flights']=f'<rect width="1200" height="800" fill="{sky}"/>'+cloud(170,210,1)+cloud(1040,330,1.1)+hills('#5FA98B','#3E8570','#2C6A5B')+bal(990,150,40,P,W)+bal(200,440,34,R,Y)+bal(600,300,226,T,W,glow=True,band=N)
def people(cx,y): return ''.join(f'<circle cx="{cx+d}" cy="{y-24}" r="10" fill="#E8B894"/><rect x="{cx+d-11}" y="{y-14}" width="22" height="22" rx="8" fill="{c}"/>' for d,c in((-20,R),(20,Y)))
A['flights']=A['flights'].replace('<path d="M-38.42','@@<path d="M-38.42',1)
def burst(x,y,r,c,n=16):
    return ''.join(f'<line x1="{x+math.cos(q)*r*.28:.0f}" y1="{y+math.sin(q)*r*.28:.0f}" x2="{x+math.cos(q)*r:.0f}" y2="{y+math.sin(q)*r:.0f}" stroke="{c}" stroke-width="6" stroke-linecap="round"/><circle cx="{x+math.cos(q)*r*1.13:.0f}" cy="{y+math.sin(q)*r*1.13:.0f}" r="5" fill="{c}"/>' for q in [2*math.pi*i/n for i in range(n)])
random.seed(4)
A['nightfire']=f'<rect width="1200" height="800" fill="{D}"/>'+''.join(f'<circle cx="{random.randint(0,1200)}" cy="{random.randint(0,430)}" r="{random.choice((2,2,3))}" fill="#fff" opacity=".7"/>' for _ in range(46))+burst(250,190,120,Y)+burst(930,170,140,R,18)+burst(600,120,84,T,14)+'<path d="M0,660 C240,610 520,680 760,640 S1080,610 1200,650 V800 H0Z" fill="#0A1824"/>'+bal(250,480,104,'#FF9A3D',Y,True)+bal(600,440,130,'#E8553F','#FFB04A',True)+bal(950,490,100,'#FFC24B','#F07E3A',True)+''.join(f'<g fill="#050D14"><circle cx="{x}" cy="{742-h}" r="13"/><rect x="{x-16}" y="{757-h}" width="32" height="60" rx="13"/></g>' for x,h in((60,0),(110,10),(170,2),(390,6),(430,-4),(480,8),(740,2),(790,10),(840,-2),(1080,8),(1130,0)))
win=lambda x,y,w,h:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#33506A"/><path d="M{x+w/2},{y} V{y+h} M{x},{y+h/2} H{x+w}" stroke="#F4EBDA" stroke-width="3"/>'
h=f'<rect width="1200" height="800" fill="{sky}"/>'+cloud(170,130,.9)+cloud(1020,170,1)+bal(960,210,44,R,W)+'<path d="M0,560 C300,520 900,520 1200,560 V800 H0Z" fill="#5FA98B"/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.85}" fill="#2C6A5B"/>' for x,y,r in((70,520,92),(1130,520,96),(180,560,52),(1030,562,50)))
h+='<rect x="230" y="330" width="740" height="260" fill="#E3D3B4"/><rect x="218" y="312" width="764" height="22" fill="#CDB98F"/><path d="M262,312 L300,262 H900 L938,312Z" fill="#6B7A86"/>'+''.join(f'<rect x="{x}" y="228" width="30" height="52" fill="#B99F72"/>' for x in(340,450,720,830))
for x in(262,330,398,762,830,898): h+=win(x,360,42,72)+win(x,474,42,84)
h+='<rect x="462" y="330" width="276" height="260" fill="#EADCC0"/><path d="M446,330 L600,238 L754,330Z" fill="#EADCC0" stroke="#CDB98F" stroke-width="10"/>'+win(579,370,42,66)+'<rect x="574" y="480" width="52" height="110" fill="#13293C"/>'+''.join(f'<rect x="{x}" y="342" width="22" height="248" fill="#FBF4E4"/><rect x="{x-6}" y="334" width="34" height="12" fill="#CDB98F"/>' for x in(478,532,646,700))+'<path d="M452,590 H748 L770,614 H430Z M430,614 H770 L792,638 H408Z" fill="#D9C8A4"/>'
h+='<path d="M560,638 H640 L820,800 H380Z" fill="#E9DEC6"/><path d="M0,640 C260,620 380,650 560,638 L380,800 H0Z M1200,640 C940,620 820,650 640,638 L820,800 H1200Z" fill="#4B9679"/>'
A['ragley']=h
A['flights']=A['flights'].replace('@@','')
for n,b in A.items():
    open(S+n+'.html','w').write('<style>body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">'+b+'</svg>')
    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--no-first-run','--user-data-dir='+S+'c','--hide-scrollbars','--window-size=1200,800','--screenshot='+S+n+'.png','file://'+S+n+'.html'],capture_output=True)
