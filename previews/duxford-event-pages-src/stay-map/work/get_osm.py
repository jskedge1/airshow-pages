"""python3 get_osm.py <folder>: downloads the roads, railways and coast for each map from OpenStreetMap. One at a time with a pause, and it stops at the first refusal: asking again too fast gets you blocked."""
import json,subprocess,math,time,re
C={'duxford':(52.0908,.1319),'eastbourne':(50.7597,.2826),'cosford':(52.6400,-2.3056),'shuttleworth':(52.0868,-.3197),'headcorn':(51.1569,.6417),'gransden':(52.1667,-.1539),'midlands':(52.1987,-1.8945),'blackpool':(53.8159,-3.0570),'clacton':(51.7841,1.1479),'southport':(53.6530,-3.0190),'ayr':(55.4600,-4.6380),'wales':(51.6140,-3.9560)}
R={'duxford':17,'eastbourne':24,'cosford':13,'headcorn':22,'gransden':18,'midlands':11,'blackpool':24,'clacton':22,'southport':16,'ayr':15,'wales':17,'shuttleworth':23}
import sys,os; O=sys.argv[1]; os.makedirs(O,exist_ok=True)
for s in 'gransden midlands blackpool clacton southport ayr wales'.split():
    try: json.load(open(f'{O}/{s}.json')); continue
    except Exception: pass
    la,lo=C[s]; r=R[s]/69.; k=r/math.cos(la*math.pi/180); b='(%.3f,%.3f,%.3f,%.3f)'%(la-r,lo-k,la+r,lo+k)
    q='[out:json][timeout:60];(way["highway"~"^(motorway|trunk|primary)$"]["ref"]%s;way["railway"="rail"]["usage"~"main|branch"]["service"!~"."]%s;way["natural"="coastline"]%s;);out geom;'%(b,b,b)
    c=subprocess.run(['curl','-s','-m','90','-w','%{http_code}','-A','map-build-script/1.0','https://overpass-api.de/api/interpreter','--data-urlencode','data='+q,'-o',f'{O}/{s}.json'],capture_output=True,text=True).stdout
    print(s,c,flush=True)
    if c!='200': print('stopping'); break
    time.sleep(20)
