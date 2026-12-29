import cv2,numpy as np
g=cv2.cvtColor(cv2.imread('p1861.jpg'),cv2.COLOR_BGR2GRAY).astype(np.float32)[1000:7000,1300:10200]
d=g-cv2.GaussianBlur(g,(0,0),4);best=None;fin=[]
T=np.arange(0,180,12)
for th in T:
    e=np.zeros_like(g)
    for lam in(3.2,4.4):
        for ph in(0,np.pi/2):
            k=cv2.getGaborKernel((13,13),2.4,np.deg2rad(th),lam,.45,ph);k-=k.mean();k/=np.abs(k).sum();e+=cv2.filter2D(d,-1,k)**2
    e=np.sqrt(e);f=cv2.GaussianBlur(e,(0,0),2.2)[::2,::2];w=cv2.GaussianBlur(np.minimum(e,40)[::4,::4],(0,0),14);w=cv2.resize(w,(f.shape[1],f.shape[0]))
    fin.append((f,w))
W=np.stack([w for _,w in fin]);i=W.argmax(0);Fm=np.stack([f for f,_ in fin])
n=len(T);O=np.maximum.reduce([np.take_along_axis(Fm,((i+k)%n)[None],0)[0] for k in(-1,0,1)])
np.save('O.npy',O);print(O.shape,np.percentile(O,[25,50,75,95]))
