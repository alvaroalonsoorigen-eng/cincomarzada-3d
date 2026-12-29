"""Zaragoza en 1838: de las manzanas del plano de 1861 (Yarza y Gironza) a casas, tapia, puertas, ríos y monumentos.
Unidades: metros. x al este desde E 675000, z al sur desde N 4614500 (ETRS89, UTM 30N)."""
import json,math,random
from shapely.geometry import Polygon,LineString,Point,box
from shapely.affinity import rotate,translate
from shapely.ops import unary_union
from shapely.strtree import STRtree
random.seed(1838)
M=[Polygon(a[0],a[1:]).buffer(0) for a in json.load(open('datos/manzanas-1861.json'))]
rect=lambda *p:Polygon(p)
MON=[ # nombre, planta, altura, tejado
 ('Basílica del Pilar',rect((1597,597),(1719,656),(1687,721),(1569,662)),26,'pilar'),
 ('La Seo',rect((1881,827),(1931,862),(1875,927),(1825,881)),21,'nave'),
 ('La Lonja',rect((1800,731),(1831,746),(1812,781),(1779,765)),19,'nave'),
 ('San Felipe',rect((1297,890),(1347,906),(1340,927),(1297,919)),17,'nave'),
 ('San Pablo',rect((1041.8,768),(987,761),(991.8,720),(1070.5,736.5)),17,'nave'),
 ('Nuestra Señora del Portillo',rect((456,806),(397,800),(400,773.5),(458,779.5)),16,'nave'),
 ('San Gil',rotate(box(1562,1092,1592,1112),35),15,'nave'),
 ('La Magdalena',rotate(box(2026,1112,2056,1134),35),14,'nave'),
 ('San Miguel',box(1806,1440,1846,1470),14,'nave'),
 ('Teatro',rotate(box(1572,1156,1602,1196),-28),17,'nave'),
]
TOR=[ # nombre, x, z, radio, alto, lados, inclinación
 ('Torre Nueva',1349.5,889,6.2,80,8,2.6),('Torre de San Pablo',1064,747,4.6,64,8,0),('Torre de La Seo',1860,847,5.2,88,4,0),
 ('Torre de la Magdalena',2026,1106,4,38,4,0),('Torre de San Gil',1560,1094,4,42,4,0),('Torre de San Miguel',1850,1444,3.6,36,4,0)]
PTA=[('Puerta del Carmen',903,1443,math.atan2(.63,.77),3,8.8),('Puerta de Santa Engracia',1217,1506,math.atan2(27,-43),3,8.5),('Puerta del Portillo',408,770,math.pi/2,1,8),
 ('Puerta de Sancho',500,474,math.atan2(-60,-66),1,7),('Puerta de San Ildefonso o de la Tripería',1397,549,0,1,7),('Puerta del Ángel',1858,722,0,1,8),
 ('Puerta del Sol',2213,1043,math.pi/2,1,7),('Puerta Quemada',1868,1470,0,1,7)]
TAPIA=[[(1228.6,1514.7),(1240,1521.5),(1274,1548),(1278,1580),(1294,1593),(1400,1593),(1403,1612),(1457,1630),(1563,1700),(1650,1715),(1737,1653),(1803,1500),(1845,1472),(1861,1470)],
 [(1875,1470),(1957,1463),(2000,1490),(2113,1490),(2220,1477),(2317,1413),(2350,1353),(2357,1253),(2300,1170),(2216,1052)],
 [(2213,1035),(2203,950),(2100,828),(1950,752),(1866,720)],[(1850,716),(1731,669),(1587,577),(1404,549)],[(1390,549),(1375,537),(1025,513),(688,470),(525,464),(506,470)],
 [(495,480),(435,527),(415,612),(414,710),(410,763)],[(406,778),(398,800),(400,900),(452,1013),(610,1245),(643,1277),(765,1354),(859,1409),(897.4,1438.4)],[(908.6,1447.6),(916,1451),(923,1451),(1004,1603),(1085,1500),(1125,1468),(1155,1468),(1197,1493),(1202.6,1497.3)]]
