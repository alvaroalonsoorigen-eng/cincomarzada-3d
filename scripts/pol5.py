import cv2,numpy as np,json
from shapely.geometry import Polygon
from shapely.ops import unary_union
src=open('pol3.py').read().split("cs,h=cv2.findContours")[0]
src=src.replace("R=np.load('R3.npy').astype(np.float32)","R=np.zeros((4000,5600),np.float32);_o=np.load('O.npy');R[500:500+_o.shape[0],650:650+_o.shape[1]]=_o").replace('C>7.5','C>UMB').replace('np.minimum(R,24)','np.minimum(R,TOPE)')
TOPE,UMB=22,5.5
exec(src)
F0=C.copy()
# marcadores: nucleo de cada manzana; el agua se corta por los valles del rayado
dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
mk=(dt>5.5).astype(np.uint8);n,L,S,_=cv2.connectedComponentsWithStats(mk,connectivity=4)
L=L.copy();
for i in range(1,n):
    if S[i,4]*P*P<18: L[L==i]=0
esc=np.clip(255-q*255*1.1,0,255).astype(np.uint8);esc=np.maximum(esc,(u*255))
W=cv2.watershed(cv2.cvtColor(esc,cv2.COLOR_GRAY2BGR),L.astype(np.int32))
libre=cv2.dilate(m,el(3));F=[]
def pols(b,amin):
    cs,h=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);o=[]
    for i,c in enumerate(cs):
        if h[0][i][3]!=-1 or len(c)<12: continue
        H=[];j=h[0][i][2]
        while j!=-1:
            if cv2.contourArea(cs[j])*P*P>70: H.append(cs[j][:,0]*P)
            j=h[0][j][0]
        p=Polygon(c[:,0]*P,[x for x in H if len(x)>3]).buffer(0);o+= [r for r in getattr(p,'geoms',[p]) if r.area>amin]
    return o
for i in np.unique(W):
    if i<=0: continue
    ys,xs=np.where(W==i)
    a,b,c0,d0=ys.min()-3,ys.max()+4,xs.min()-3,xs.max()+4;a=max(a,0);c0=max(c0,0)
    cel=((W[a:b,c0:d0]==i)&(libre[a:b,c0:d0]>0)).astype(np.uint8)
    for p in pols(cel,60):
        from shapely.affinity import translate
        p=translate(p,c0*P,a*P).simplify(1.6).buffer(-1.0,join_style=2).buffer(-.6,join_style=2).buffer(.6,join_style=2).simplify(.8).buffer(0)
        F+=[r for r in getattr(p,'geoms',[p]) if r.area>55]
F.sort(key=lambda p:-p.area);print(len(F),round(sum(p.area for p in F)),[round(p.area) for p in F[:16]])
json.dump([[[[round(a,2),round(b,2)] for a,b in r.coords] for r in [p.exterior,*p.interiors]] for p in F],open('manzanas4.json','w'))
im=cv2.imread('p1861.jpg');im=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);o=im.copy();rng=np.random.default_rng(3)
for p in F: cv2.fillPoly(o,[np.int32(np.array(r.coords)*2) for r in [p.exterior,*p.interiors]],[int(v) for v in rng.integers(40,235,3)])
im=cv2.addWeighted(im,.5,o,.5,0)
cv2.imwrite('sobre_v.jpg',cv2.resize(im[600:2900,700:4600],(1950,1150),interpolation=cv2.INTER_AREA))
