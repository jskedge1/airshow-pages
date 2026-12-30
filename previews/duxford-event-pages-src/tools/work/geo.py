import json,re,math
import sys
def load(k):
    t=open('/Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src/tools/work/plan/%s.js'%k).read()
    return json.loads(t[t.index(']=')+2:].rstrip().rstrip(';'))
def pr(P,x,y,z):
    m=P['m'];w=m[3]*x+m[7]*y+m[11]*z+m[15]
    return (800+800*(m[0]*x+m[4]*y+m[8]*z+m[12])/w,450-450*(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w)
def un(P,px,py):
    m=P['m'];u=(px-800)/800;v=(450-py)/450
    # m0x+m8z+m12 = u(m3x+m11z+m15)
    a,b,c=m[0]-u*m[3],m[8]-u*m[11],u*m[15]-m[12]
    d,e,f=m[1]-v*m[3],m[9]-v*m[11],v*m[15]-m[13]
    D=a*e-b*d; return ((c*e-b*f)/D,(a*f-c*d)/D)
if __name__=='__main__':
    for k in sys.argv[1:]:
        P=load(k); print(k,'r',P['r'],P['ts'],[ (s[0],s[2],s[3],s[4]) for s in P['sp']])
        s=P['sp'][0];x,z=s[5],s[6];r=P['r']
        ring=[pr(P,x+math.sin(math.radians(a))*r,1,z-math.cos(math.radians(a))*r)[:2] for a in range(0,360,45)]
        print(' ring',[tuple(map(round,q)) for q in ring])
        print(' corners',[tuple(map(round,un(P,*q))) for q in ((0,470),(1600,470),(1600,890),(0,890),(130,495),(1490,540))])
