/* KartBorsa — 3B paket açma sahnesi (26 Aralık 2026). Three.js ile; derlenmiş hâli kökteki kb-paket3b.js.
   Derleme: bu klasördeki derle.sh. Yalnız paket açılınca yüklenir (paket-ac.js → import()).
   Bakış: masanın üstünden aşağı. x sağ, y yukarı (ekran), z kameraya doğru; masa z = MASA. Birim: 1 = 10 cm (kart 0,63 × 0,88). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, PlaneGeometry, SphereGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, MeshDepthMaterial, CanvasTexture, Texture, PMREMGenerator, SpotLight, PointLight, AmbientLight,
  SRGBColorSpace, NeutralToneMapping, PCFShadowMap, DoubleSide, BackSide, FrontSide, AdditiveBlending, RepeatWrapping, Color, Vector2, Vector3, Euler,
  InstancedMesh, Object3D, LinearMipmapLinearFilter, LinearFilter, RGBADepthPacking, DynamicDrawUsage
} from 'three';

const KW=.63,KH=.88,PW=.74,PH=1.30,MASA=-.42,ARA=.0055,VT=.872;
const sinir=(x,a,b)=>x<a?a:x>b?b:x, kar=(a,b,t)=>a+(b-a)*t;
const yum=(a,b,x)=>{const t=sinir((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const cikis=t=>1-Math.pow(1-t,3), girCik=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function rast(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gurultu1(s){const r=rast(s),n=Array.from({length:64},()=>r()*2-1);return x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return kar(n[i&63],n[(i+1)&63],u);};}

export function destek(){try{const c=document.createElement('canvas');const g=c.getContext('webgl2');if(!g)return false;const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();return true;}catch(e){return false;}}

/* ---------------------------------------------------------------- paket kapağı (KartBorsa'nın kendi tasarımı + set logosu) */
export function kapakCiz(o,olcek=1){
  const W=Math.round(1024*olcek),H=Math.round(W*PH/PW),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=rast(o.tohum||1);
  const m=document.createElement('canvas');m.width=W>>1;m.height=H>>1;const mg=m.getContext('2d');           // G: pürüz, B: metal
  const h=o.hue,k=W/1024,h2=(h+38)%360,h3=(h+188)%360;const hs=(hh,s,l,a=1)=>{const y=Math.max(0,1-Math.abs(((hh%360)-118))/48);return `hsla(${hh},${s*(1-.3*y)}%,${l*(1-.2*y)}%,${a})`;};   /* yeşiller neon görünmesin */
  const zemin=g.createLinearGradient(0,0,W*.35,H);
  if(o.tanri)['#ff4d6a','#ffb03a','#3fdc8a','#36a2ff','#b45cff'].forEach((x,i)=>zemin.addColorStop(i/4,x));
  else{zemin.addColorStop(0,hs(h,92,66));zemin.addColorStop(.42,hs(h2,86,50));zemin.addColorStop(1,hs((h+340)%360,84,30));}
  g.fillStyle=zemin;g.fillRect(0,0,W,H);
  const cx=W/2,cy=H*.43;
  // ışık huzmeleri
  g.save();g.globalCompositeOperation='screen';
  const n=26+Math.floor(r()*18);for(let i=0;i<n;i++){const a=(i+r()*.7)/n*Math.PI*2,w=.018+r()*.07,L=H*(.6+r()*.5);const gr=g.createRadialGradient(cx,cy,W*.06,cx,cy,L);
    gr.addColorStop(0,hs(i%3?h2:h3,95,72,.55));gr.addColorStop(.35,hs(i%3?h:h3,90,55,.22));gr.addColorStop(1,hs(h,90,50,0));g.fillStyle=gr;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a-w)*L,cy+Math.sin(a-w)*L);g.lineTo(cx+Math.cos(a+w)*L,cy+Math.sin(a+w)*L);g.fill();}
  const bicim=(o.tohum||0)%4;
  if(bicim===0)for(let i=0;i<7;i++){g.strokeStyle=hs(i%2?h3:h2,95,70,.32);g.lineWidth=k*(6+r()*34);g.beginPath();const y=H*(.12+i*.12);g.moveTo(-50,y);g.bezierCurveTo(W*.3,y-H*(.12+r()*.1),W*.65,y+H*(.1+r()*.12),W+50,y-H*.06);g.stroke();}
  else if(bicim===1)for(let i=0;i<34;i++){const a=r()*6.283,d=W*(.18+r()*.75),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*1.35,b=k*(30+r()*130);g.fillStyle=hs(r()<.4?h3:h2,95,68,.10+r()*.22);g.beginPath();g.moveTo(x+Math.cos(a)*b,y+Math.sin(a)*b);g.lineTo(x+Math.cos(a+2.3)*b*.35,y+Math.sin(a+2.3)*b*.35);g.lineTo(x+Math.cos(a-2.3)*b*.35,y+Math.sin(a-2.3)*b*.35);g.fill();}
  else if(bicim===2)for(let i=0;i<9;i++){g.strokeStyle=hs(i%2?h2:h3,95,72,.30-.02*i);g.lineWidth=k*(3+r()*16);g.beginPath();g.ellipse(cx,cy,W*(.22+i*.075),W*(.22+i*.075)*(1.05+r()*.3),r()*3,r()*3,3.4+r()*2.6);g.stroke();}
  else for(let i=0;i<5;i++){g.strokeStyle=hs(i%2?h2:h3,100,80,.5);g.lineWidth=k*(2+r()*5);g.shadowColor=hs(h2,100,65);g.shadowBlur=26*k;g.beginPath();let x=W*r(),y=0;g.moveTo(x,y);while(y<H){x+=(r()-.5)*150*k;y+=H*(.03+r()*.05);g.lineTo(x,y);}g.stroke();}
  g.shadowBlur=0;
  const par=g.createRadialGradient(cx,cy,0,cx,cy,W*.62);par.addColorStop(0,'rgba(255,255,255,.75)');par.addColorStop(.35,hs(h2,100,75,.35));par.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=par;g.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${.15+r()*.6})`;g.beginPath();g.arc(r()*W,r()*H,k*(.8+r()*r()*5),0,7);g.fill();}
  g.restore();
  const alt=g.createLinearGradient(0,H*.66,0,H);alt.addColorStop(0,'rgba(0,0,0,0)');alt.addColorStop(.5,'rgba(4,6,16,.34)');alt.addColorStop(1,'rgba(4,6,16,.5)');g.fillStyle=alt;g.fillRect(0,H*.6,W,H*.4);
  mg.fillStyle='rgb(0,96,176)';mg.fillRect(0,0,m.width,m.height);                                                // folyo: parlak metal mürekkep
  // set logosu
  const F='"Bricolage Grotesque",Figtree,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  let logoVar=false;if(o.logo&&o.logo.naturalWidth){try{const iw=o.logo.naturalWidth,ih=o.logo.naturalHeight,s=Math.min(W*.82/iw,H*.25/ih),w=iw*s,hh=ih*s;
    g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=34*k;g.shadowOffsetY=12*k;g.drawImage(o.logo,cx-w/2,cy-hh/2,w,hh);g.restore();
    const t=document.createElement('canvas');t.width=m.width;t.height=m.height;const tg=t.getContext('2d');tg.drawImage(o.logo,(cx-w/2)/2,(cy-hh/2)/2,w/2,hh/2);tg.globalCompositeOperation='source-in';tg.fillStyle='rgb(0,120,22)';tg.fillRect(0,0,t.width,t.height);mg.drawImage(t,0,0);logoVar=true;}catch(e){}}
  const yazi=(t,x,y,b,en,renk,kal=800)=>{let s=b;g.font=`${kal} ${s*k}px ${F}`;while(g.measureText(t).width>en*W&&s>14){s-=2;g.font=`${kal} ${s*k}px ${F}`;}g.fillStyle=renk;g.fillText(t,x,y);mg.font=`${kal} ${s*k/2}px ${F}`;mg.textAlign=g.textAlign;mg.textBaseline='middle';mg.fillStyle='rgb(0,130,10)';mg.fillText(t,x/2,y/2);};
  g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=16*k;g.shadowOffsetY=5*k;
  if(!logoVar)yazi(o.ad,cx,cy,120,.84,'#fff');
  yazi('KARTBORSA',cx,H*.185,54,.7,'rgba(255,255,255,.96)');
  if(logoVar)yazi(o.ad,cx,H*.775,60,.84,'#fff');
  yazi(o.tanri?'EFSANE':'SANAL BOOSTER',cx,H*.825,30,.7,'rgba(255,255,255,.8)',700);
  g.textAlign='left';yazi(o.dil,W*.09,H*.9,34,.3,'rgba(255,255,255,.9)');g.textAlign='right';yazi(o.sayi,W*.91,H*.9,34,.4,'rgba(255,255,255,.9)');g.restore();
  // kaynak bantları (üst/alt mühür) ve testere dişi kenar
  for(const [y0,y1] of [[0,H*.062],[H*.938,H]]){g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,y0,W,y1-y0);mg.fillStyle='rgb(0,120,225)';mg.fillRect(0,y0/2,m.width,(y1-y0)/2);}
  g.globalCompositeOperation='destination-out';const d=W/44,dy=H*.0085;g.beginPath();for(let i=0;i<44;i++){g.moveTo(i*d,0);g.lineTo((i+.5)*d,dy);g.lineTo((i+1)*d,0);g.moveTo(i*d,H);g.lineTo((i+.5)*d,H-dy);g.lineTo((i+1)*d,H);}g.fill();g.globalCompositeOperation='source-over';
  return {renk:c,mal:m};}

/* kırışık + mühür çizgileri → normal haritası */
let NORMAL=null;
function folyoNormal(){if(NORMAL)return NORMAL;const w=512,h=900,y=new Float32Array(w*h),r=rast(77);
  const kat=[];for(let i=0;i<46;i++){const ust=r()<.5,x=r()*w,l=h*(.08+r()*.24),e=(r()-.5)*.8;kat.push({x,ust,l,e,g:3+r()*9,a:(.35+r()*.75)*(r()<.5?-1:1)});}
  for(let i=0;i<26;i++)kat.push({x:r()*w,y:h*(.15+r()*.7),l:h*(.05+r()*.14),e:(r()-.5)*3,g:2+r()*6,a:(.15+r()*.35)*(r()<.5?-1:1),orta:true});
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let z=0;const v=j/h;if(v<.062||v>.938)z+=Math.sin(i/w*Math.PI*2*62)*.55;y[j*w+i]=z;}
  for(const q of kat){const y0=q.orta?q.y:q.ust?h*.06:h*.94-q.l;for(let j=Math.max(0,y0|0);j<Math.min(h,y0+q.l);j++){const t=q.orta?Math.sin((j-y0)/q.l*Math.PI):q.ust?1-(j-y0)/q.l:(j-y0)/q.l;const mx=q.x+(j-y0)*q.e;for(let i=Math.max(0,mx-q.g*3|0);i<Math.min(w,mx+q.g*3);i++){const d=(i-mx)/q.g;y[j*w+i]+=q.a*t*Math.exp(-d*d)*2.2;}}}
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),D=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=y[j*w+Math.min(w-1,i+1)]-y[j*w+Math.max(0,i-1)],b=y[Math.min(h-1,j+1)*w+i]-y[Math.max(0,j-1)*w+i];const n=1/Math.hypot(a,b,1.4),p=(j*w+i)*4;D[p]=127.5-a*n*127.5;D[p+1]=127.5+b*n*127.5;D[p+2]=127.5+1.4*n*127.5;D[p+3]=255;}
  g.putImageData(im,0,0);NORMAL=c;return c;}

const doku=(c,srgb,aniso=8)=>{const t=new CanvasTexture(c);if(srgb)t.colorSpace=SRGBColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;t.minFilter=LinearMipmapLinearFilter;return t;};

/* ---------------------------------------------------------------- stüdyo ışığı (yansımalar için ortam) */
function ortam(ren){const s=new Scene(),p=new PMREMGenerator(ren);
  const oda=new Mesh(new SphereGeometry(10,32,16),new MeshBasicMaterial({color:0x2a2e3a,side:BackSide}));s.add(oda);
  const panel=(x,y,z,w,h,i,renk=0xffffff)=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:new Color(renk).multiplyScalar(i),side:DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
  panel(-3.4,4.6,4.2,3.6,1.7,9);panel(4.4,1.4,3.6,.8,5,8,0xdfeaff);panel(-5,-1.4,3,.8,4.4,5,0xffe2c4);panel(0,-5,3,6,1,4);panel(.8,5.6,1.4,7,.6,7);panel(-1.7,-.6,7.5,.5,3.4,1.6);panel(2.1,.4,7.5,.3,3.8,1.4);
  const t=p.fromScene(s,.025).texture;p.dispose();return t;}

/* ---------------------------------------------------------------- paket ağı */
function paketKur(kapak,aniso){
  const NX=64,NG=84,NS=14,r1=gurultu1(11),r2=gurultu1(29),jag=gurultu1(5);
  const vt=u=>VT+.0045*jag(u*9+20)+.003*jag(u*31+7);
  const kabar=(u,v,on)=>{const m=yum(.055,.19,v)*(1-yum(.80,.945,v)),e=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),3.4)),.62);
    let z=.072*m*e;const kq=Math.exp(-Math.min(v-.055,.945-v)*13)*(v>.055&&v<.945?1:0);z+=kq*e*.013*Math.sin(u*17+(on?0:2)+r1(u*4)*2);z+=m*e*.011*r2(u*2.6+v*5.2+(on?0:9));return Math.max(on?.0016:.001,z);};
  const G=(ny,v0,v1)=>{const g=new BufferGeometry(),n=(NX+1)*(ny+1),P=new Float32Array(n*3),U=new Float32Array(n*2),I=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=NX;i++){const u=i/NX*2-1,v=kar(v0(u),v1(u),j/ny),k=j*(NX+1)+i;U[k*2]=i/NX;U[k*2+1]=v;}
    for(let j=0;j<ny;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;I.push(a,b,d,a,d,c);}
    g.setAttribute('position',new BufferAttribute(P,3).setUsage(DynamicDrawUsage));g.setAttribute('uv',new BufferAttribute(U,2));g.setIndex(I);return g;};
  const harita=doku(kapak.renk,true,aniso),mal=doku(kapak.mal,false,aniso),nor=doku(folyoNormal(),false,aniso);
  const dis=o=>{const m=new MeshPhysicalMaterial({map:harita,roughnessMap:mal,metalnessMap:mal,normalMap:nor,normalScale:new Vector2(.95,.95),metalness:1,roughness:.86,clearcoat:.75,clearcoatRoughness:.13,iridescence:.45,iridescenceIOR:1.5,iridescenceThicknessMinimum:140,iridescenceThicknessMaximum:420,envMapIntensity:1.75,alphaTest:.5,side:o});return m;};
  const ic=o=>new MeshStandardMaterial({color:0xd9dde4,metalness:.92,roughness:.36,normalMap:nor,normalScale:new Vector2(.5,.5),alphaMap:null,side:o,envMapIntensity:.9});
  const grup=new Group(),govde=new Group(),serit=new Group();grup.add(govde,serit);
  const par=[];const alt0=()=>0,ust1=()=>1;
  for(const on of [true,false])for(const s of [false,true]){const g=s?G(NS,vt,ust1):G(NG,alt0,vt);const md=dis(on?FrontSide:BackSide),mi=ic(on?BackSide:FrontSide);
    const a=new Mesh(g,md),b=new Mesh(g,mi);a.castShadow=true;a.receiveShadow=!s;b.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;(s?serit:govde).add(a,b);par.push({g,on,s,ny:s?NS:NG});}
  const durum={p:0,yon:1,acik:0,ezik:0};
  function guncelle(){const {p,yon,acik,ezik}=durum,L=PW,pf=p*L*1.04;
    for(const q of par){const P=q.g.attributes.position.array,U=q.g.attributes.uv.array,n=P.length/3;
      for(let k=0;k<n;k++){const uu=U[k*2]*2-1,v=U[k*2+1];let z=kabar(uu,v,q.on)*(q.on?1:-.72),x=uu*PW/2*(1-.012*yum(.06,.3,v)*(1-yum(.7,.94,v))),y=(v-.5)*PH;
        const xi=(yon>0?(uu+1)/2:(1-uu)/2)*L,s=pf-xi;
        if(q.s){if(s>0&&p>0){const R=.105+.05*p,tm=2.75,th=Math.min(s/R,tm),ek=Math.max(0,s-R*tm);const bx=pf-R*Math.sin(th)-ek*Math.cos(tm),bz=R*(1-Math.cos(th))+ek*Math.sin(tm);
            const nx=-Math.sin(th),nz=Math.cos(th);const X=bx+nx*z,Z=bz+nz*z;x=(yon>0?X-L/2:L/2-X);z=Z;y+=.17*s+.10*s*s;}}
        else{const d=vt(uu)-v;const o=Math.max(yum(0,.34,s)*(p>0?1:0),0)*(1+acik*1.5);const e=Math.exp(-d*8.5)*Math.pow(Math.max(0,1-uu*uu),.55);z+=(q.on?.052:-.036)*o*e;y-=.012*o*e;
          if(ezik){const w=ezik*yum(0,.5,1-Math.abs(v-.5));z*=1-.62*ezik*yum(.05,.3,v);z+=w*.03*Math.sin(uu*9+v*23)*Math.cos(v*17-uu*4);x*=1-.05*w*Math.sin(v*14);}}
        P[k*3]=x;P[k*3+1]=y;P[k*3+2]=z;}
      q.g.attributes.position.needsUpdate=true;q.g.computeVertexNormals();}}
  guncelle();
  return {grup,govde,serit,durum,guncelle,sil(){par.forEach(q=>q.g.dispose());grup.traverse(o=>o.material&&o.material.dispose());[harita,mal,nor].forEach(t=>t.dispose());}};}

/* ---------------------------------------------------------------- kart yüzeyi: kart stoğu + holo folyo */
const HOLO={yok:0,ters:1,resim:2,tam:3,doku:4,altin:5};
const ORTAK={uZ:{value:0},uIs:{value:new Vector2()}};
function kartMalzeme(harita,tip,on){
  const m=new MeshPhysicalMaterial({map:harita,roughness:tip>=3?.34:.46,metalness:0,clearcoat:tip?.55:.35,clearcoatRoughness:tip?.16:.3,envMapIntensity:.36,side:FrontSide,shadowSide:DoubleSide});
  m.alphaToCoverage=true;m.userData.u={uB:{value:0},uBy:{value:0},uT:{value:tip},uGuc:{value:1}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u,ORTAK);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uB,uBy;varying vec2 vK;')
      .replace('#include <beginnormal_vertex>',`vK=uv;float sg=${on?'1.':'-1.'};float bx=position.x,by=position.y;vec3 objectNormal=normalize(vec3(-2.*uB*bx*sg,-2.*uBy*by*sg,1.));`)
      .replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=(uB*bx*bx+uBy*by*by)*sg;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uT,uZ,uGuc;uniform vec2 uIs;varying vec2 vK;
float kSd(vec2 q){vec2 p=(q-.5)*vec2(.63,.88);vec2 d=abs(p)-vec2(.315,.44)+.03;return length(max(d,0.))+min(max(d.x,d.y),0.)-.03;}
float kH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 kR(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}
float kKutu(vec2 q,vec2 a,vec2 b){vec2 s=smoothstep(a,a+.012,q)*(1.-smoothstep(b-.012,b,q));return s.x*s.y;}`)
      .replace('#include <map_fragment>',`#include <map_fragment>
float kd=kSd(vK),kw=fwidth(kd);diffuseColor.a=1.-smoothstep(-kw,kw,kd);if(diffuseColor.a<.02)discard;`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float kEt=0.;if(uT>3.5){vec2 e=vK*vec2(.63,.88);float w=sin(e.y*46.+sin(e.x*30.)*1.6)*.5+sin((e.x+e.y)*28.)*.5;kEt=sin((e.x*.9+e.y*.5)*620.+w*5.)*.5+.5;kEt*=1.-smoothstep(.0006,.0022,fwidth(e.x));roughnessFactor=mix(roughnessFactor,.22,.6)+kEt*.12;}
if(uT>4.5)roughnessFactor=.3;`)
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
if(uT>4.5){float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));metalnessFactor=.6*smoothstep(.25,.6,l);}`)
      .replace('#include <opaque_fragment>',`
if(uT>.5){
  vec3 vd=normalize(vViewPosition),nn=normalize(vNormal),rr=reflect(-vd,nn);vec2 q=vK;
  float art=kKutu(q,vec2(.075,.475),vec2(.925,.885)),ic=kKutu(q,vec2(.045,.032),vec2(.955,.968));
  float mk=uT<1.5?ic*(1.-art*.93):uT<2.5?art:ic*.94+.06;
  vec2 e=vec2(rr.x,rr.y)+uIs*.35;float ac=e.x*1.55+e.y*1.15;
  float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
  float yol=q.x*.55+q.y*.8,band=pow(.5+.5*cos(6.28318*(yol*1.15+ac*1.7)),2.6),band2=pow(.5+.5*cos(6.28318*(q.x*.9-q.y*.6-ac*1.2+.3)),5.);
  vec3 ren=kR(yol*1.9+ac*2.3+uZ*.01);
  vec2 hc=q*vec2(63.,88.)*(uT<1.5?1.1:1.6);vec2 hi=floor(hc);float rn=kH(hi),pr=pow(max(0.,cos(6.28318*(rn+ac*2.6+uZ*.03))),26.)*step(.72,kH(hi+7.))*(1.-smoothstep(.12,.42,length(fract(hc)-.5)));
  vec3 ek=ren*band*(.20+.62*lum)+vec3(1.)*band2*.10*(.3+lum)+(ren*.5+.5)*pr*.9;
  if(uT<1.5){float cz=.5+.5*sin((q.x+q.y*1.4)*150.);ek*=.72+.28*cz;}
  if(uT>3.5)ek=ek*(.78+.5*kEt)+ren*kEt*band*.10;
  if(uT>4.5)ek=mix(ek,vec3(1.,.82,.36)*(band*.42+pr*1.1+band2*.4),.72);
  outgoingLight+=ek*mk*uGuc*(uT<1.5?.62:uT<2.5?.85:.78);
}
#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'kart'+(on?1:0);return m;}
const KART_G=new PlaneGeometry(KW,KH,18,24);

function arkaDoku(logo){const c=document.createElement('canvas');c.width=504;c.height=704;const g=c.getContext('2d');
  const z=g.createRadialGradient(252,352,20,252,352,460);z.addColorStop(0,'#35509e');z.addColorStop(.5,'#1d2c66');z.addColorStop(1,'#0c1433');g.fillStyle='#f0b429';g.fillRect(0,0,504,704);g.fillStyle=z;g.beginPath();g.roundRect(22,22,460,660,18);g.fill();
  g.save();g.clip();g.translate(252,352);for(let i=0;i<48;i++){g.rotate(Math.PI/24);g.fillStyle=i%2?'rgba(255,210,90,.07)':'rgba(120,170,255,.06)';g.beginPath();g.moveTo(0,0);g.lineTo(560,-18);g.lineTo(560,18);g.fill();}g.restore();
  g.strokeStyle='#ffcf4d';g.lineWidth=7;g.beginPath();g.arc(252,352,146,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(252,352,160,0,7);g.stroke();g.fillStyle='#ffd65c';g.beginPath();g.arc(252,352,132,0,7);g.fill();
  if(logo&&logo.naturalWidth)g.drawImage(logo,142,242,220,220);
  g.font='800 40px "Bricolage Grotesque",Figtree,sans-serif';g.textAlign='center';g.fillStyle='#ffd65c';g.fillText('KARTBORSA',252,118);g.save();g.translate(252,586);g.rotate(Math.PI);g.fillText('KARTBORSA',0,14);g.restore();return c;}

function masaDoku(hue){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle=`hsl(${(hue+205)%360} 20% 21%)`;g.fillRect(0,0,1024,1024);const im=g.getImageData(0,0,1024,1024),D=im.data,r=rast(3);
  for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){const p=(j*1024+i)*4,o=((i>>1)+(j>>1))&1?5:-5,n=(r()-.5)*15+o+(i%4===0?-4:0);D[p]+=n;D[p+1]+=n;D[p+2]+=n;}
  g.putImageData(im,0,0);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(7,7);t.anisotropy=8;return t;}

/* ================================================================ sahne */
export function kur(kap,o){
  const ren=new WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});ren.toneMapping=NeutralToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=true;ren.shadowMap.type=PCFShadowMap;
  const cv=ren.domElement;cv.className='pk3b';kap.prepend(cv);
  let DPR=Math.min(2,devicePixelRatio||1);const aniso=Math.min(8,ren.capabilities.getMaxAnisotropy());
  const sah=new Scene();sah.background=new Color(`hsl(${(o.hue+205)%360}, 25%, 5%)`);sah.environment=ortam(ren);
  const kam=new PerspectiveCamera(27,1,.1,40);
  const ana=new SpotLight(0xfff4e6,64,16,.36,1,2);ana.position.set(-1.7,2.5,4.4);ana.castShadow=true;ana.shadow.mapSize.set(1024,1024);ana.shadow.radius=4;ana.shadow.bias=-.0006;ana.shadow.normalBias=.012;ana.shadow.camera.near=2;ana.shadow.camera.far=9;sah.add(ana,ana.target);
  const dolgu=new AmbientLight(0xffffff,.2);sah.add(dolgu);const vurgu=new PointLight(0xffffff,0,5,1.6);vurgu.position.set(0,0,-.2);sah.add(vurgu);
  const mt=masaDoku(o.hue),masa=new Mesh(new PlaneGeometry(16,16),new MeshStandardMaterial({map:mt,roughness:.96,metalness:0,envMapIntensity:.35}));masa.position.z=MASA;masa.receiveShadow=true;sah.add(masa);
  {const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.translate(512,512);g.strokeStyle='#fff';g.fillStyle='#fff';for(const [ra,l] of [[470,5],[448,2],[300,2],[286,6]]){g.lineWidth=l;g.beginPath();g.arc(0,0,ra,0,7);g.stroke();}
    g.font='800 58px "Bricolage Grotesque",Figtree,sans-serif';g.textAlign='center';g.textBaseline='middle';const y='KARTBORSA  ◆  KARTBORSA  ◆  KARTBORSA  ◆  ';for(let i=0;i<y.length;i++){g.save();g.rotate(i/y.length*Math.PI*2);g.fillText(y[i],0,-374);g.restore();}
    for(let i=0;i<72;i++){g.save();g.rotate(i/72*Math.PI*2);g.globalAlpha=i%6?.5:1;g.fillRect(-2,-282,i%6?2:4,i%6?14:30);g.restore();}
    const t=new CanvasTexture(c);t.anisotropy=8;const b=new Mesh(new PlaneGeometry(2.7,2.7),new MeshStandardMaterial({color:new Color(`hsl(${(o.hue+205)%360}, 35%, 66%)`),alphaMap:t,transparent:true,opacity:.2,roughness:.9,envMapIntensity:.3,depthWrite:false}));b.position.z=MASA+.0015;b.receiveShadow=true;sah.add(b);}
  const kok=new Group();sah.add(kok);
  /* hale (nadir kart arkasından sızan ışık) */
  const hc=document.createElement('canvas');hc.width=hc.height=256;{const g=hc.getContext('2d'),gr=g.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);}
  const hale=new Mesh(new PlaneGeometry(2.1,2.5),new MeshBasicMaterial({map:new CanvasTexture(hc),transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false}));hale.position.z=-.09;kok.add(hale);
  /* folyo kırpıntıları / pırıltılar */
  const NP=150,pg=new PlaneGeometry(.016,.011),pm=new MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.22,side:DoubleSide,envMapIntensity:1.8}),PI=new InstancedMesh(pg,pm,NP);PI.instanceMatrix.setUsage(DynamicDrawUsage);PI.frustumCulled=false;
  const pz=Array.from({length:NP},()=>({y:0,omur:0})),ob=new Object3D();for(let i=0;i<NP;i++){ob.scale.setScalar(0);ob.updateMatrix();PI.setMatrixAt(i,ob.matrix);PI.setColorAt(i,new Color(1,1,1));}kok.add(PI);let pi=0;
  function kirpinti(x,y,z,n,renkler,hiz,buyuk=1){for(let i=0;i<n;i++){const q=pz[pi++%NP],a=Math.random()*6.283,v=hiz*(.25+Math.random());Object.assign(q,{x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:.25+Math.random()*hiz*1.1,rx:Math.random()*6,ry:Math.random()*6,wx:(Math.random()-.5)*22,wy:(Math.random()-.5)*22,s:buyuk*(.5+Math.random()*1.1),omur:1.6+Math.random()*1.6,yerde:false});PI.setColorAt((pi-1)%NP,new Color(renkler[i%renkler.length]));}PI.instanceColor.needsUpdate=true;}

  /* kamera: verilen ekran dikdörtgenine sığdır */
  let G=1,Y=1,odakD={x:0,y:0,w:1,h:1},boyut={w:PW,h:PH},wpp=.002,hedef={x:0,y:0,d:5},yakin=0,yakinH=0;
  function olc(){const r=kap.getBoundingClientRect();G=Math.max(1,r.width);Y=Math.max(1,r.height);ren.setPixelRatio(DPR);ren.setSize(G,Y,false);kam.aspect=G/Y;kam.updateProjectionMatrix();sigdir();}
  function sigdir(){const t=2*Math.tan(kam.fov*Math.PI/360);const w=Math.max(boyut.h/(odakD.h*.94),boyut.w/(odakD.w*.86));hedef.d=w*Y/t;wpp=w;hedef.x=-((odakD.x+odakD.w/2)-G/2)*w;hedef.y=((odakD.y+odakD.h/2)-Y/2)*w;}
  function odak(dikd,b){const k=kap.getBoundingClientRect();odakD={x:dikd.left-k.left,y:dikd.top-k.top,w:dikd.width,h:dikd.height};if(b)boyut=b;sigdir();}
  const dunya=(cx,cy)=>{const k=kap.getBoundingClientRect();return{x:((cx-k.left)-(odakD.x+odakD.w/2))*wpp,y:-((cy-k.top)-(odakD.y+odakD.h/2))*wpp};};
  const RO=new ResizeObserver(()=>olc());RO.observe(kap);

  /* eğim: fare / telefonun hareketi / kendiliğinden salınım */
  const eg={x:0,y:0,hx:0,hy:0,son:-9,b0:null};
  const fare=e=>{if(e.pointerType==='touch')return;eg.hx=(e.clientX/innerWidth-.5)*2;eg.hy=(e.clientY/innerHeight-.5)*2;eg.son=T;};kap.addEventListener('pointermove',fare);
  const yonel=e=>{if(e.gamma==null)return;if(!eg.b0)eg.b0={b:e.beta,g:e.gamma};eg.b0.b+=(e.beta-eg.b0.b)*.004;eg.b0.g+=(e.gamma-eg.b0.g)*.004;eg.hx=sinir((e.gamma-eg.b0.g)/22,-1,1);eg.hy=sinir((e.beta-eg.b0.b)/22,-1,1);eg.son=T;};addEventListener('deviceorientation',yonel);

  let T=0,canli=true,PK=null,KT=[],ust=0,sur=null,ISLER=[];
  const isle=(sure,fn,bit)=>{const i={t:0,sure,fn,bit};ISLER.push(i);return i;};
  const bekle=(s,f)=>isle(s,()=>{},f);

  /* ---------- 1) paket ---------- */
  function paket(kapak,secenek={}){temizle();PK=paketKur(kapak,aniso);PK.bitti=false;PK.secenek=secenek;kok.add(PK.grup);PK.grup.position.set(0,0,.9);PK.grup.rotation.set(-.5,.9,.1);
    isle(.85,t=>{const e=cikis(t);PK&&(PK.gir=e);},()=>{});PK.gir=0;return PK;}
  const bas=yon=>{if(PK&&!PK.bitti&&PK.durum.p<.01)PK.durum.yon=yon;};
  function yirt(p){if(!PK||PK.bitti)return;p=sinir(p,0,1);const d=PK.durum;if(p>d.p+.004){const x=(d.yon>0?-1:1)*(PW/2-p*PW),fark=p-d.p;if(Math.random()<fark*26)kirpinti(x,(VT-.5)*PH,.06,1+Math.round(Math.random()*2),['#ffffff',`hsl(${o.hue},80%,65%)`,'#dfe6f2'],.45,.8);}
    d.p=Math.max(d.p,p);PK.guncelle();}
  function yirtBitir(kartlar,bitince){if(!PK||PK.bitti)return;PK.bitti=true;const P=PK,d=P.durum,p0=d.p;
    isle(.16,t=>{d.p=kar(p0,1.12,t);P.guncelle();},()=>{
      // kopan şerit uçup masaya düşer
      const s=P.serit;P.sf={vx:d.yon*.9,vy:.75,vz:1.0,wx:2.4,wy:d.yon*3.2,wz:-d.yon*2.6};kirpinti(d.yon*PW*.4,(VT-.5)*PH,.08,16,['#ffffff',`hsl(${o.hue},85%,65%)`,'#cfd8e8'],.9);
      desteKur(kartlar);
      isle(.34,t=>{d.acik=cikis(t);P.guncelle();},()=>{
        // paket kartların üstünden aşağı sıyrılır
        P.siyir=0;isle(.95,t=>{P.siyir=girCik(t);d.ezik=yum(.35,1,t)*.8;if(t>.3)P.guncelle();},()=>{if(PK===P){kok.remove(P.grup);P.sil();PK=null;}});
        bekle(.42,()=>{boyut={w:KW*1.06,h:KH*1.05};bitince&&bitince();});});});}

  /* ---------- 2) kartlar ---------- */
  const arka=doku(arkaDoku(o.logo),true,aniso),ELR=['#fff'];
  const YUK=new Map();
  function kartDoku(k){if(YUK.has(k.anahtar))return YUK.get(k.anahtar);const c=document.createElement('canvas');c.width=378;c.height=528;const g=c.getContext('2d');g.fillStyle='#e9e6dc';g.fillRect(0,0,378,528);g.fillStyle='#8a8678';g.textAlign='center';g.font='700 26px Figtree,sans-serif';
    const s=String(k.ad||'').split(' ');let y=230,sat='';for(const w of s){if(g.measureText(sat+w).width>300){g.fillText(sat,189,y);y+=34;sat='';}sat+=w+' ';}g.fillText(sat,189,y);
    const t=new Texture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=aniso;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.needsUpdate=true;YUK.set(k.anahtar,t);
    let i=0;const dene=()=>{if(i>=k.url.length)return;const im=new Image();im.crossOrigin='anonymous';im.decoding='async';im.onload=()=>{const kn=document.createElement('canvas'),w=Math.min(im.naturalWidth,900),h=Math.round(w*88/63);kn.width=w;kn.height=h;kn.getContext('2d').drawImage(im,0,0,w,h);t.dispose();t.image=kn;t.needsUpdate=true;t.hazir=true;};im.onerror=()=>{i++;dene();};im.src=k.url[i];};dene();return t;}
  function onYukle(l){l.forEach(kartDoku);}
  function desteKur(l){KT=l.map((k,n)=>{const g=new Group(),on=new Mesh(KART_G,kartMalzeme(kartDoku(k),HOLO[k.holo]||0,true)),ar=new Mesh(KART_G,kartMalzeme(arka,0,false));ar.rotation.y=Math.PI;on.position.z=.0012;ar.position.z=-.0012;on.castShadow=on.receiveShadow=true;ar.castShadow=false;g.add(on,ar);kok.add(g);
      const r=rast(n*97+13);return{g,on,ar,k,x:0,y:-.03,z:0,rx:0,ry:0,rz:(r()-.5)*.012,b:0,vx:0,vy:0,dur:'deste',ox:(r()-.5)*.011,oy:(r()-.5)*.011};});ust=0;KT.cik=0;
    isle(.9,t=>{KT.cik=girCik(t);},()=>{KT.cik=1;});}
  const v3=new Vector3(),v3b=new Vector3(),eu=new Euler();
  function tut(cx,cy){const k=KT[ust];if(!k||KT.cik<.9)return false;const w=dunya(cx,cy);sur={x0:w.x,y0:w.y,gy:sinir((w.y-k.y)/(KH/2),-1,1),x:w.x,y:w.y,vx:0,vy:0,t:performance.now()};return true;}
  function tasi(cx,cy){if(!sur)return 0;const w=dunya(cx,cy),n=performance.now(),dt=Math.max(4,n-sur.t)/1000;sur.vx=kar(sur.vx,(w.x-sur.x)/dt,.35);sur.vy=kar(sur.vy,(w.y-sur.y)/dt,.35);sur.x=w.x;sur.y=w.y;sur.t=n;return Math.abs(sur.x-sur.x0)/KW;}
  function birak(){const s=sur;sur=null;if(!s)return null;return{dx:(s.x-s.x0)/KW,vx:s.vx};}
  function at(yon,hiz=0){const k=KT[ust];if(!k)return;const gen=G*wpp/2;const hx=gen>1.05?yon*Math.min(gen-.42,1.25):yon*(gen+.55);k.dur='ucan';k.t=0;k.x0=k.x;k.y0=k.y;k.z0=k.g.position.z;k.rz0=k.rz;k.hx=hx+(Math.random()-.5)*.06;k.hy=-.12+(Math.random()-.5)*.1;k.hr=-yon*(.12+Math.random()*.5);k.sure=sinir(.5-Math.abs(hiz)*.03,.3,.5);k.hz=MASA+.006+ust*.0045;ust++;
    const y=KT[ust];if(y&&y.k.tier>=3)acilis(y);}
  const RENK={3:['#c9a2ff','#ffffff','#8f6bff'],4:['#ffd35c','#fff3b0','#ffffff'],5:['#ff6b7a','#ffd36e','#5bf0a0','#62b6ff','#d48bff','#ffffff']};
  function acilis(k){const t=k.k.tier,rn=RENK[Math.min(5,t)];k.goster=T;vurgu.color.set(rn[0]);yakinH=t>=5?.2:t>=4?.15:.09;kirpinti(0,0,.05,t>=5?70:t>=4?46:26,rn,t>=5?2.1:t>=4?1.7:1.2,t>=4?1.25:1);
    hale.material.color.set(rn[0]);isle(t>=4?1.7:1.1,s=>{const a=Math.sin(Math.PI*Math.min(1,s*1.05))*(1-s*.3);vurgu.intensity=a*(t>=4?5:3);hale.material.opacity=Math.max(0,a*(t>=5?.95:t>=4?.8:.5));ana.intensity=64*(1-.42*a);k.on.material.userData.u.uGuc.value=1+a*.7;},()=>{vurgu.intensity=0;hale.material.opacity=0;ana.intensity=64;k.on.material.userData.u.uGuc.value=1;yakinH=0;});}
  function temizle(){sur=null;KT.forEach(k=>{kok.remove(k.g);k.on.material.dispose();k.ar.material.dispose();});KT=[];if(PK){kok.remove(PK.grup);PK.sil();PK=null;}ISLER=[];hale.material.opacity=0;vurgu.intensity=0;ana.intensity=64;yakin=yakinH=0;pz.forEach(q=>q.omur=0);boyut={w:PW,h:PH};YUK.forEach(t=>t.dispose());YUK.clear();}

  /* ---------- döngü ---------- */
  let sonT=0,ort=16,sayac=0,elle=false;
  function adim(dt){T+=dt;ORTAK.uZ.value=T;
    for(const i of ISLER.slice()){i.t+=dt;const t=Math.min(1,i.t/i.sure);i.fn(t);if(t>=1){const n=ISLER.indexOf(i);if(n>=0)ISLER.splice(n,1);i.bit&&i.bit();}}
    const bos=T-eg.son>2.2;const hx=bos?Math.sin(T*.72)*.62:eg.hx,hy=bos?Math.sin(T*.53+1)*.5:eg.hy,e=1-Math.exp(-dt*6);eg.x+=(hx-eg.x)*e;eg.y+=(hy-eg.y)*e;ORTAK.uIs.value.set(eg.x*.5,eg.y*.5);
    const ke=1-Math.exp(-dt*4.5);yakin+=(yakinH-yakin)*(1-Math.exp(-dt*3.5));const d=hedef.d*(1-yakin);if(!adim.b){adim.b=true;kam.position.set(hedef.x,hedef.y,d);}kam.position.x+=(hedef.x-kam.position.x)*ke;kam.position.y+=(hedef.y-kam.position.y)*ke;kam.position.z+=(d-kam.position.z)*ke;
    kam.rotation.set(0,0,0);
    if(PK){const g=PK.grup,a=PK.gir??1,q=PK.siyir||0,tx=eg.x*.34,ty=eg.y*.26;const tl=PK.durum.p>0&&!PK.bitti?.45:1;
      g.position.set(0,-q*1.75,kar(1.1,0,a)+Math.sin(T*1.1)*.008*(PK.bitti?0:1));const qq=yum(.5,1,q);g.rotation.set(kar(-.7,ty*tl,a)-qq*.3,kar(1.2,tx*tl,a),kar(.25,Math.sin(T*.6)*.012*(PK.bitti?0:1),a)+qq*.22);
      if(PK.sf){const s=PK.serit,f=PK.sf;f.vz-=5.2*dt;s.position.x+=f.vx*dt;s.position.y+=f.vy*dt+q*0;s.position.z+=f.vz*dt;s.rotation.x+=f.wx*dt;s.rotation.y+=f.wy*dt;s.rotation.z+=f.wz*dt;}}
    if(KT.length){const c=KT.cik,n=KT.length;KT.forEach((k,i)=>{const g=k.g;
        if(k.dur==='deste'){const f=i-ust,on=f===0;let hx=k.ox,hy=k.oy,hz=.02-f*ARA,hrz=k.rz,hb=.05;
          if(on&&sur){hx+=sur.x-sur.x0;hy+=(sur.y-sur.y0)*.55;hz+=.15;hrz+=sinir(-(sur.x-sur.x0)*(.30+.25*sur.gy),-.3,.3);hb=-.24*sinir(Math.abs(sur.x-sur.x0)*2+Math.abs(sur.vx)*.12,0,1);}
          const h=1-Math.exp(-dt*(on&&sur?30:13));k.x+=(hx-k.x)*h;k.y+=(hy-k.y)*h;k.z+=(hz-k.z)*h;k.rz+=(hrz-k.rz)*h;k.b+=(hb-k.b)*(1-Math.exp(-dt*12));
          const eg2=on?1:.55;g.position.set(k.x,k.y-.05*(1-c),k.z*c+(1-c)*(-(i-n/2)*.0016)+Math.sin(T*1.05)*.006*c);
          const dm=c*(c<1?1:1);let ax=eg.y*.30*(sur?.4:1),ay=eg.x*.40*(sur?.4:1)+(on&&sur?sinir(sur.vx*.05,-.35,.35):0);
          if(PK){const pr=PK.grup,w=1-yum(.55,.95,PK.siyir||0);if(w>0){const zz=(-(i-n/2)*.0016);const v=v3.set(k.x,k.y-.05,zz);const q=PK.siyir||0;v.applyEuler(eu.set(eg.y*.26,eg.x*.34,0));ax=kar(ax,eg.y*.26,w);ay=kar(ay,eg.x*.34,w);g.position.lerp(v3b.set(v.x,v.y,v.z-.0*q),w);}}
          g.rotation.set(ax,ay,k.rz);
          g.visible=f<6||c<1;}
        else{k.t+=dt;const t=Math.min(1,k.t/k.sure),e2=cikis(t);const z=kar(k.z0,k.hz,t*t)+Math.sin(Math.PI*t)*.22;g.position.set(kar(k.x0,k.hx,e2),kar(k.y0,k.hy,e2),z);g.rotation.set(Math.sin(Math.PI*t)*.25,Math.sin(Math.PI*t)*.55*Math.sign(k.hx),kar(k.rz0,k.hr,e2));k.b=kar(-.32,.05,t);if(t>=1&&!k.indi){k.indi=true;o.indi&&o.indi();}}
        k.on.material.userData.u.uB.value=k.b;k.ar.material.userData.u.uB.value=k.b;
      });
      const y=KT[ust+1];if(sur&&y&&y.k.tier>=3){const a=sinir(Math.abs(sur.x-sur.x0)/KW*1.5,0,1);hale.material.color.set(RENK[Math.min(5,y.k.tier)][0]);hale.material.opacity=a*(.42+.1*Math.sin(T*11));}else if(!ISLER.length&&hale.material.opacity>0)hale.material.opacity*=.85;}
    let ck=false;pz.forEach((q,i)=>{if(q.omur<=0){if(q.y!==null){ob.position.set(0,0,-9);ob.scale.setScalar(0);ob.updateMatrix();PI.setMatrixAt(i,ob.matrix);q.y=null;ck=true;}return;}ck=true;q.omur-=dt;if(!q.yerde){q.vz-=3.6*dt;q.vx*=1-1.9*dt;q.vy*=1-1.9*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.rx+=q.wx*dt;q.ry+=q.wy*dt;if(q.z<MASA+.004){q.z=MASA+.004;q.yerde=true;q.rx=0;q.ry=0;}}
      ob.position.set(q.x,q.y,q.z);ob.rotation.set(q.rx,q.ry,q.rx*.4);ob.scale.setScalar(q.s*Math.min(1,q.omur*2.5));ob.updateMatrix();PI.setMatrixAt(i,ob.matrix);});if(ck)PI.instanceMatrix.needsUpdate=true;
    ren.render(sah,kam);}
  function dongu(ts){if(!canli||elle)return;requestAnimationFrame(dongu);if(document.hidden){sonT=ts;return;}const ms=sonT?ts-sonT:16;sonT=ts;adim(Math.min(.05,ms/1000));
    ort=ort*.94+Math.min(100,ms)*.06;if(++sayac>50&&ort>25&&DPR>1){DPR=Math.max(1,DPR-.35);sayac=0;ort=16;olc();}else if(sayac>90&&ort>30&&DPR<=1&&ren.shadowMap.enabled){ren.shadowMap.enabled=false;sah.traverse(x=>{if(x.material)x.material.needsUpdate=true;});}}
  olc();requestAnimationFrame(dongu);
  return {paket,bas,yirt,yirtBitir,onYukle,odak,dunya,tut,tasi,birak,at,temizle,cv,get ust(){return ust;},paketGen:()=>PW/wpp,boyut:{paket:{w:PW,h:PH},kart:{w:KW,h:KH}},
    _elle(){elle=true;},_adim:adim,_durum:()=>({PK,KT,ust,DPR,ort}),
    kapat(){canli=false;temizle();RO.disconnect();kap.removeEventListener('pointermove',fare);removeEventListener('deviceorientation',yonel);arka.dispose();mt.dispose();sah.environment.dispose();ren.dispose();ren.forceContextLoss();cv.remove();}};}

/* ---------------------------------------------------------------- vitrin fotoğrafları: paketlerin küçük 3B görüntüsü */
export function fotografci(w,h){const ren=new WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(1);ren.setSize(w,h,false);ren.toneMapping=NeutralToneMapping;ren.toneMappingExposure=1.05;
  const s=new Scene();s.environment=ortam(ren);const k=new PerspectiveCamera(22,w/h,.1,20);k.position.set(0,0,PH*1.04/(2*Math.tan(11*Math.PI/180)));const l=new SpotLight(0xffffff,30,14,.6,.8,2);l.position.set(-1.8,2.4,4);s.add(l,new AmbientLight(0xffffff,.3));
  return {cek(kapak,hedef){const p=paketKur(kapak,4);p.grup.rotation.set(.05,-.16,0);s.add(p.grup);ren.render(s,k);hedef.width=w;hedef.height=h;hedef.getContext('2d').drawImage(ren.domElement,0,0);s.remove(p.grup);p.sil();},kapat(){s.environment.dispose();ren.dispose();ren.forceContextLoss();}};}
