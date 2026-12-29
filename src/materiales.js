import * as T from 'three'
// Uniformes compartidos: luz de faroles y antorchas (mapa cenital), hora y tiempo
export const U = { uLuz: { value: null }, uNoche: { value: 1 }, uT: { value: 0 } }
const COMUN = `uniform sampler2D uLuz;uniform float uNoche;uniform float uT;varying vec4 vF;varying vec3 vP;
float h1(vec2 p){p=mod(p,512.);p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 fuego(vec3 p){vec2 l=texture2D(uLuz,p.xz/vec2(2800.,2000.)).rg;float a=exp(-pow((p.y-2.8)/3.6,2.));float t=.82+.18*sin(uT*9.+p.x*.05)*sin(uT*5.3+p.z*.04);
return (l.r*vec3(1.,.56,.2)*1.5+l.g*vec3(1.,.4,.1)*2.6*t)*a*uNoche;}
`
export function mat (cuerpo, op = {}) {
  const m = new T.MeshLambertMaterial(op)
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U)
    s.vertexShader = 'attribute vec4 aF;varying vec4 vF;varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF;vec4 vq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nvq=instanceMatrix*vq;\n#endif\nvP=(modelMatrix*vq).xyz;')
    s.fragmentShader = COMUN + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 c=diffuseColor.rgb;vec3 e=vec3(0.);float luz=1.;float H=0.;\n' + cuerpo + '\ndiffuseColor.rgb=c;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (/\bH[+-]?=/.test(cuerpo) ? '{vec3 q=-vViewPosition,sx=dFdx(q),sy=dFdy(q),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1)*faceDirection;vec2 dh=vec2(dFdx(H),dFdy(H));normal=normalize(abs(de)*normal-sign(de)*(dh.x*r1+dh.y*r2)+1e-9*normal);}' : '') + (cuerpo.includes('/*arriba*/') ? 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);' : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=c*fuego(vP)*luz+e;')
  }
  m.customProgramCacheKey = () => cuerpo
  return m
}
// aF = u (m a lo largo), v (m de altura), semilla 0..1, alto total del muro
export const MURO = `
float s=vF.z;float n=rui(vP.xz*.7+vP.y*.9)*.5+rui(vec2(vF.x,vF.y)*2.3)*.5;
vec3 yeso=mix(vec3(.60,.47,.31),vec3(.70,.60,.46),fract(s*7.1));yeso=mix(yeso,vec3(.55,.38,.27),step(.72,fract(s*13.7)));
vec2 b=vec2(vF.x/.3+step(.5,fract(vF.y/.14))*.5,vF.y/.07);float cerca=clamp(1.-length(vP-cameraPosition)/22.,0.,1.);
float jun=max(step(.93,fract(b.x)),step(.82,fract(b.y)))*cerca;vec3 lad=vec3(.47,.27,.18)*(.82+.3*h1(floor(b)));lad=mix(lad,vec3(.5,.43,.34),jun*.7);
bool lb=fract(s*5.3)>.55;c=lb?lad:yeso;c*=.78+.4*n;
float pl=vF.y<3.4?0.:1.+floor((vF.y-3.4)/3.);float yy=vF.y<3.4?vF.y:mod(vF.y-3.4,3.);
float paso=2.35+.7*fract(s*3.7);float uu=mod(vF.x+paso*.5*fract(s*9.),paso)-paso*.5;float col=floor((vF.x+paso*.5*fract(s*9.))/paso);
float r=h1(vec2(col+s*91.,pl+3.));bool ult=3.4+pl*3.>vF.w-1.5;
float an=pl<.5?.62:(ult?.36:.45),y0=pl<.5?.05:(ult?1.05:.12),y1=pl<.5?2.45:(ult?1.95:2.15);
if(pl<.5&&r>.45){an=.38;y0=1.25;y1=2.15;}
float d=max(abs(uu)-an,max(y0-yy,yy-y1));bool cabe=vF.y+(y1-yy)<vF.w-.25&&r>.12;
if(cabe&&vF.w>3.){
 if(d<0.){vec3 mad=mix(vec3(.2,.13,.08),vec3(.2,.24,.18),step(.6,fract(s*17.)));mad*=.75+.35*step(.12,fract(uu*3.3+.5));c=mad*(d>-.06?.55:1.);
  float q=h1(vec2(col*3.1+s*37.,pl+11.));if(q>.93&&pl>.5&&d<-.07){e=vec3(1.,.52,.17)*(.5+.25*rui(vec2(uT*2.+q*50.,1.)))*uNoche*(abs(uu)<.03?.2:1.);}}
 else if(d<.13)c=mix(c,c*1.25+.03,.7);
 if(!ult&&pl>.5&&r>.5&&abs(uu)<an+.3){if(yy<.1)c=vec3(.3,.26,.22);else if(yy<1.05&&(fract(vF.x*7.)<.22||yy>.99))c*=.25;}
}
if(vF.y<.7&&vF.w>3.)c=mix(c,c*.72,.8);
float ale=vF.w-vF.y;if(ale<.28)c*=.55;
luz=1.;c*=.62+.38*smoothstep(0.,2.6,vF.y);`
export const TEJA = `
float s=vF.z;float o=fract(vF.x/.22);float n=rui(vP.xz*.5)*.6+rui(vP.xz*3.)*.4;
c=mix(vec3(.50,.27,.17),vec3(.60,.43,.28),fract(s*4.3))*(.7+.5*n);float ce=clamp(1.-length(vP-cameraPosition)/90.,0.,1.);
c*=1.-ce*.42*(1.-sin(o*3.1416));c*=1.-ce*.2*step(.9,fract(vF.y/.4));H=.03*sin(o*3.1416)*clamp(1.-length(vP-cameraPosition)/45.,0.,1.)-.012*fract(vF.y/.4)*ce;c*=.86+.28*h1(vec2(floor(vF.x/.22),floor(vF.y/.4)));luz=.35;`
export const SUELO = `
float n=rui(vP.xz*.12)*.5+rui(vP.xz*.9)*.3+rui(vP.xz*5.)*.2;float dc=length(vP-cameraPosition);
if(vF.x>.5){vec2 g=vP.xz/.105;vec2 ig=floor(g),fg=fract(g);float m=9.,kk=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(a,b);float q1=h1(ig+o),q2=h1(ig+o+7.7);float dd=length(o+vec2(q1,q2)*.7+.15-fg);if(dd<m){m=dd;kk=q1;}}
 vec3 tierra=vec3(.31,.26,.20)*(.7+.6*n);vec3 k=mix(vec3(.34,.30,.25),vec3(.44,.41,.36),kk)*(1.1-m*.7);c=mix(tierra,mix(tierra*.7,k,smoothstep(.62,.42,m)),clamp(1.-dc/9.,0.,1.)*smoothstep(.2,.55,rui(vP.xz*.35)+.18));}
else{vec2 q=floor(vP.xz/vec2(74.,52.)+rui(vP.xz*.006)*2.);float t=h1(q);c=t<.35?vec3(.36,.30,.19):(t<.7?vec3(.27,.31,.15):vec3(.42,.35,.23));
 float ang=t*3.1;c*=.93+.07*sin((vP.x*cos(ang)+vP.z*sin(ang))*5.+rui(vP.xz*.4)*3.)*clamp(1.-dc/90.,0.,1.);c*=.7+.6*n;float ce=clamp(1.-dc/45.,0.,1.);float g1=rui(vP.xz*2.3),g2=rui(vP.xz*13.),g3=rui(vP.xz*41.);c*=1.+ce*(.5*(g2-.5)+.45*(g3-.5));c=mix(c,vec3(.30,.32,.15)*(.55+.9*g3),ce*.6*smoothstep(.52,.75,g1*.7+g2*.35));c+=.13*ce*step(.86,rui(vP.xz*19.+7.));}`
