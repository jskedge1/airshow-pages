import math
from datetime import date
R=math.pi/180
def sun(la,lo,mi,d):
    n=(date(*d)-date(1970,1,1)).days+(mi-60)/1440+2440587.5-2451545
    L=(280.46+.9856474*n)%360;g=((357.528+.9856003*n)%360)*R;l=(L+1.915*math.sin(g)+.02*math.sin(2*g))*R;e=(23.439-4e-7*n)*R
    ra=math.atan2(math.cos(e)*math.sin(l),math.cos(l));dc=math.asin(math.sin(e)*math.sin(l));h=((280.46061837+360.98564736629*n)%360+lo-ra/R)*R;a=la*R
    return (math.degrees(math.atan2(-math.sin(h),math.tan(dc)*math.cos(a)-math.sin(a)*math.cos(h)))+360)%360
hm=lambda m:'%02d:%02d'%(m//60,m%60)
for n,f in (('Western Lawns',145),('beach',123),('Grand Parade',187),('Wish Tower',165),('Beachy',52),('Holywell',75),('Pier',205),('prom bandstand',128),('bandstand seats',130)):
    for d in ((2027,8,12),(2027,8,15)):
        last=None;out=[]
        for m in range(600,1110,5):
            o=abs((sun(50.7606,.285,m,d)-f+540)%360-180); k=0 if o<=45 else 1 if o<=90 else 2
            if k!=last: out.append((hm(m),'into side behind'.split()[k])); last=k
        print(n,f,d[2],out)
