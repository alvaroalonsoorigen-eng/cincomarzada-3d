import subprocess,sys
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image
G='https://idezar-sig.zaragoza.es/servicios/geoserver/historicos/wms?service=WMS&version=1.1.1&request=GetMap&styles=&format=image/jpeg&srs=EPSG:25830'
X0,Y0,X1,Y1=675000,4612500,677800,4614500
def pide(n,capa,mpp):
    P=400;L=[]
    W=Image.new('RGB',(round((X1-X0)/mpp),round((Y1-Y0)/mpp)))
    def f(c):
        x,y=c;k=round(P/mpp);o=f'{n}_{x}_{y}.jpg'
        for _ in range(3):
            subprocess.run(['curl','-s','-m','40',f'{G}&layers=historicos:{capa}&bbox={x},{y},{x+P},{y+P}&width={k}&height={k}','-o',o])
            try: return c,Image.open(o).convert('RGB')
            except Exception: pass
        return c,None
    with T(6) as p:
        for (x,y),m in p.map(f,[(x,y) for x in range(X0,X1,P) for y in range(Y0,Y1,P)]):
            if m: W.paste(m,(round((x-X0)/mpp),round((Y1-y-P)/mpp)))
            else: L.append((x,y))
    W.save(n+'.jpg',quality=93);W.resize((1680,1200)).save(n+'_v.jpg',quality=85);print(n,W.size,'faltan',L)
pide(sys.argv[1],sys.argv[2],float(sys.argv[3]))