VACIO=[ # lo que en 1838 no estaba edificado así
 rotate(box(1335,1140,1412,1240),32), # palacio de la Diputación, posterior: solar del convento de San Francisco, arruinado en 1808
 Point(1349.5,889).buffer(9),Point(1458,1174).buffer(16),box(420,480,560,770)]
mon=unary_union([m[1].buffer(1.2) for m in MON]);vac=unary_union(VACIO)
tapU=unary_union([LineString(t) for t in TAPIA]).buffer(2.4)
pta=unary_union([Point(p[1],p[2]).buffer(9) for p in PTA]);tor=unary_union([Point(t[1],t[2]).buffer(t[3]+1.2) for t in TOR])
M.append(Polygon([(1020,1325),(1132,1325),(1132,1390),(1024,1390)],[[(1034,1336),(1118,1336),(1118,1380),(1036,1380)]]))
# recupera las esquinas que la detección redondea, dejando siempre calle entre manzanas
# Puerta del Carmen (fase 1): lo que dibuja el plano de 1861, leído a mano
ZC=rect((880,1240),(984,1240),(1000,1335),(1013,1337),(1030,1376),(1004,1420),(1010,1600),(925,1600),(880,1425))
ZE=Polygon([(1095,1402),(1141,1400),(1141,1338),(1158,1338),(1236,1368),(1290,1368),(1322,1434),(1412,1440),(1412,1600),(1270,1600),(1200,1484),(1095,1480)]) # entorno de Santa Engracia, plano de 1861
ZR=unary_union([Polygon([(1000,1322),(1018,1319),(1137,1317),(1137,1407),(1000,1407)]),Polygon([(1012,1286),(1141,1284),(1141,1308),(1012,1309)]),Polygon([(1146,1284),(1160,1281),(1218,1312),(1246,1345),(1236,1364),(1150,1352),(1143,1335)])]) # recorrido entre las dos puertas, plano de 1861
M=[m for m in M if not ZC.contains(m.centroid) and not ZE.contains(m.centroid)]
Q=lambda h,s,*p:(h,s,rect(*p))
EDIF=[Q(8.2,12,(891,1334),(904,1337),(938,1362),(933,1367)),Q(8.2,12,(891,1334),(914,1310),(923,1316),(904,1337)),Q(7.4,30,(911,1382),(936,1365),(942,1374),(921,1392)),Q(5.2,47,(911,1382),(921,1392),(924,1403),(919,1409)),
 Q(8.6,31,(893,1292),(914,1261),(921,1271),(908,1290)),Q(8.6,31,(914,1261),(944,1272),(940,1283),(920,1274)),Q(10,8,(955,1248),(966,1250),(950,1286),(940,1282)),Q(8,8,(966,1250),(975,1254),(974,1263),(962,1260)),Q(8,8,(975,1254),(979,1281),(972,1286),(970,1263)),Q(5,64,(952,1287),(956,1291),(923,1313),(918,1305)),Q(6.4,31,(893,1293),(908,1290.5),(922,1305),(914,1310)),Q(5.4,47,(966,1286),(976,1292),(969,1308),(961,1296)),
 Q(7.6,66,(996,1341),(1003,1352),(980,1388),(963,1378)),Q(5.4,50,(956,1386),(962,1379),(980,1389),(974,1400)),Q(6.4,10,(1001.5,1344),(1010,1339),(1013,1345),(1005,1351)),
 Q(6.8,29,(923,1426.5),(938,1409),(944,1412),(931,1428)),Q(5,47,(931,1428),(934,1425),(940,1430),(937,1434)),Q(6.6,83,(911,1445),(920.5,1429),(931.5,1436),(921,1448)),Q(4.6,64,(928,1441),(934,1438),(946,1458),(937,1463)),Q(4.6,64,(937,1463),(946,1458),(977,1522),(965,1527)),
 Q(9,12,(717,1724),(724,1731),(678,1684),(685,1677)),Q(9,12,(751,1707),(744,1714),(700,1664),(707,1658)),Q(9,12,(724,1731),(717,1724),(744,1700),(751,1707)),Q(13,12,(678,1684),(692,1698),(720,1672),(707,1658))]
