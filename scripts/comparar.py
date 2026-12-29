"""Recortes «antes y ahora» de los ocho lugares: plano de 1861 y foto aérea actual del IGN, mismo encuadre de 240 m."""
import subprocess
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
P=dict(carmen=(904,1445),engracia=(1230,1500),constitucion=(1440,1180),coso=(1232,985),mercado=(1285,740),sanpablo=(1040,745),sanfelipe=(1345,895),portillo=(425,785))
m=Image.open('datos/planos/p1861.jpg').convert('RGB')
def f(k):
    x,z=P[k];a=[x-120,z-120,x+120,z+120]
    m.crop([v*4 for v in a]).resize((840,840),Image.LANCZOS).save(f'public/img/{k}-1861.webp',quality=70)
    E,N=675000+x,4614500-z
    subprocess.run(['curl','-s','-m','50',f'https://www.ign.es/wms-inspire/pnoa-ma?service=WMS&version=1.1.1&request=GetMap&layers=OI.OrthoimageCoverage&styles=&format=image/jpeg&srs=EPSG:25830&bbox={E-120},{N-120},{E+120},{N+120}&width=840&height=840','-o',f'datos/{k}.jpg'])
    Image.open(f'datos/{k}.jpg').convert('RGB').save(f'public/img/{k}-hoy.webp',quality=72)
with TP(4) as t: list(t.map(f,P))
W=Image.new('RGB',(1680,840))
for i,k in enumerate(P):
    for j,s in enumerate(('1861','hoy')): W.paste(Image.open(f'public/img/{k}-{s}.webp').resize((208,208)),(i%4*420+j*210,i//4*420))
W.save('datos/comp.jpg')
