"""Guía y dos páginas más: la ruta a pie con mapa y la historia de la Puerta de Santa Engracia. Ejecuta guia.py y completa mapa del sitio y llms.txt."""
import sys,os,re,json,math;sys.path.insert(0,'scripts')
from guia import *
from pyproj import Transformer
from PIL import ImageFont
Image.MAX_IMAGE_PIXELS=None
tr=Transformer.from_crs(25830,4326,always_xy=True)
def geo(x,z): lo,la=tr.transform(675000+x,4614500-z);return round(la,6),round(lo,6)
css=re.search('<style>.*?</style>',pag,re.S).group(0)
def hoja(ruta,t,d,h1,ent,img,ld,cuerpo,alt):
    u=W+ruta+'/';os.makedirs('public/'+ruta,exist_ok=True)
    x=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
{cab(t,d,u,W+'og.jpg',ld).replace('{R}','../')}
{css.replace('url(carmen.webp)','url(../que-paso-en-la-cincomarzada/'+img+'.webp)')}<style>.g{{display:block;margin:20px 0}}.g img{{border:1px solid #d9d4c6}}figcaption{{font-size:16px;padding-top:6px;max-width:46em}}figure{{margin:22px 0}}ol.r{{padding-left:1.3em;max-width:44em}}ol.r li{{margin-bottom:14px}}.v{{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}}</style></head><body>
<header class="p"><div><h1>{e(h1)}</h1><p><span>{e(ent)}</span></p><p>{alt}</p></div></header>
<main>{cuerpo}</main>
<footer><div><p>Proyecto personal de Álvaro Alonso Candial. <a href="{LI}">Descubre más proyectos en LinkedIn</a></p><p><a href="../">Cincomarzada en 3D</a>. <a href="../que-paso-en-la-cincomarzada/">Qué pasó en la Cincomarzada</a>. <a href="../ruta-de-la-cincomarzada/">Ruta a pie</a>. <a href="../puerta-de-santa-engracia/">Puerta de Santa Engracia</a>.</p><p>Revisado el 29 de diciembre de 2026.</p></div></footer><script defer src="../c.js"></script></body></html>'''
    assert not re.search('[\u2013\u2014]',x);open(f'public/{ruta}/index.html','w').write(x);return u
faq=lambda Q:{'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in Q]}
dets=lambda Q:''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q,a in Q)
miga=lambda n,u:{'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Cincomarzada en 3D','item':W},{'@type':'ListItem','position':2,'name':n,'item':u}]}
# ---- mapa de la ruta sobre el plano de 1861
C=json.load(open('public/data/ciudad.json'));x0,z0,x1,z1=330,640,1560,1600;k=1.3
R='ruta-de-la-cincomarzada';os.makedirs('public/'+R,exist_ok=True)
m=Image.open('datos/planos/p1861.jpg').convert('RGB').crop([v*4 for v in(x0,z0,x1,z1)]).resize((int((x1-x0)*k),int((z1-z0)*k)),Image.LANCZOS);d=ImageDraw.Draw(m)
P2=lambda o:[((o[i]-x0)*k,(o[i+1]-z0)*k) for i in range(0,len(o),2)]
def tr_(o,dis):
    p=P2(o);a=0
    for (a1,b1),(a2,b2) in zip(p,p[1:]):
        l=math.dist((a1,b1),(a2,b2));t=0
        while t<l:
            q=min(l,t+3)
            if not dis or int(a/14)%2==0: d.line((a1+(a2-a1)*t/l,b1+(b2-b1)*t/l,a1+(a2-a1)*q/l,b1+(b2-b1)*q/l),fill='#8c1c2b',width=8)
            t=q;a+=3
tr_(C['ruta'],True);tr_(C['paseo'],False)
f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',30)
for i,l in enumerate(L):
    a,b=(l['x']-x0)*k,(l['z']-z0)*k;d.ellipse((a-25,b-25,a+25,b+25),fill='#8c1c2b',outline='white',width=4);d.text((a,b),str(i+1),fill='white',font=f,anchor='mm')
m.save(f'public/{R}/mapa-cincomarzada-1838.webp',quality=74);mw,mh=m.size
HOYC=dict(carmen='Puerta del Carmen, paseo de María Agustín con avenida de César Augusto',engracia='Final del paseo de la Independencia, junto a la plaza de Aragón',constitucion='Plaza de España',coso='Coso, palacio de los Condes de Morata o de los Luna, sede del Tribunal Superior de Justicia de Aragón',mercado='Mercado Central, avenida de César Augusto',sanpablo='Iglesia de San Pablo, calle de San Pablo',sanfelipe='Plaza de San Felipe',portillo='Plaza del Portillo')
gg=[geo(l['x'],l['z']) for l in L];km=sum(math.dist((a['x'],a['z']),(b['x'],b['z'])) for a,b in zip(L,L[1:]))/1000
dirr='https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=%s,%s&destination=%s,%s&waypoints='%(*gg[0],*gg[-1])+'%7C'.join('%s,%s'%q for q in gg[1:-1])
QR=[('¿Dónde empieza la ruta de la Cincomarzada?','En la Puerta del Carmen, el punto por el que entraron los carlistas hacia las cuatro de la madrugada del 5 de marzo de 1838.'),
('¿Cuánto se tarda en hacer la ruta a pie?',f'Las ocho paradas suman unos {km:.1f} kilómetros en línea recta, algo más por las calles. Calcula alrededor de una hora y media con tiempo para parar. Es una estimación.'.replace('.',',',1) if False else f"Las ocho paradas suman unos {str(round(km,1)).replace('.',',')} kilómetros en línea recta, y algo más por las calles. Con tiempo para parar, calcula alrededor de hora y media. Es una estimación."),
('¿Qué queda hoy de los lugares de la Cincomarzada?','Se conservan la Puerta del Carmen, el palacio de los Luna, la iglesia de San Pablo y la iglesia del Portillo. La Puerta de Santa Engracia, la Torre Nueva y la Puerta del Portillo ya no existen.'),
('¿Se conoce el recorrido exacto de los carlistas?','No por completo. El historiador Raúl Mayoral dibuja como posible el tramo entre la Puerta del Carmen y la de Santa Engracia. El avance posterior por el paseo hasta la plaza de la Constitución, hoy plaza de España, sí figura en su relato.')]
par=''.join(f'''<li id="{l['id']}"><strong>{e(l['n'])}</strong>, {e(l['hora'][0].lower()+l['hora'][1:])}. {e(l['t'][0])}<br>Hoy: {e(HOYC[l['id']])}. <a href="../?ir={l['id']}">Verlo en 3D</a> o <a href="https://www.google.com/maps/search/?api=1&amp;query={q[0]},{q[1]}">abrirlo en Google Maps</a>.</li>''' for l,q in zip(L,gg))
TR='Ruta de la Cincomarzada en Zaragoza: mapa y 8 paradas';DR='Haz a pie la ruta de la Cincomarzada: ocho paradas en Zaragoza, de la Puerta del Carmen al Portillo, con mapa de 1861, horas, qué pasó y cómo llegar.'
uR=W+R+'/';ldR={'@context':'https://schema.org','@graph':[{'@type':'TouristTrip','name':'Ruta de la Cincomarzada','description':DR,'url':uR,'image':uR+'mapa-cincomarzada-1838.webp','touristType':'Historia y patrimonio','provider':au,'itinerary':{'@type':'ItemList','numberOfItems':8,'itemListElement':[{'@type':'ListItem','position':i+1,'item':{'@type':'Place','name':l['n'],'description':l['t'][0],'geo':{'@type':'GeoCoordinates','latitude':q[0],'longitude':q[1]}}} for i,(l,q) in enumerate(zip(L,gg))]}},faq(QR),miga('Ruta a pie',uR)]}
hoja(R,TR,DR,'Ruta de la Cincomarzada','Ocho paradas para recorrer a pie la Zaragoza del 5 de marzo de 1838, desde la puerta por la que entraron los carlistas hasta la que encontraron cerrada.','ciudad',ldR,f'''
<figure><img src="mapa-cincomarzada-1838.webp" alt="Mapa de la ruta de la Cincomarzada sobre el plano de Zaragoza de 1861, con ocho paradas numeradas" width="{mw}" height="{mh}"><figcaption>Los ocho lugares sobre el plano de 1861. Línea discontinua: recorrido posible entre las dos puertas. Línea continua: avance que cita el relato. Origen de los datos: Ayuntamiento de Zaragoza.</figcaption></figure>
<h2>Las ocho paradas</h2><ol class="r">{par}</ol>
<h2>Antes de salir</h2><p>También puedes hacerla desde casa: en el <a href="../">paseo en 3D</a> unas señales en el suelo marcan el camino de los batallones desde la Puerta del Carmen hasta la plaza de la Constitución, de noche, al amanecer o de día.</p>
<h2>Preguntas frecuentes</h2>{dets(QR)}<h2>Fuentes</h2><p>Horas y hechos: <a href="{IFC}">{e(FU[0][1])}</a>, sobre todo las páginas 92 a 120. Situación de cada lugar: plano de Yarza y Gironza de 1861.</p>''',f'<a class="b" href="{e(dirr)}">Abrir la ruta en Google Maps</a>')
# ---- Puerta de Santa Engracia
ART='https://papiro.unizar.es/ojs/index.php/artigrama';SDZ='https://www.soydezaragoza.es/las-12-puertas-zaragoza'
QE=[('¿Dónde estaba la Puerta de Santa Engracia de Zaragoza?','Al final del actual paseo de la Independencia, junto a la plaza de Aragón. Cerraba el Salón de Santa Engracia por el lado del río Huerva.'),
('¿Cuántas puertas de Santa Engracia hubo?','Tres. La primera, junto al monasterio, quedó arruinada en los Sitios. La segunda, de piedra y con tres arcos, se empezó en 1831. La tercera, de hierro fundido, la sustituyó en 1865, y su demolición se aprobó en 1902.'),
('¿Qué pasó en la Puerta de Santa Engracia en la Cincomarzada?','Hacia las 4:15 del 5 de marzo de 1838 los carlistas la tomaron desde dentro de la ciudad, junto con su batería de cañones y el almacén de pólvora. Horas después fue una de sus vías de huida.'),
('¿Quién diseñó la puerta de tres arcos?','El arquitecto Tiburcio del Caso. En 1828 había dibujado una puerta provisional con esa misma composición para la visita de los reyes.'),
('¿Qué se conserva del monasterio de Santa Engracia?','La portada de alabastro que talló Gil Morlanes entre 1512 y 1515, hoy en la fachada de la basílica, y la cripta. El monasterio fue volado en agosto de 1808.')]
TE='Puerta de Santa Engracia de Zaragoza: historia y cómo era';DE='Hubo tres puertas de Santa Engracia en Zaragoza. Descubre cómo era la de tres arcos de 1831, qué pasó en ella en la Cincomarzada y recórrela en 3D.'
E_='puerta-de-santa-engracia';uE=W+E_+'/';la,lo=gg[1]
def foto(o,n): Image.open(o).convert('RGB').resize((1200,675),Image.LANCZOS).save(f'public/{E_}/{n}.webp',quality=76)
os.makedirs('public/'+E_,exist_ok=True)
for n in('puerta','bateria','portada','recorrido'):
    if os.path.exists(f'datos/fotos-engracia/{n}.png'): foto(f'datos/fotos-engracia/{n}.png',n)
ldE={'@context':'https://schema.org','@graph':[{'@type':'Article','headline':TE,'description':DE,'image':[uE+n+'.webp' for n in('puerta','bateria','portada')],'datePublished':HOY,'dateModified':HOY,'author':au,'inLanguage':'es','mainEntityOfPage':uE,'about':{'@type':'LandmarksOrHistoricalBuildings','name':'Puerta de Santa Engracia','description':QE[1][1],'geo':{'@type':'GeoCoordinates','latitude':la,'longitude':lo},'address':{'@type':'PostalAddress','addressLocality':'Zaragoza','addressRegion':'Aragón','addressCountry':'ES'}}},faq(QE),miga('Puerta de Santa Engracia',uE)]}
fig=lambda n,a,c:f'<figure><img src="{n}.webp" alt="{e(a)}" width="1200" height="675" loading="lazy"><figcaption>{e(c)}</figcaption></figure>'
hoja(E_,TE,DE,'Puerta de Santa Engracia','Hubo tres en Zaragoza y no queda ninguna. Así era la de tres arcos, la que los carlistas tomaron en la madrugada de la Cincomarzada.','engracia',ldE,f'''
<h2>Tres puertas en un siglo</h2><dl class="t"><dt>Hasta 1808</dt><dd>La primera puerta estaba junto al monasterio de Santa Engracia. Quedó arruinada en los Sitios.</dd><dt>1828</dt><dd>Tiburcio del Caso levanta una puerta provisional para la entrada de los reyes.</dd><dt>1831</dt><dd>Empieza la puerta de piedra, de estilo neoclásico y con tres arcos. Las obras se detienen unos cuatro años después y se retoman más tarde.</dd><dt>1838</dt><dd>La puerta y su batería caen en manos carlistas durante la Cincomarzada.</dd><dt>1865</dt><dd>Se derriba para levantar otra de hierro fundido, con cinco pasos.</dd><dt>1902</dt><dd>Se aprueba demoler la puerta de hierro, que estorbaba al tranvía.</dd></dl>
<h2>Cómo era la de tres arcos</h2><p>El arco central, algo mayor, quedaba entre columnas. Los laterales tenían la piedra almohadillada, con las juntas muy marcadas. Encima corría una cornisa clásica y, en el proyecto, un remate con escudo y trofeos militares.</p>{fig('puerta','Puerta de Santa Engracia de Zaragoza en 1838, recreada en 3D','Recreación a partir del grabado de 1828, de una fotografía antigua y del plano de 1861. Va sin el remate superior, porque no consta que en 1838 estuviera acabada.')}
<h2>Qué pasó en la Cincomarzada</h2>{''.join('<p>'+e(t)+'</p>' for t in L[1]['t'][:2])}{fig('bateria','Batería de cañones ante la Puerta de Santa Engracia','La batería. El número de cañones y su colocación son supuestos.')}
<h2>La portada que se salvó</h2><p>{e(L[1]['t'][2])}</p>{fig('portada','Portada de alabastro del monasterio de Santa Engracia entre ruinas en 1838','La portada entre las ruinas de la iglesia. La composición sigue la que se conserva; los daños de las figuras son orientativos.')}
<h2>Preguntas frecuentes</h2>{dets(QE)}<h2>Fuentes</h2><ul><li>Manuel Expósito Sebastián, estudio sobre los arcos de triunfo de 1828 y 1860 en el paseo de Santa Engracia, revista <a href="{ART}">Artigrama</a>, número 5, 1988, páginas 185 a 200.</li><li><a href="{SDZ}">Las 12 puertas de Zaragoza</a>, Soy de Zaragoza.</li><li><a href="{IFC}">{e(FU[0][1])}</a>.</li><li><a href="https://es.wikipedia.org/wiki/Bas%C3%ADlica_de_Santa_Engracia_(Zaragoza)">Basílica de Santa Engracia</a>, Wikipedia.</li></ul>''','<a class="b" href="../?ir=engracia&amp;hora=dia">Recorrer la puerta en 3D</a>')
# ---- mapa del sitio y llms.txt
s=open('public/sitemap.xml').read().replace('</urlset>',f'<url><loc>{uR}</loc><lastmod>{HOY}</lastmod>{im(uR+"mapa-cincomarzada-1838.webp")}</url>\n<url><loc>{uE}</loc><lastmod>{HOY}</lastmod>{"".join(im(uE+n+".webp") for n in("puerta","bateria","portada"))}</url>\n</urlset>');open('public/sitemap.xml','w').write(s)
t=open('public/llms.txt').read().replace(f'- [Qué pasó en la Cincomarzada]({G})\n',f'- [Qué pasó en la Cincomarzada]({G})\n- [Ruta de la Cincomarzada a pie, con mapa]({uR})\n- [Puerta de Santa Engracia: historia y cómo era]({uE})\n')
t+='## Puerta de Santa Engracia\n'+''.join(f'### {q}\n{a}\n\n' for q,a in QE)+'## Ruta a pie\n'+''.join(f"{i+1}. {l['n']}. Hoy: {HOYC[l['id']]}. Coordenadas: {q[0]}, {q[1]}\n" for i,(l,q) in enumerate(zip(L,gg)));assert not re.search('[\u2013\u2014]',t);open('public/llms.txt','w').write(t)
print(len(TR),len(DR),len(TE),len(DE),len(TG),len(DG),'km',round(km,2),gg)