T=STRtree(M);G=[]
for i,p in enumerate(M):
    g=p.buffer(2.6,join_style=2,mitre_limit=2.2)
    for j in T.query(g.buffer(4)):
        if j!=i: g=g.difference(M[j].buffer(2.6+3.0,join_style=2))
    g=unary_union([g,p]).simplify(1.7).buffer(0).difference(mon).difference(vac).difference(tapU).difference(pta).difference(tor)
    for q in getattr(g,'geoms',[g]):
        q=q.buffer(-1.2,join_style=2).buffer(1.2,join_style=2)
        for r in getattr(q,'geoms',[q]):
            if r.geom_type=='Polygon' and r.area>130: G.append(r)
CAS=[];n=0
for p in G:
    c=p.centroid;R=p.minimum_rotated_rectangle.exterior.coords
    a=max(((math.dist(R[k],R[k+1]),math.degrees(math.atan2(R[k+1][1]-R[k][1],R[k+1][0]-R[k][0]))) for k in range(2)))[1]
    q=rotate(p,-a,origin=(c.x,c.y));x0,z0,x1,z1=q.bounds;k=max(1,round((z1-z0)/12.5));h=(z1-z0)/k
    humilde=c.x<1230 and c.y<1010 or c.x>2130
    for i in range(k):
        x=x0
        while x<x1:
            w=random.uniform(6,11)
            if x1-x-w<4: w=x1-x+.1
            l=q.intersection(box(x,z0+i*h,x+w,z0+(i+1)*h));x+=w
            for r in getattr(l,'geoms',[l]):
                if r.geom_type!='Polygon' or r.area<14: continue
                r=Polygon(rotate(r,a,origin=(c.x,c.y)).exterior).simplify(.35)
                dentro=r.distance(p.exterior)>2.5 and all(r.distance(LineString(o.coords))>2.5 for o in p.interiors)
                if dentro and random.random()<.42: continue # patio
                f=random.choice((2,3,3) if humilde else (3,3,4,4)) - (1 if dentro else 0)
                H=3.4+(f-1)*3.0+random.uniform(-.25,.5)
                o=r.exterior.coords[:-1]
                if r.exterior.is_ccw: o=o[::-1]
                CAS.append([round(H*10),random.randrange(100),*[round(v*10) for xy in o for v in xy]]);n+=1
EDIF.append(Q(11,30,(936,1364),(959,1348),(966,1357),(943,1374)));EST=['convento']*12+['casa']*6+['nave']*2+['convento']*4+['iglesia'];ES=[]
for t,q in [('cuartel',Q(10,64,(1315,1500),(1364,1509),(1363,1521),(1314,1513))),('cuartel',Q(10,64,(1364,1509),(1401,1516),(1401,1528),(1363,1521))),('cuartel',Q(9.4,64,(1314,1513),(1324,1514),(1331,1580),(1321,1580))),('cuartel',Q(9.4,64,(1325,1535),(1351,1535),(1351,1546),(1326,1546))),('cuartel',Q(9.4,64,(1363,1535),(1387,1535),(1387,1546),(1363,1546))),('cuartel',Q(9.4,64,(1351,1519),(1363,1521),(1363,1580),(1351,1580))),('cuartel',Q(9.4,64,(1387,1526),(1401,1528),(1401,1580),(1387,1580))),('cuartel',Q(9.4,64,(1331,1568),(1351,1568),(1351,1580),(1332,1580))),('cuartel',Q(9.4,64,(1363,1568),(1387,1568),(1387,1580),(1363,1580))),
 ('nave',Q(3.6,64,(1284,1557),(1316,1550),(1318,1569),(1287,1575))),('casa',Q(7.6,12,(1281,1474),(1302,1442),(1317,1455),(1308,1485))),('casa',Q(6.8,31,(1243,1399),(1260,1407),(1250,1420),(1241,1414))),('nave',Q(5.2,47,(1133,1399),(1141,1408),(1147,1430),(1138,1431))),('casa',Q(7.2,8,(1138,1431),(1147,1430),(1160,1462),(1133,1472))),('nave',Q(5,66,(1104,1446),(1125,1454),(1131,1471),(1118,1470))),('casa',Q(7.4,29,(1142,1345),(1154,1350),(1156,1393),(1143,1404)))]: EDIF.append(q);EST.append(t)
