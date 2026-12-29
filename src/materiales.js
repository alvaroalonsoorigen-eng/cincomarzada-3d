import * as T from 'three'
// Uniformes compartidos: luz de faroles y antorchas (mapa cenital), hora y tiempo
export const U = { uLuz: { value: null }, uNoche: { value: 1 }, uT: { value: 0 } }
const COMUN = `uniform sampler2D uLuz;uniform float uNoche;uniform float uT;varying vec4 vF;varying vec3 vP;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 fuego(vec3 p){vec2 l=texture2D(uLuz,p.xz/vec2(2800.,2000.)).rg;float a=exp(-pow((p.y-2.8)/3.6,2.));float t=.82+.18*sin(uT*9.+p.x*.05)*sin(uT*5.3+p.z*.04);
return (l.r*vec3(1.,.56,.2)*1.5+l.g*vec3(1.,.4,.1)*2.6*t)*a*uNoche;}
`
export function mat (cuerpo, op = {}) {
  const m = new T.MeshLambertMaterial(op)
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U)
    s.vertexShader = 'attribute vec4 aF;varying vec4 vF;varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF;vP=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = COMUN + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 c=diffuseColor.rgb;vec3 e=vec3(0.);float luz=1.;\n' + cuerpo + '\ndiffuseColor.rgb=c;')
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
c*=1.-ce*.42*(1.-sin(o*3.1416));c*=1.-ce*.2*step(.9,fract(vF.y/.4));luz=.35;`
export const SUELO = `
float n=rui(vP.xz*.12)*.5+rui(vP.xz*.9)*.3+rui(vP.xz*5.)*.2;float dc=length(vP-cameraPosition);
if(vF.x>.5){vec2 g=vP.xz/.105;vec2 ig=floor(g),fg=fract(g);float m=9.,kk=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(a,b);float q1=h1(ig+o),q2=h1(ig+o+7.7);float dd=length(o+vec2(q1,q2)*.7+.15-fg);if(dd<m){m=dd;kk=q1;}}
 vec3 tierra=vec3(.31,.26,.20)*(.7+.6*n);vec3 k=mix(vec3(.34,.30,.25),vec3(.44,.41,.36),kk)*(1.1-m*.7);c=mix(tierra,mix(tierra*.7,k,smoothstep(.62,.42,m)),clamp(1.-dc/9.,0.,1.)*smoothstep(.2,.55,rui(vP.xz*.35)+.18));}
else{vec2 q=floor(vP.xz/vec2(74.,52.)+rui(vP.xz*.006)*2.);float t=h1(q);c=t<.35?vec3(.36,.30,.19):(t<.7?vec3(.27,.31,.15):vec3(.42,.35,.23));
 float ang=t*3.1;c*=.93+.07*sin((vP.x*cos(ang)+vP.z*sin(ang))*5.+rui(vP.xz*.4)*3.)*clamp(1.-dc/90.,0.,1.);c*=.7+.6*n;}`
export const PIEDRA = `
float n=rui(vP.xz*1.3+vP.y)*.5+rui(vec2(vF.x,vF.y)*3.)*.5;vec2 b=vec2(vF.x/.75+step(.5,fract(vF.y/.8))*.5,vF.y/.4);float ce=clamp(1.-length(vP-cameraPosition)/40.,0.,1.);
c*=.75+.4*n;c*=1.-ce*.3*max(step(.96,fract(b.x)),step(.93,fract(b.y)));`
export const AGUA = `
float n=rui(vP.xz*vec2(.05,.14)+vec2(uT*.12,uT*.05))*.6+rui(vP.xz*.5+vec2(uT*.5,0.))*.4;c=mix(vec3(.15,.19,.16),vec3(.33,.36,.29),n);luz=.5;`
// ladrillo de tapias, torres y templos: hiladas, pilastras y frisos de sombra
export const LADRILLO = `
float n=rui(vP.xz*1.1+vP.y*.7)*.5+rui(vec2(vF.x,vF.y)*2.4)*.5;float ce=clamp(1.-length(vP-cameraPosition)/24.,0.,1.);vec2 b=vec2(vF.x/.3+step(.5,fract(vF.y/.14))*.5,vF.y/.07);
c*=.72+.45*n;c*=1.+ce*.22*(h1(floor(b))-.5);c=mix(c,vec3(.52,.44,.34),ce*.55*max(step(.93,fract(b.x)),step(.82,fract(b.y))));
if(vF.w>6.||vF.y>8.){float p=fract(vF.x/5.2);c*=p<.16?1.14:.94;float f=mod(vF.y,6.4);if(f>5.7){vec2 r=vec2(vF.x+vF.y,vF.x-vF.y)/.5;c*=mod(floor(r.x)+floor(r.y),2.)<.5?.72:1.12;}
 if(vF.w>6.&&p>.42&&p<.74&&vF.y>vF.w*.52&&vF.y<vF.w*.74)c*=.28;}`