export const PIEDRA = `
float n=rui(vP.xz*1.3+vP.y)*.5+rui(vec2(vF.x,vF.y)*3.)*.5;vec2 b=vec2(vF.x/.75+step(.5,fract(vF.y/.8))*.5,vF.y/.4);float ce=clamp(1.-length(vP-cameraPosition)/40.,0.,1.);
c*=.75+.4*n;c*=1.-ce*.3*max(step(.96,fract(b.x)),step(.93,fract(b.y)));`
export const AGUA = `
float n=rui(vP.xz*vec2(.05,.14)+vec2(uT*.12,uT*.05))*.6+rui(vP.xz*.5+vec2(uT*.5,0.))*.4;c=mix(vec3(.15,.19,.16),vec3(.33,.36,.29),n);luz=.5;`
// ladrillo de tapias, torres y templos: hiladas, pilastras y frisos de sombra
export const LADRILLO = `
float n=rui(vP.xz*1.1+vP.y*.7)*.5+rui(vec2(vF.x,vF.y)*2.4)*.5;float ce=clamp(1.-length(vP-cameraPosition)/24.,0.,1.);vec2 b=vec2(vF.x/.3+step(.5,fract(vF.y/.14))*.5,vF.y/.07);ce*=1.-smoothstep(.22,.6,fwidth(b.y));
c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.12,.98,.82),.38);c*=.72+.45*n;c*=1.+ce*.22*(h1(floor(b))-.5);c=mix(c,vec3(.52,.44,.34),ce*.55*max(step(.93,fract(b.x)),step(.82,fract(b.y))));H=ce*(-.007*max(smoothstep(.88,.95,fract(b.x)),smoothstep(.74,.84,fract(b.y)))+.006*h1(floor(b))+.006*rui(vec2(vF.x,vF.y)*38.));
if(vF.w>6.||vF.y>8.){float p=fract(vF.x/5.2);c*=p<.16?1.14:.94;float f=mod(vF.y,6.4);if(f>5.7){vec2 r=vec2(vF.x+vF.y,vF.x-vF.y)/.5;c*=mod(floor(r.x)+floor(r.y),2.)<.5?.72:1.12;}
 if(vF.w>6.&&p>.42&&p<.74&&vF.y>vF.w*.52&&vF.y<vF.w*.74)c*=.28;}`
