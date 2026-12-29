"""Fotos de la página de la Puerta de Santa Engracia, desde dist."""
from playwright.sync_api import sync_playwright
import subprocess,time
V=dict(puerta='pos=1201,1531,45,9&hora=dia',bateria='pos=1207,1519,62,8&hora=dia',portada='pos=1302.4,1510,172,24&hora=dia',recorrido='pos=1030,1314,90,-3&hora=noche')
h=subprocess.Popen(['python3','-m','http.server','5871','--bind','127.0.0.1','--directory','dist'],stdout=-3,stderr=-3);time.sleep(1)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',args=['--use-angle=metal','--enable-gpu']);g=b.new_page(viewport={'width':1200,'height':675},device_scale_factor=2)
        for n,q in V.items(): g.goto('http://127.0.0.1:5871/?foto=1&'+q);g.wait_for_timeout(5500);g.screenshot(path=f'datos/fotos-engracia/{n}.png')
        b.close()
finally: h.kill()
