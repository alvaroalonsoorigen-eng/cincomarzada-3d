import cv2,numpy as np,json
from shapely.geometry import Polygon
from shapely.ops import unary_union
R=np.load('R3.npy').astype(np.float32);P=.5
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
C=np.minimum(R,24);loc=cv2.GaussianBlur(C,(0,0),45)
big=cv2.GaussianBlur(cv2.morphologyEx(C,cv2.MORPH_CLOSE,el(9)),(0,0),6)
q=C/(big+1)
# valles alargados = calles estrechas (con histeresis)
lo=(q<.62).astype(np.uint8);hi=(q<.42).astype(np.uint8)
n,L=cv2.connectedComponents(lo,connectivity=8);ok=np.zeros(n,bool);ok[np.unique(L[hi>0])]=True;ok[0]=False;st=ok[L].astype(np.uint8)
n,L,S,_=cv2.connectedComponentsWithStats(st,connectivity=8);keep=np.array([max(S[i,2],S[i,3])*P>9 for i in range(n)]);keep[0]=False;st=keep[L].astype(np.uint8)
# une tramos de una misma calle: cierre en linea por 12 orientaciones
u=st.copy()
for a in range(0,180,15):
    k=np.zeros((25,25),np.uint8);c,s=np.cos(np.deg2rad(a))*12,np.sin(np.deg2rad(a))*12;cv2.line(k,(round(12-c),round(12-s)),(round(12+c),round(12+s)),1,2)
    u|=cv2.morphologyEx(st,cv2.MORPH_CLOSE,k)
m=((C>7.5)&(C>loc*.42)&(u==0)).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,el(4))
# ambito: intramuros y Arrabal (a mano sobre el plano, en metros)
V=lambda a:[(150+x*1.25,200+y*1.25) for x,y in a]
INTRA=Polygon(V([(272,238),(215,330),(196,455),(192,560),(238,650),(300,740),(400,850),(500,920),(600,1000),(690,905),(800,890),(905,905),(925,985),(880,1040),(920,1110),(1010,1115),(1010,1000),(1180,985),(1330,1020),(1430,1035),(1700,1000),(1790,870),(1775,740),(1750,640),(1650,610),(1560,500),(1400,425),(1265,375),(1150,300),(1010,268),(700,250),(430,215),(300,205)]))
ARR=Polygon(V([(1385,30),(1530,30),(1560,200),(1660,215),(1650,330),(1500,300),(1440,250),(1370,160)]))
Z=np.zeros_like(m)
for z in(INTRA,ARR): cv2.fillPoly(Z,[np.int32(np.array(z.exterior.coords)/P)],1)
m&=Z
cs,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);F=[]
for i,c in enumerate(cs):
    if h[0][i][3]!=-1 or len(c)<20: continue
    H=[];j=h[0][i][2]
    while j!=-1:
        if cv2.contourArea(cs[j])*P*P>60: H.append(cs[j][:,0]*P)
        j=h[0][j][0]
    p=Polygon(c[:,0]*P,[x for x in H if len(x)>3]).buffer(0).buffer(1.1,join_style=2).buffer(-.5,join_style=2).simplify(1.1).buffer(0)
    for r in getattr(p,'geoms',[p]):
        if r.area>70 and r.buffer(-1.8).area>15: F.append(r)
F.sort(key=lambda p:-p.area);print(len(F),round(sum(p.area for p in F)),[round(p.area) for p in F[:14]])
json.dump(dict(intra=list(INTRA.exterior.coords),arr=list(ARR.exterior.coords),m=[[[[round(a,2),round(b,2)] for a,b in r.coords] for r in [p.exterior,*p.interiors]] for p in F]),open('manzanas.json','w'))
im=cv2.imread('p1861.jpg');im=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);o=im.copy();rng=np.random.default_rng(3)
for p in F: cv2.fillPoly(o,[np.int32(np.array(r.coords)*2) for r in [p.exterior,*p.interiors]],[int(v) for v in rng.integers(40,235,3)])
im=cv2.addWeighted(im,.45,o,.55,0);cv2.polylines(im,[np.int32(np.array(INTRA.exterior.coords)*2)],True,(0,0,255),4)
cv2.imwrite('sobre_v.jpg',cv2.resize(im[400:3300,300:4900],(1840,1160),interpolation=cv2.INTER_AREA))