// sillares: color por pieza, líquenes, hollín bajo la cornisa e impactos de los Sitios. aF = u, v, semilla, daño
export const SILLAR = `
float s=vF.z;vec3 gn=normalize(cross(dFdx(vP),dFdy(vP)));vec2 q=(abs(gn.y)>.7?vP.xz:vF.xy)+s*37.;float di=length(vP-cameraPosition);float ce=clamp(1.-di/26.,0.,1.),mc=clamp(1.-di/7.,0.,1.);
float n=rui(q*2.1)*.5+rui(q*9.)*.3+rui(q*31.)*.2;float g1=rui(q*58.),g2=rui(q*131.),po=smoothstep(.62,.9,rui(q*23.)*.55+rui(q*47.)*.5);
c=mix(vec3(.55,.47,.35),vec3(.70,.64,.53),fract(s*5.7));c=mix(c,vec3(.60,.42,.29),step(.8,fract(s*11.3))*.6);c*=.68+.62*n;
H=ce*(.010*rui(q*6.)+.007*rui(q*17.)-.006*po)+mc*(.0016*g1+.0007*g2);c*=1.-.24*po*ce;c*=1.+mc*.28*(g1-.5)+mc*.16*(g2-.5);
float ve=rui(vec2(q.x*.7,q.y*7.+rui(q*1.4)*2.));c*=1.-.14*ce*smoothstep(.55,.75,ve);H-=ce*.004*smoothstep(.6,.8,ve);
float li=smoothstep(.60,.70,rui(q*3.3)*.6+rui(q*14.)*.4);c=mix(c,mix(vec3(.55,.53,.43),vec3(.62,.50,.22),step(.5,rui(q*1.1))),li*.5*step(.35,fract(s*7.7)));H+=ce*.002*li*g1;
c=mix(c,vec3(.20,.18,.15),.55*smoothstep(.5,.85,rui(vec2(vF.x*2.4,vF.y*.35)+3.))*smoothstep(3.5,8.,vF.y));c=mix(c,vec3(.33,.29,.22),.5*smoothstep(.9,.0,vF.y));c=mix(c,vec3(.24,.27,.13),.4*smoothstep(.5,.05,vF.y+.5*n-.2));
for(int i=0;i<2;i++){float es=i==0?1.15:3.1;vec2 g=vF.xy*es+float(i)*9.,k=floor(g);float a=h1(k+float(i)*3.);vec2 o=fract(g)-.5-(vec2(h1(k+1.3),h1(k+4.1))-.5)*.5;float r=length(o)*(1.+.45*(rui(g*7.)-.5)+.2*(rui(g*19.)-.5)),m=.10+.16*fract(a*17.);
 if(a>.80-.35*vF.w&&r<m*1.35){float t=r/m;H-=(.55*m/es)*(1.-smoothstep(0.,1.,t))*min(1.,ce*2.);c*=mix(.62,1.,smoothstep(.1,.95,t));c=mix(c,vec3(.74,.67,.55)*(.8+.3*g1),.5*smoothstep(.55,.9,t)*smoothstep(1.3,1.,t));}}`