NC=len(CAS);CAS=[c for c in CAS if not ZR.intersects(Polygon(list(zip([v/10 for v in c[2::2]],[v/10 for v in c[3::2]]))).buffer(-.5))];n-=NC-len(CAS)
R_=[('cuartel',Q(10.2,64,(1022,1325),(1078,1323.5),(1078,1334.5),(1026,1336))),('cuartel',Q(10.2,64,(1078,1323.5),(1134,1322),(1134,1333.5),(1078,1334.5))),('cuartel',Q(9.6,64,(1027,1336),(1036,1336),(1036,1391),(1027,1391))),('cuartel',Q(9.6,64,(1117,1333.5),(1134,1333.5),(1134,1391),(1117,1391))),('cuartel',Q(9.2,64,(1036,1383),(1117,1383),(1117,1390),(1036,1391))),('casa',Q(7.6,12,(1000,1342),(1021,1325.5),(1026,1336),(1005,1351))),('nave',Q(4.6,31,(1098,1391),(1134,1391),(1128,1404),(1098,1404))),
 ('iglesia',Q(9.5,64,(1174,1312),(1193,1318),(1188,1331),(1169,1323))),('convento',Q(8.6,30,(1190,1330),(1195,1320),(1238,1345),(1231,1357))),('convento',Q(7.8,30,(1156,1345),(1168,1324),(1184,1331),(1165,1351)))]
xs=[1015,1025,1034,1046,1056,1068,1079,1090,1100,1112,1122,1138]
fr=lambda x: 1302.5+(x-1015)*.06 if x<1100 else 1307.6-(x-1100)*.09
for i,(a,b) in enumerate(zip(xs,xs[1:])): R_.append(('casa',Q([7.4,10.2,8.1,10.6,7.2,9.8,10.4,7.7,10.1,7.3,8.4][i],[12,47,31,8,66,29,84,22,53,71,12][i],(a+.05,fr(a)),(b-.05,fr(b)),(b-.05,fr(b)-13),(a+.05,fr(a)-13))))
ax,az_,bx,bz=1152,1289.5,1208,1320.5;L_=math.dist((ax,az_),(bx,bz));ux,uz=(bx-ax)/L_,(bz-az_)/L_;c=[0,9,19.5,29,40,51,L_]
for i,(a,b) in enumerate(zip(c,c[1:])):
    p=lambda t,o:(ax+ux*t+uz*o,az_+uz*t-ux*o);R_.append(('casa',Q([8.2,10.3,7.5,10.1,7.8,8.6][i],[41,8,77,29,60,12][i],p(a+.05,0),p(b-.05,0),p(b-.05,10.5),p(a+.05,10.5))))
for t,q in R_: EDIF.append(q);EST.append(t)
for h,s0,q in EDIF:
    q=q.convex_hull;o=q.exterior.coords[:-1]
    if q.exterior.is_ccw: o=o[::-1]
    k=max(range(len(o)),key=lambda i:math.dist(o[i],o[(i+1)%len(o)]));o=o[k:]+o[:k]
    ES.append([EST[len(ES)],h,s0,*[round(v*10) for xy in o for v in xy]]);n+=1
print(len(G),'manzanas',n,'casas',round(sum(p.area for p in G)),'m2')
cc=lambda P:[round(v,1) for xy in P for v in xy]
def orden(p):
    o=p.exterior.coords[:-1];return cc(o[::-1] if p.exterior.is_ccw else o)
EBRO=[(-900,-200),(300,60),(700,40),(1050,110),(1310,281),(1525,375),(1762,437),(1937,506),(2100,562),(2275,650),(2450,737),(2900,1000),(3600,1300),(3600,1900),(2900,1240),(2560,1040),(2400,990),(2220,915),(2110,815),(1960,738),(1860,708),(1735,655),(1590,563),(1405,533),(1025,496),(690,452),(525,446),(420,420),(0,300),(-900,60)]
HUERVA=[(700,2300),(860,1900),(1062,1702),(1242,1640),(1345,1630),(1448,1642),(1563,1728),(1660,1745),(1740,1700),(1827,1660),(1873,1562),(1940,1532),(2033,1557),(2173,1627),(2340,1573),(2500,1527),(2650,1420),(2715,1270),(2690,1090)]
ISLA=[[(856,244),(1000,250),(1190,300),(1300,370),(1330,425),(1180,415),(980,350)],[(2030,590),(2130,620),(2195,695),(2100,670)]]
ARB=[]
def fila(a,b,off,paso):
    L=math.dist(a,b);ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L
    for i in range(int(L/paso)): ARB.append([round(a[0]+ux*i*paso-uz*off,1),round(a[1]+uz*i*paso+ux*off,1),0])
