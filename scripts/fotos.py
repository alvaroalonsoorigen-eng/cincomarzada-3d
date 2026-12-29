"""Fotos de la guía y la portada, tomadas del propio modelo."""
import functools,threading,http.server,os,sys,io
from playwright.sync_api import sync_playwright
from PIL import Image
G='public/que-paso-en-la-cincomarzada/';os.makedirs(G,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='dist'));threading.Thread(target=s.serve_forever,daemon=True).start()
V=dict(carmen='ir=carmen&hora=noche',engracia='pos=1201,1530,48,9&hora=noche',constitucion='pos=1441,1196,35,6&hora=noche',coso='ir=coso&hora=noche',mercado='pos=1240,772,28,3&hora=noche',sanpablo='ir=sanpablo&hora=alba',sanfelipe='ir=sanfelipe&hora=alba',portillo='ir=portillo&hora=alba',ciudad='pos=1500,1330,-12,-30&hora=dia&aire=1',portada='pos=892,1461,37,9&hora=noche')
K=sys.argv[1].split(',') if len(sys.argv)>1 else list(V)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=metal','--enable-gpu']);g=b.new_page(viewport=dict(width=1200,height=675))
    for k in K:
        g.goto(f'http://127.0.0.1:{s.server_port}/?{V[k]}&foto=1');g.wait_for_selector('body.listo',timeout=12000);g.wait_for_timeout(2000)
        im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');im.save(G+k+'.webp',quality=80)
        if k=='portada': im.crop((0,22,1200,652)).save('public/og.jpg',quality=86)
    b.close()