export const MADERA = `
float t=floor(vF.x/.17+vF.z*5.),x=fract(vF.x/.17+vF.z*5.);float di=length(vP-cameraPosition),ce=clamp(1.-di/22.,0.,1.);float h=h1(vec2(t,3.+floor(vF.z*9.)));
float ve=rui(vec2(vF.x*46.+rui(vec2(vF.x*4.,vF.y*.8))*7.,vF.y*2.2+h*30.)),n=rui(vec2(vF.x*24.,vF.y*1.6)+t*7.);
vec3 pi=vF.z<.22?vec3(.17,.20,.16):vF.z<.5?vec3(.27,.18,.11):vec3(.31,.25,.18);c=pi*(.72+.5*h)*(.6+.35*n+.4*ve);float ju=smoothstep(.93,.99,x);c*=1.-.7*ju;H=ce*(.004*ve-.012*ju);
float nu=length((vec2(x-.5,fract(vF.y*.7+h)-.5))*vec2(1.,8.));c*=1.-.45*smoothstep(.22,.05,nu)*step(.5,h);
c=mix(c,vec3(.36,.33,.28)*(.6+.6*ve),.4*smoothstep(.8,0.,vF.y));c=mix(c,vec3(.34,.32,.28),.25*smoothstep(.55,.8,rui(vF.xy*1.7)));`
// aF = largo, altura, semilla, alto. Ladrillo o yeso con desconchones que enseñan el ladrillo
export const PARED = `
float s=vF.z;float di=length(vP-cameraPosition),ce=clamp(1.-di/26.,0.,1.),mc=clamp(1.-di/8.,0.,1.);vec2 q=vF.xy+s*53.;float n=rui(q*.6)*.5+rui(q*2.3)*.3+rui(q*8.)*.2,g1=rui(q*44.),g2=rui(q*117.);
vec2 b=vec2(vF.x/.3+step(.5,fract(vF.y/.14))*.5,vF.y/.07);ce*=1.-smoothstep(.22,.6,fwidth(b.y));float jun=max(smoothstep(.89,.95,fract(b.x)),smoothstep(.76,.86,fract(b.y)));float bh=h1(floor(b));
vec3 lad=mix(vec3(.43,.27,.19),vec3(.52,.36,.25),bh);lad=mix(lad,vec3(.50,.43,.34),jun*.7*ce);vec3 yeso=mix(vec3(.58,.48,.35),vec3(.68,.61,.50),fract(s*7.1));yeso=mix(yeso,vec3(.55,.41,.31),step(.72,fract(s*13.7)));
bool lb=fract(s*5.3)>.55||vF.w>90.;float bajo=smoothstep(2.4,.2,vF.y);float de=lb?1.:smoothstep(.015,.03,rui(q*.9)*.55+rui(q*4.)*.3+rui(q*15.)*.15+.20*bajo-.70);
c=mix(yeso*(.93+.14*g1*mc),lad,de);H=ce*de*(-.007*jun+.004*bh)+(1.-de)*(ce*.010*rui(q*3.1)+.016*ce+mc*(.0025*g1+.0012*g2))+de*mc*.0035*g1;
c*=.74+.46*n;float ch=rui(vec2(q.x*2.7,vF.y*.22));c*=1.-.24*smoothstep(.55,.85,ch)*smoothstep(.0,1.,vF.y/max(vF.w,1.));c=mix(c,c*vec3(.66,.64,.58),.75*bajo*smoothstep(.25,.75,rui(q*vec2(1.3,.8))+.5*bajo-.1));
float gr=abs(rui(q*.55+rui(q*3.)*.12)-.5);if(!lb&&gr<.006){c*=1.-.45*ce;H-=.006*ce;}if(vF.w<90.&&vF.w-vF.y<.6&&vF.y<vF.w)c*=.80;`
export const CORTEZA = `
float di=length(vP-cameraPosition),ce=clamp(1.-di/16.,0.,1.);float r=rui(vec2(vF.x*26.+rui(vP.xy*5.)*2.,vF.y*3.2)),n=rui(vec2(vF.x*60.,vF.y*14.));float gr=clamp(vF.z/.2,0.,1.);
c=mix(vec3(.27,.22,.17),vec3(.40,.37,.31),gr)*(.62+.55*r+.2*n);c*=1.-.45*gr*ce*smoothstep(.38,.22,r);H=ce*gr*(.022*r+.005*n);c=mix(c,vec3(.33,.34,.20),.35*gr*smoothstep(.5,.75,rui(vP.xz*6.+vP.y*1.7)));`
export const HIERBA = `/*arriba*/
c=mix(mix(vec3(.17,.19,.07),vec3(.38,.37,.17),h1(floor(vP.xz*3.))),vec3(.50,.44,.26),step(.62,fract(vF.z*7.3)))*(.55+.8*vF.y);`
export const TIERRA = `
float di=length(vP-cameraPosition),ce=clamp(1.-di/30.,0.,1.);float n=rui(vP.xz*.4)*.4+rui(vP.xz*2.1)*.35+rui(vP.xz*9.)*.25,g1=rui(vP.xz*37.);c=mix(vec3(.38,.31,.22),vec3(.48,.40,.29),n)*(.75+.4*n);
c=mix(c,vec3(.27,.30,.13)*(.6+.8*g1),.75*smoothstep(.46,.62,rui(vP.xz*.7)*.6+rui(vP.xz*5.)*.4));c*=1.+ce*.3*(g1-.5);H=ce*(.02*rui(vP.xz*4.)+.008*g1);`
// aF = 0, distancia al eje (m), avance (m), semiancho
export const CAMINO = `
float a=abs(vF.y+.5*(rui(vec2(vF.z*.12,1.))-.5));if(abs(vF.y)+1.3*rui(vP.xz*1.1)*rui(vP.xz*4.)>vF.w-.1)discard;float n=rui(vP.xz*.5)*.4+rui(vP.xz*2.7)*.35+rui(vP.xz*11.)*.25;c=mix(vec3(.40,.32,.22),vec3(.52,.43,.31),n)*(.75+.4*n);
for(int i=0;i<2;i++){float r=abs(a-(i==0?.78:2.3)-.12*rui(vec2(vF.z*.5,float(i))));c*=1.-.32*smoothstep(.26,.03,r);}
c=mix(c,vec3(.30,.28,.15)*(.7+.6*n),smoothstep(vF.w*.72,vF.w*.95,a+.8*rui(vP.xz*.8)));float ce=clamp(1.-length(vP-cameraPosition)/20.,0.,1.);vec2 gp=vP.xz*9.,ip=floor(gp);float hp=h1(ip);float rp=length(fract(gp)-.5-(vec2(h1(ip+3.1),h1(ip+7.7))-.5)*.5)/(.10+.18*fract(hp*13.));float pe=step(.72,hp)*smoothstep(1.,.75,rp);c=mix(c,vec3(.52,.48,.41)*(.7+.5*fract(hp*31.)),pe*ce*.8);float g1=rui(vP.xz*43.);c*=1.+ce*.25*(g1-.5);H=ce*(.018*rui(vP.xz*3.)+.006*g1+.014*pe*sqrt(max(0.,1.-rp*rp))-.03*(smoothstep(.3,.05,abs(a-.9))+smoothstep(.3,.05,abs(a-2.4))));`
export const HUERTA = `
vec2 p=vP.xz*mat2(.77,-.63,.63,.77);vec2 k=floor(p/vec2(11.,17.));vec2 f=fract(p/vec2(11.,17.))*vec2(11.,17.);float q=h1(k);float n=rui(vP.xz*1.7)*.5+rui(vP.xz*7.)*.5;
vec3 ti=vec3(.29,.21,.14)*(.65+.7*n);float su=.5+.5*sin((q>.5?p.x:p.y)*7.4+rui(vP.xz)*1.4);c=ti*(.62+.5*su);float ve=step(.42,q)*smoothstep(.55,.9,su)*step(.33,rui(p*2.6+q*9.));c=mix(c,mix(vec3(.17,.25,.08),vec3(.34,.40,.18),fract(q*9.))*(.6+.7*n),ve*.9);H=.05*su*clamp(1.-length(vP-cameraPosition)/40.,0.,1.);
if(f.x<.8||f.y<.8)c=vec3(.42,.34,.24)*(.7+.5*n);`