for o in(-19,-12,12,19): fila((1424,1212),(1232,1486),o,9)
for a,b in(((452,1013),(610,1245)),((643,1277),(859,1409))):
    for o in(9,17,27): fila(a,b,o,10)
for o in(-9,-16): fila((2000,1490),(2220,1477),-o,10)
SAL=[(1216,1505.5),(1240,1470),(1284,1400),(1330,1332)];TOR_=[(1215,1506.5),(1206,1520),(1186,1552),(1160,1606),(1137,1676),(1122,1722),(1100,1800)]
CALLE=[(903,1443),(935,1403.5),(961.5,1372),(991,1339),(1003,1326)]
VAL=[(902.6,1444),(894,1462),(845,1504),(760,1561),(690,1570),(600,1590)];PAS=[(899,1451),(912,1481),(935,1530),(975,1620),(1010,1680)]
ARB=[a for a in ARB if math.dist(a[:2],(903,1443))>20]
def fila2(L,off,paso):
    for a,b in zip(L,L[1:]):
        l=math.dist(a,b);ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l
        for i in range(int(l/paso)): ARB.append([round(a[0]+ux*(i+.6)*paso-uz*off+random.uniform(-.3,.3),1),round(a[1]+uz*(i+.6)*paso+ux*off+random.uniform(-.3,.3),1),2])
for o in(-4.4,4.4): fila2(CALLE[:-1],o,6.8)
for o in(-6,6): fila2(VAL[1:5],o,9);fila2([(912,1483)]+PAS[1:],o,9)
for a in ARB:
    if a[2]==0 and math.dist(a[:2],(903,1443))<230: a[2]=2
HUE=[[(898,1433),(937,1385),(921,1410),(909,1383),(889,1337),(870,1345),(822,1384)],[(914,1452),(938,1470),(964,1529),(985,1545),(1003,1600),(1112,1470),(1026,1392),(1002,1400),(976,1402),(946,1414),(941,1432)]]
for o in(-6.5,6.5): fila2(TOR_[1:5],o,8.5)
ARB=[a for a in ARB if not(math.dist(a[:2],(1216,1506))<24 or a[2]==1 and ZE.buffer(5).contains(Point(a[:2])))]
for a in ARB:
    if a[2]==0 and math.dist(a[:2],(1230,1470))<230: a[2]=2
HUE+=[[(1326,1442),(1408,1470),(1408,1508),(1318,1494)],[(1158,1398),(1236,1370),(1255,1392),(1238,1412),(1254,1424),(1232,1454)],[(1238,1517),(1250,1500),(1286,1518),(1271,1541)],[(1134,1500),(1163,1494),(1168,1507),(1118,1545)],[(1238,1530),(1262,1545),(1274,1582),(1240,1548)],[(1232,1564),(1284,1605),(1246,1595)]]
for o in(-6,6): fila2([(1149,1411),(1204,1461)],o,7.5)
ARB=[a for a in ARB if not(a[2]!=2 and ZR.buffer(3).contains(Point(a[:2])))]
EDU=unary_union([q.convex_hull for _,_,q in EDIF]).buffer(3)
dens=unary_union([EDU,*[LineString(x).buffer(10) for x in(CALLE,VAL,PAS,SAL,TOR_)]]+[p.buffer(5) for p in G]+[tapU.buffer(5),LineString(HUERVA).buffer(16),Polygon(EBRO).buffer(4),mon,pta.buffer(12)]);IN=Polygon([xy for t in TAPIA for xy in t]).buffer(0)
from shapely.prepared import prep
D=prep(dens);I=prep(IN);cam=prep(unary_union([LineString([(904,1445),(760,1560),(500,1700)]),LineString([(1217,1506),(1130,1660),(1040,1900)]),LineString([(408,770),(120,790)])]).buffer(9))
while len(ARB)<2300: # olivares y huertas
    x,z=random.uniform(-100,2900),random.uniform(430,2100);pt=Point(x,z)
    if D.contains(pt) or cam.contains(pt): continue
    if I.contains(pt) and random.random()<.72: continue
    if not I.contains(pt) and z<1250 and x>420 and random.random()<.5: continue
    ARB.append([round(x,1),round(z,1),1])
ACE=[[(1326,1458),(1350,1472),(1368,1486),(1400,1494),(1408,1497)],[(1154.5,1401.5),(1160,1393),(1185,1383),(1210,1375),(1230,1362),(1238,1349)],[(1022,1530),(1060,1510),(1088,1495),(1094,1470),(1101,1435),(1108,1416),(1118,1411),(1133,1410)]] # acequias del plano de 1861
RUTA=[(903,1443),(935,1403.5),(961.5,1372),(991,1339),(1006,1322),(1020,1314),(1060,1314),(1110,1314),(1132,1316),(1138,1326),(1138.3,1392),(1149,1410),(1204,1460),(1222,1481),(1217,1503)]
REC=RUTA[4:13]+[(1220,1475)]
# faroles: en esquinas y a lo largo de las calles, pegados a fachada
FAR=[];U=STRtree(G)
for p in G:
    o=list(p.exterior.coords)[:-1];acc=random.uniform(0,30)
    for i in range(len(o)):
        a,b=o[i],o[(i+1)%len(o)];L=math.dist(a,b)
        while acc<L:
            t=acc/L;x,z=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t;nx,nz=-(b[1]-a[1])/L,(b[0]-a[0])/L
            if p.contains(Point(x+nx,z+nz)): nx,nz=-nx,-nz
            q=(round(x+nx*.7,1),round(z+nz*.7,1))
            if IN.contains(Point(q)) and all(math.dist(q,f)>24 for f in FAR): FAR.append(q)
            acc+=34
        acc-=L
for x,z in((1046,1323.4),(1078,1322.6),(1110,1321.9),(1030,1304.2),(1066,1306.4),(1100,1308.4),(1134.7,1350),(1134.7,1380),(1141.4,1362),(1178,1303.1)): FAR.append((x,z))
json.dump(dict(paseo=cc([(1224,1492),(1240,1470),(1284,1400),(1330,1332),(1424,1212),(1436,1197)]),acequias=[cc(a) for a in ACE],ruta=cc(RUTA),casas=CAS,mon=[[n,h,t,orden(p)] for n,p,h,t in MON],torres=TOR,puertas=[[n,x,z,round(a,3),v,h] for n,x,z,a,v,h in PTA],tapia=[cc(t) for t in TAPIA],ebro=cc(EBRO),huerva=cc(HUERVA),islas=[cc(i) for i in ISLA],
 puente=[1937,510,1860,714],soportal=[1242,804,1319,684],caminos=[[13,cc(CALLE)],[9,cc(VAL)],[10,cc(PAS)],[19,cc(SAL)],[9,cc(TOR_)],[7.4,cc(REC)],[7,cc([(1138,1318),(1152,1301),(1170,1307),(1240,1346)])]],huertas=[cc(h) for h in HUE],edif=ES,zona=cc([(859,1409.5),(897.4,1438.4),(903,1443),(908.6,1447.6),(916,1451),(923,1451),(1004,1603),(1016,1420),(1032,1392),(1013,1337),(1003,1322),(984,1240),(880,1240)]),zona2=cc([(1095,1476),(1155,1468),(1197,1493),(1216,1506),(1240,1521.5),(1274,1548),(1278,1580),(1294,1593),(1405,1593),(1405,1440),(1325,1432),(1300,1372),(1236,1362),(1157,1340),(1141,1345),(1132,1400)]),fuente=[1458,1174],toros=[562,941,36],portada=[1291,1526,1317,1521],arboles=ARB,faroles=FAR),open('public/data/ciudad.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(ARB),'árboles',len(FAR),'faroles');import os;print(os.path.getsize('public/data/ciudad.json')//1024,'KB')
