/* KartBorsa — paket açma sahnesi, hafif WebGL2 motoru (26 Aralık 2026, 2. sürüm).
   İlk sürüm Three.js kullanıyordu (586 KB, ağır gölgelendirici); ekran kartı hızlandırması kapalı bilgisayarda saniyede 1 kareye düşüyordu.
   Bu dosya derleme istemez, doğrudan düzenlenir. Masa örtüsü CSS'tir (.pkMasa); burada yalnız paket, kartlar, gölge, ışık ve kırpıntı çizilir.
   Bakış: masanın üstünden aşağı. x sağ, y yukarı, z kameraya doğru; masa z = MASA. Birim: 1 = 10 cm. */
const KW=.63,KH=.88,PW=.74,PH=1.30,MASA=-.42,ARA=.0055,FOV=27,FC=1/Math.tan(FOV*Math.PI/360);
const sinir=(x,a,b)=>x<a?a:x>b?b:x,kar=(a,b,t)=>a+(b-a)*t,yum=(a,b,x)=>{const t=sinir((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const cikis=t=>1-Math.pow(1-t,3),girCik=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function rast(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export function destek(){try{const c=document.createElement('canvas'),g=c.getContext('webgl2');if(!g)return false;const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();return true;}catch(e){return false;}}

/* paket kapağı: KartBorsa'nın kendi tasarımı + set logosu. Alfa: 0,7 = metal mürekkep, 1 = mat baskı (yazı, logo). */
/* gerçek paket fotoğrafı (o.foto, o.kirp = [sol,üst,sağ,alt] ‰ beyaz kenar): kenar kırpılır, küçükse hafifçe keskinleştirilir */
function fotoKapak(o,olcek){const f=o.foto,iw=f.naturalWidth||f.width,ih=f.naturalHeight||f.height,k=o.kirp||[0,0,0,0],sx=iw*k[0]/1000,sy=ih*k[1]/1000,sw=iw-sx-iw*k[2]/1000,sh=ih-sy-ih*k[3]/1000;
  const W=Math.round(1024*olcek),H=Math.round(W*PH/PW),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(f,sx,sy,sw,sh,0,0,W,H);
  /* keskinleştirme: bulanık kopyası çıkarılır (düşük çözünürlüklü eski paketlerde biraz daha güçlü) */
  const im=g.getImageData(0,0,W,H),d=im.data,b=document.createElement('canvas'),q=Math.max(1,W/sw);b.width=Math.max(8,Math.round(W/(1.6*q)));b.height=Math.max(8,Math.round(H/(1.6*q)));const bg=b.getContext('2d');bg.imageSmoothingQuality='high';bg.drawImage(c,0,0,b.width,b.height);
  const c2=document.createElement('canvas');c2.width=W;c2.height=H;const g2=c2.getContext('2d',{willReadFrequently:true});g2.imageSmoothingQuality='high';g2.drawImage(b,0,0,W,H);const e=g2.getImageData(0,0,W,H).data,gk=Math.min(.95,.5+.12*q),mx=26;
  for(let y=0;y<H;y++){const v=y/H,al=v<.055||v>.945?196:232;for(let x=0;x<W;x++){const i=(y*W+x)*4;for(let n=0;n<3;n++){let z=(d[i+n]-e[i+n])*gk;z=z>mx?mx:z<-mx?-mx:z;d[i+n]=d[i+n]*1.07+z;}d[i+3]=al;}}   /* alfa: kıvrım yerleri metal, kapak yarı mat folyo */
  g.putImageData(im,0,0);return c;}
export function kapakCiz(o,olcek=1){
  if(o.foto&&!o.tanri)try{return fotoKapak(o,olcek);}catch(e){}
  const W=Math.round(1024*olcek),H=Math.round(W*PH/PW),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=rast(o.tohum||1);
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
  g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,0,W,H*.062);g.fillRect(0,H*.938,W,H*.062);
  g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';   // buradan sonra çizilen her şey mat baskı
  // set logosu
  const F='"Bricolage Grotesque",Figtree,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  let logoVar=false;if(o.logo&&o.logo.naturalWidth){try{const iw=o.logo.naturalWidth,ih=o.logo.naturalHeight,s=Math.min(W*.82/iw,H*.25/ih),w=iw*s,hh=ih*s;
    g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=34*k;g.shadowOffsetY=12*k;g.drawImage(o.logo,cx-w/2,cy-hh/2,w,hh);g.restore();
    logoVar=true;}catch(e){}}
  const yazi=(t,x,y,b,en,renk,kal=800)=>{let s=b;g.font=`${kal} ${s*k}px ${F}`;while(g.measureText(t).width>en*W&&s>14){s-=2;g.font=`${kal} ${s*k}px ${F}`;}g.fillStyle=renk;g.fillText(t,x,y);};
  g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=16*k;g.shadowOffsetY=5*k;
  if(!logoVar)yazi(o.ad,cx,cy,120,.84,'#fff');
  yazi('KARTBORSA',cx,H*.185,54,.7,'rgba(255,255,255,.96)');
  if(logoVar)yazi(o.ad,cx,H*.775,60,.84,'#fff');
  yazi(o.tanri?'EFSANE':'SANAL BOOSTER',cx,H*.825,30,.7,'rgba(255,255,255,.8)',700);
  g.textAlign='left';yazi(o.dil,W*.09,H*.9,34,.3,'rgba(255,255,255,.9)');g.textAlign='right';yazi(o.sayi,W*.91,H*.9,34,.4,'rgba(255,255,255,.9)');g.restore();
  return c;}


const V0=`#version 300 es
precision highp float;uniform vec3 uK;uniform vec2 uF;uniform mat3 uR;uniform vec3 uT;
vec4 pr(vec3 p){float w=uK.z-p.z;return vec4(uF*(p.xy-uK.xy),(12.5*w-12.)/11.5,w);}`;
/* paket: şekil, yırtılma ve kıvrılma köşe gölgelendiricisinde; işlemciye yük binmez */
const PV=V0+`
layout(location=0)in vec2 a;uniform float uS,uO,uP,uY,uA,uE;out vec2 vU;out vec3 vN,vG,vB,vP;
const float W=${PW.toFixed(3)},H=${PH.toFixed(3)};
float ym(float x,float y,float t){return smoothstep(x,y,t);}
float vt(float u){return .872+.0032*sin(u*23.+1.)+.0022*sin(u*61.)+.0014*sin(u*131.+2.);}
vec3 yer(vec2 q){float u=q.x*2.-1.,v=uS>.5?mix(vt(u),1.,q.y):q.y*(vt(u)+(uP>0.?0.:.006)),on=uO;
  float m=ym(.055,.19,v)*(1.-ym(.80,.945,v)),e=pow(max(0.,1.-pow(abs(u),3.4)),.62);
  float z=.072*m*e,ic=step(.055,v)*step(v,.945);z+=exp(-min(v-.055,.945-v)*13.)*ic*e*.013*sin(u*17.+(on>0.?0.:2.)+sin(u*5.)*1.6);
  z+=m*e*.007*(sin(u*4.1+v*9.+(on>0.?0.:3.))+sin(u*2.3-v*13.));z=max(.0014,z)*(on>0.?1.:-.72);
  float x=u*W*.5*(1.-.012*ym(.06,.3,v)*(1.-ym(.7,.94,v))),y=(v-.5)*H,pf=uP*W*1.04,s=pf-(uY>0.?(u+1.)*.5:(1.-u)*.5)*W;
  if(uS>.5){if(s>0.&&uP>0.){float R=.105+.05*uP,th=min(s/R,2.75),ek=max(0.,s-R*2.75);float X=pf-R*sin(th)-ek*cos(2.75)-sin(th)*z,Z=R*(1.-cos(th))+ek*sin(2.75)+cos(th)*z;x=uY>0.?X-W*.5:W*.5-X;z=Z;y+=.17*s+.1*s*s;}}
  else{float o=(uP>0.?ym(0.,.34,s):0.)*(1.+uA*1.5),f=exp(-(vt(u)-v)*8.5)*pow(max(0.,1.-u*u),.55);z+=(on>0.?.052:-.036)*o*f;y-=.012*o*f;
    if(uE>0.){float w=uE*ym(0.,.5,1.-abs(v-.5));z*=1.-.62*uE*ym(.05,.3,v);z+=w*.03*sin(u*9.+v*23.)*cos(v*17.-u*4.);x*=1.-.05*w*sin(v*14.);}}
  return vec3(x,y,z);}
void main(){vec3 p=yer(a),t=yer(a+vec2(.012,0.))-p,b=yer(a+vec2(0.,.012))-p;if(a.x>.985)t=p-yer(a-vec2(.012,0.));
  float u=a.x*2.-1.;vU=vec2(a.x,uS>.5?mix(vt(u),1.,a.y):a.y*(vt(u)+(uP>0.?0.:.006)));vG=uR*normalize(t);vB=uR*normalize(b);vN=normalize(cross(vG,vB));p=uR*p+uT;vP=p-uK;gl_Position=pr(p);}`;
const ORT=`
/* stüdyo: birkaç yumuşak ışık kutusunun yansıması (hesapla, doku yok) */
vec3 ort(vec3 r,float k){vec3 c=mix(vec3(.13,.14,.18),vec3(.34,.36,.42),r.y*.5+.5);
  c+=vec3(2.5,2.4,2.25)*exp(k*(dot(r,vec3(-.49,.64,.59))-1.));c+=vec3(1.5,1.65,1.9)*exp(k*1.6*(dot(r,vec3(.74,.24,.62))-1.));c+=vec3(1.1,.9,.7)*exp(k*1.6*(dot(r,vec3(-.84,-.24,.49))-1.));c+=.9*exp(k*2.*(dot(r,vec3(.1,-.85,.52))-1.));return c;}`;
const PF=`#version 300 es
precision highp float;in vec2 vU;in vec3 vN,vG,vB,vP;uniform sampler2D uM,uW;uniform float uO;out vec4 o;${ORT}
void main(){float ts=abs(fract(vU.x*44.)-.5)*2.*.0085,al=smoothstep(0.,.003,vU.y-ts)*smoothstep(0.,.003,1.-vU.y-ts);if(al<.03)discard;
  float fw=fwidth(vU.x);al*=smoothstep(0.,1.5*fw,min(vU.x,1.-vU.x)+fw*.5);
  bool dis=gl_FrontFacing==(uO>0.);vec3 n0=normalize(vN);vec3 w=texture(uW,vU).xyz*2.-1.;vec3 n=normalize(vG*w.x*.95+vB*w.y*.95+n0*max(.3,w.z));if(!gl_FrontFacing)n=-n;
  vec3 v=normalize(vP),r=reflect(v,n);float nv=max(0.,-dot(n,v)),isk=.55+.55*max(0.,dot(n,normalize(vec3(-.4,.55,.8))));
  if(dis){vec4 m=texture(uM,vU);float mt=1.-smoothstep(.74,.96,m.a);vec3 c=m.rgb;c*=c;vec3 e=ort(r,9.);
    vec3 yz=.5+.5*cos(6.2832*(nv*1.6+vU.y*.5+vec3(0.,.33,.67)));
    vec3 k=c*mix(vec3(isk*.98),e*1.25+isk*.32,mt);k+=ort(r,46.)*(.05+.35*pow(1.-nv,4.))*(.35+.65*mt);k+=yz*c*.16*mt*e;o=vec4(sqrt(k/(1.+k*.18)),1.)*al;}
  else{vec3 e=ort(r,14.)*vec3(.62,.64,.68)*isk;o=vec4(sqrt(e/(1.+e*.3)),1.)*al;}}`;
const KV=V0+`
layout(location=0)in vec2 a;uniform float uB;out vec2 vK;out vec3 vN,vP;
void main(){vK=a;vec3 p=vec3((a.x-.5)*.63,(a.y-.5)*.88,0.);p.z=uB*p.x*p.x;vN=uR*normalize(vec3(-2.*uB*p.x,0.,1.));p=uR*p+uT;vP=p-uK;gl_Position=pr(p);}`;
const KF=`#version 300 es
precision highp float;in vec2 vK;in vec3 vN,vP;uniform sampler2D uM;uniform float uH,uG,uZ,uQ,uI;uniform vec2 uE;out vec4 o;${ORT}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float kt(vec2 q,vec2 a,vec2 b){vec2 s=smoothstep(a,a+.012,q)*(1.-smoothstep(b-.012,b,q));return s.x*s.y;}
void main(){vec2 p=(vK-.5)*vec2(.63,.88),d=abs(p)-vec2(.285,.41);float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-.03,al=1.-smoothstep(-.75*fwidth(sd),.75*fwidth(sd),sd);if(al<.01)discard;
  vec3 n=normalize(vN),v=normalize(vP);if(dot(n,v)>0.)n=-n;vec3 r=reflect(v,n);vec3 c=texture(uM,vK).rgb;float l=dot(c,vec3(.3,.59,.11));
  float is=.80+.26*max(0.,dot(n,normalize(vec3(-.34,.5,.8))));vec3 k=c*is*uI;
  float pl=exp(26.*(dot(r,vec3(-.49,.64,.59))-1.))+.6*exp(40.*(dot(r,vec3(.74,.24,.62))-1.));k+=pl*(uH>.5?.34:.2);
  if(uH>.5){float art=kt(vK,vec2(.075,.475),vec2(.925,.885)),ic=kt(vK,vec2(.045,.032),vec2(.955,.968)),mk=uH<1.5?ic*(1.-art*.93):uH<2.5?art:ic*.94+.06;
    vec2 e=r.xy+uE*.35;float ac=e.x*1.55+e.y*1.15,y=vK.x*.55+vK.y*.8,b1=.5+.5*cos(6.28318*(y*1.15+ac*1.7));b1=b1*b1*sqrt(b1);float b2=.5+.5*cos(6.28318*(vK.x*.9-vK.y*.6-ac*1.2+.3));b2*=b2*b2*b2;
    vec3 rn=.5+.5*cos(6.28318*(y*1.9+ac*2.3+uZ*.01+vec3(0.,.33,.67)));vec3 ek=rn*b1*(.18+.56*l)+b2*.09*(.3+l);
    if(uQ>.5){vec2 h=vK*vec2(63.,88.)*(uH<1.5?1.1:1.6),hi=floor(h);float q=hs(hi),z=max(0.,cos(6.28318*(q+ac*2.6+uZ*.03)));z*=z;z*=z;z*=z;z*=z*z;ek+=(rn*.5+.5)*z*step(.72,hs(hi+7.))*(1.-smoothstep(.12,.42,length(fract(h)-.5)))*.9;
      if(uH<1.5)ek*=.86+.14*sin((vK.x+vK.y*1.4)*150.);
      if(uH>3.5){vec2 g=vK*vec2(.63,.88);float w=sin(g.y*46.+sin(g.x*30.)*1.6)*.5+sin((g.x+g.y)*28.)*.5,et=(sin((g.x*.9+g.y*.5)*620.+w*5.)*.5+.5)*(1.-smoothstep(.0006,.0022,fwidth(g.x)));ek*=.8+.45*et;}}
    if(uH>4.5){ek=mix(ek,vec3(1.,.82,.36)*(b1*.42+b2*.4),.72);k*=vec3(1.05,1.,.88);}
    k+=ek*mk*uG*(uH<1.5?.6:.78);}
  o=vec4(min(k,1.),1.)*al;}`;
/* gölge, hale ve kırpıntı: tek küçük program */
const EV=V0+`
layout(location=0)in vec2 a;uniform vec2 uB;out vec2 q;void main(){q=(a-.5)*2.;gl_Position=pr(uR*vec3((a-.5)*uB,0.)+uT);}`;
const EF=`#version 300 es
precision mediump float;in vec2 q;uniform vec4 uC;uniform vec3 uX;out vec4 o;
void main(){if(uX.z<.5){vec2 d=abs(q)-uX.xy;float s=length(max(d,0.));float a=1.-smoothstep(0.,1.-uX.x,s);o=vec4(0.,0.,0.,a*a*uC.a);}
  else{float r=length(q),a=max(0.,1.-r);float t=atan(q.y,q.x);float h=.72+.28*sin(t*9.+uX.x)*sin(t*5.-uX.x*.7);a=a*a*(h+.6*a);o=vec4(uC.rgb*a*uC.a,0.);}}`;
const NV=V0+`
layout(location=0)in vec3 a;layout(location=1)in vec4 c;out vec4 k;void main(){k=c;gl_Position=pr(a);}`;
const NF=`#version 300 es
precision mediump float;in vec4 k;out vec4 o;void main(){o=vec4(k.rgb*k.a,k.a);}`;
const HOLO={yok:0,ters:1,resim:2,tam:3,doku:4,altin:5};
const renkCoz=h=>{const n=parseInt(h.slice(1),16);return [(n>>16)/255,(n>>8&255)/255,(n&255)/255];};
const R9=new Float32Array(9);
function donus(x,y,z){const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  R9[0]=c*e;R9[1]=a*f+b*d*e;R9[2]=b*f-a*d*e;R9[3]=-c*f;R9[4]=a*e-b*d*f;R9[5]=b*e+a*d*f;R9[6]=d;R9[7]=-b*c;R9[8]=a*c;return R9;}

function arkaCiz(logo){const c=document.createElement('canvas');c.width=360;c.height=503;const g=c.getContext('2d');g.scale(360/504,503/704);
  const z=g.createRadialGradient(252,352,20,252,352,460);z.addColorStop(0,'#35509e');z.addColorStop(.5,'#1d2c66');z.addColorStop(1,'#0c1433');g.fillStyle='#f0b429';g.fillRect(0,0,504,704);g.fillStyle=z;g.beginPath();g.roundRect(22,22,460,660,18);g.fill();
  g.strokeStyle='#ffcf4d';g.lineWidth=7;g.beginPath();g.arc(252,352,146,0,7);g.stroke();g.fillStyle='#ffd65c';g.beginPath();g.arc(252,352,132,0,7);g.fill();if(logo&&logo.naturalWidth)g.drawImage(logo,142,242,220,220);
  g.font='800 40px "Bricolage Grotesque",Figtree,sans-serif';g.textAlign='center';g.fillStyle='#ffd65c';g.fillText('KARTBORSA',252,118);g.save();g.translate(252,586);g.rotate(Math.PI);g.fillText('KARTBORSA',0,14);g.restore();return c;}

/* ================================================================ sahne */
export async function kur(kap,o){
  const cv=document.createElement('canvas');cv.className='pk3b';
  const gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:true,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance',desynchronized:false});if(!gl)throw new Error('webgl2 yok');
  const bilgi=gl.getExtension('WEBGL_debug_renderer_info'),ad=bilgi?String(gl.getParameter(bilgi.UNMASKED_RENDERER_WEBGL)):'',YAZ=/swiftshader|llvmpipe|software|basic render/i.test(ad);   /* ekran kartı yok: işlemciyle çizim */
  const paralel=gl.getExtension('KHR_parallel_shader_compile');
  const derle=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;};
  const prog=(v,f)=>{const p=gl.createProgram();p.v=derle(gl.VERTEX_SHADER,v);p.f=derle(gl.FRAGMENT_SHADER,f);gl.attachShader(p,p.v);gl.attachShader(p,p.f);gl.linkProgram(p);return p;};
  const PP=prog(PV,PF),PK_=prog(KV,KF),PE=prog(EV,EF),PN=prog(NV,NF),HEP=[PP,PK_,PE,PN];
  if(paralel)for(let k=0;k<200&&HEP.some(p=>!gl.getProgramParameter(p,paralel.COMPLETION_STATUS_KHR));k++)await new Promise(r=>setTimeout(r,8));   /* derlenirken sayfa donmaz */
  for(const p of HEP){if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('gölgelendirici: '+(gl.getShaderInfoLog(p.v)||gl.getShaderInfoLog(p.f)||gl.getProgramInfoLog(p)));
    p.u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);p.u[a.name]=gl.getUniformLocation(p,a.name);}}
  kap.prepend(cv);
  /* ağlar */
  const ag=(nx,ny)=>{const v=gl.createVertexArray(),P=new Float32Array((nx+1)*(ny+1)*2),I=new Uint16Array(nx*ny*6);let k=0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){P[k++]=i/nx;P[k++]=j/ny;}k=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I[k++]=a;I[k++]=a+1;I[k++]=a+nx+2;I[k++]=a;I[k++]=a+nx+2;I[k++]=a+nx+1;}
    gl.bindVertexArray(v);const b=gl.createBuffer(),x=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,P,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,x);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return {v,n:I.length};};
  const GOV=ag(44,YAZ?44:60),SER=ag(52,8),KAG=ag(10,1),DORT=ag(1,1);
  const NP=YAZ?50:120,NB=new Float32Array(NP*6*7),nv=gl.createVertexArray(),nb=gl.createBuffer();gl.bindVertexArray(nv);gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,NB.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
  /* dokular */
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  const doku=(k,once)=>{const t=once||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!(window.ImageBitmap&&k instanceof ImageBitmap));gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,YAZ?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(aniso&&!YAZ)gl.texParameteri(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;};
  const duz=(r,g,b)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([r,g,b,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);return t;};
  const KIR=duz(128,128,255);if(o.kirisik)doku(o.kirisik,KIR);
  let SIRA=[];   /* ekran kartına gönderilecek resimler: karede en çok bir tane */
  /* 27 Aralık 2026: süre sınırı gerçekten çalışır (eskisi resmi hiç iptal etmiyordu; takılan resim kartı sonsuza dek boş bırakıyordu) */
  const bitmap=async(u,w,sure)=>{const im=new Image();im.crossOrigin='anonymous';im.decoding='async';
    await new Promise((ok,no)=>{const z=setTimeout(()=>{im.onload=im.onerror=null;im.src='';no(new Error('süre'));},sure||8000);im.onload=()=>{clearTimeout(z);ok();};im.onerror=()=>{clearTimeout(z);no(new Error('resim'));};im.src=u;});
    try{await im.decode();}catch(e){}
    try{return await createImageBitmap(im,{resizeWidth:w,resizeHeight:Math.round(w*88/63),resizeQuality:'high',imageOrientation:'flipY'});}catch(e){return im;}};
  const YUK=new Map(),KG=YAZ?360:(devicePixelRatio>1.4?734:600);let nesil=0;
  function kartDoku(k){let q=YUK.get(k.anahtar);if(q)return q;const c=document.createElement('canvas');c.width=252;c.height=352;const g=c.getContext('2d');g.fillStyle='#e9e6dc';g.fillRect(0,0,252,352);g.fillStyle='#8a8678';g.textAlign='center';g.font='700 18px Figtree,sans-serif';g.fillText(String(k.ad||'').slice(0,24),126,180);
    q={t:null,c,s:0,kucukP:null};YUK.set(k.anahtar,q);const N=nesil;
    /* 27 Aralık 2026: önce bütün kartların küçük resmi (kart başı ~20 KB) gelir, kart hemen görünür; büyük resim sırayla (aynı anda 3) üstüne gelir. s: 0 boş, 1 küçük, 2 büyük */
    const koy=(b,s)=>SIRA.push(()=>{if(!q.sil&&s>q.s){q.t=doku(b,q.t);q.s=s;q.c=null;}if(b.close)b.close();});
    const dene=async(l,w,s,sure)=>{for(const u of l||[]){if(N!==nesil)return true;try{const b=await bitmap(u,w,sure);if(N!==nesil){if(b.close)b.close();return true;}koy(b,s);return true;}catch(e){}}return false;};
    q.kucukP=dene(k.kucuk,245,1,6000);
    q.buyuk=async()=>{if(await dene(k.url,KG,2,9000)||q.s||N!==nesil)return;
      await new Promise(r=>setTimeout(r,1500));if(!await dene(k.kucuk,245,1,9000))await dene(k.url,KG,2,15000);};   /* hiçbiri gelmediyse (kopan bağlantı) bir kez daha */
    return q;}
  const kartT=q=>{if(!q.t)q.t=doku(q.c);return q.t;};
  const onYukle=l=>{const N=nesil,qs=l.map(kartDoku);let n=0;const isci=async()=>{while(n<qs.length&&N===nesil){const q=qs[n++];if(q.buyuk){const f=q.buyuk;q.buyuk=null;await f();}}};
    Promise.race([Promise.all(qs.map(q=>q.kucukP)),new Promise(r=>setTimeout(r,2500))]).then(()=>{for(let i=0;i<3;i++)isci();});};
  const ARKA=doku(arkaCiz(o.logo));

  let G=1,Y=1,DPR=YAZ?.6:Math.min(devicePixelRatio||1,2),NIT=YAZ?0:1,odakD={x:0,y:0,w:1,h:1},boyut={w:PW,h:PH},wpp=.002,yakin=0,yakinH=0;const hedef={x:0,y:0,d:5},K={x:0,y:0,z:0};
  function olc(){const r=kap.getBoundingClientRect();G=Math.max(1,r.width);Y=Math.max(1,r.height);const w=Math.round(G*DPR),h=Math.round(Y*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}sigdir();}
  function sigdir(){const w=Math.max(boyut.h/(odakD.h*.94),boyut.w/(odakD.w*.86));wpp=w;hedef.d=w*Y*FC/2;hedef.x=-((odakD.x+odakD.w/2)-G/2)*w;hedef.y=((odakD.y+odakD.h/2)-Y/2)*w;}
  let KR=kap.getBoundingClientRect();
  function odak(d,b){KR=kap.getBoundingClientRect();odakD={x:d.left-KR.left,y:d.top-KR.top,w:Math.max(1,d.width),h:Math.max(1,d.height)};if(b)boyut=b;sigdir();}
  const dunya=(x,y)=>({x:((x-KR.left)-(odakD.x+odakD.w/2))*wpp,y:-((y-KR.top)-(odakD.y+odakD.h/2))*wpp});
  const RO=new ResizeObserver(()=>{KR=kap.getBoundingClientRect();olc();});RO.observe(kap);
  const eg={x:0,y:0,hx:0,hy:0,son:-9,b0:null};
  const fare=e=>{if(e.pointerType==='touch')return;eg.hx=(e.clientX/G-.5)*2;eg.hy=(e.clientY/Y-.5)*2;eg.son=T;};kap.addEventListener('pointermove',fare,{passive:true});
  const yonel=e=>{if(e.gamma==null)return;if(!eg.b0)eg.b0={b:e.beta,g:e.gamma};eg.b0.b+=(e.beta-eg.b0.b)*.004;eg.b0.g+=(e.gamma-eg.b0.g)*.004;eg.hx=sinir((e.gamma-eg.b0.g)/22,-1,1);eg.hy=sinir((e.beta-eg.b0.b)/22,-1,1);eg.son=T;};addEventListener('deviceorientation',yonel);

  let T=0,canli=true,PK=null,KT=[],ust=0,sur=null,ISLER=[],isik=1,hale={a:0,r:[1,1,1]};
  const isle=(sure,fn,bit)=>{ISLER.push({t:0,sure,fn,bit});},bekle=(s,f)=>isle(s,()=>{},f);
  /* kırpıntılar */
  const pz=[];let pi=0;const HSL=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1));};return [f(0),f(8),f(4)];};
  const SR=[[1,1,1],HSL(o.hue,.85,.62),[.85,.89,.95]];
  function kirpinti(x,y,z,n,rl,hiz,b=1){if(YAZ)n=Math.ceil(n*.4);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=hiz*(.25+Math.random());pz[pi++%NP]={x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:.25+Math.random()*hiz*1.1,r:Math.random()*6,q:Math.random()*6,wr:(Math.random()-.5)*12,wq:(Math.random()-.5)*22,s:b*.0085*(.6+Math.random()*1.1),o:1.4+Math.random()*1.5,c:rl[i%rl.length],y0:false};}}

  function paket(kapak){temizle();PK={t:doku(kapak),p:0,yon:1,acik:0,ezik:0,gir:0,siyir:0,bitti:false,sf:null};isle(.7,t=>{if(PK)PK.gir=cikis(t);});return PK;}
  const bas=y=>{if(PK&&!PK.bitti&&PK.p<.01)PK.yon=y;};
  function yirt(p){if(!PK||PK.bitti)return;p=sinir(p,0,1);if(p>PK.p+.004){const x=(PK.yon>0?-1:1)*(PW/2-p*PW);if(Math.random()<(p-PK.p)*26)kirpinti(x,.372*PH,.06,1+Math.round(Math.random()*2),SR,.45,.8);}PK.p=Math.max(PK.p,p);}
  function yirtBitir(l,bitince){if(!PK||PK.bitti)return;const P=PK,p0=P.p;P.bitti=true;
    isle(.15,t=>{P.p=kar(p0,1.12,t);},()=>{P.sf={x:0,y:0,z:0,rx:0,ry:0,rz:0,vx:P.yon*.9,vy:.75,vz:1,wx:2.4,wy:P.yon*3.2,wz:-P.yon*2.6};kirpinti(P.yon*PW*.4,.372*PH,.08,16,SR,.9);desteKur(l);
      isle(.3,t=>{P.acik=cikis(t);},()=>{isle(.85,t=>{P.siyir=girCik(t);P.ezik=yum(.35,1,t)*.8;},()=>{if(PK===P){gl.deleteTexture(P.t);PK=null;}});bekle(.38,()=>{boyut={w:KW*1.06,h:KH*1.05};bitince&&bitince();});});});}
  function desteKur(l){KT=l.map((k,n)=>{const r=rast(n*97+13);return{k,q:kartDoku(k),x:0,y:-.03,z:0,gx:0,gy:0,gz:0,rx:0,ry:0,rz:(r()-.5)*.012,b:0,dur:'deste',ox:(r()-.5)*.011,oy:(r()-.5)*.011,g:1};});ust=0;KT.cik=0;isle(.8,t=>{KT.cik=girCik(t);});}
  function tut(x,y){const k=KT[ust];if(!k||KT.cik<.85)return false;const w=dunya(x,y);sur={x0:w.x,y0:w.y,gy:sinir((w.y-k.y)/(KH/2),-1,1),x:w.x,y:w.y,vx:0,t:performance.now()};return true;}
  function tasi(x,y){if(!sur)return;const w=dunya(x,y),n=performance.now(),dt=Math.max(4,n-sur.t)/1000;sur.vx=kar(sur.vx,(w.x-sur.x)/dt,.35);sur.x=w.x;sur.y=w.y;sur.t=n;}
  function birak(){const s=sur;sur=null;return s?{dx:(s.x-s.x0)/KW,vx:s.vx}:{dx:0,vx:0};}
  function at(yon,hiz=0){const k=KT[ust];if(!k)return;
    /* 28 Aralık 2026: dar ekranda (telefon, dik iPad) atılan kart ekran dışına gidiyordu (gen+.55). Kartlar masaya (MASA, daha uzak) iner;
       masadaki görünür yarı genişlik genM. Dar ekranda kartın ~%60'ı ekranda kalacak şekilde yana konur → bilgisayardaki gibi o tarafta yığılır. */
    const gen=G*wpp/2,genM=gen*(hedef.d-MASA)/hedef.d,hx=gen>1.05?yon*Math.min(gen-.42,1.25):yon*Math.max(.3,genM-.06);Object.assign(k,{dur:'ucan',t:0,x0:k.gx,y0:k.gy,z0:k.gz,rz0:k.rz,hx:hx+(Math.random()-.5)*.06,hy:-.12+(Math.random()-.5)*.1,hr:-yon*(.12+Math.random()*.5),sure:sinir(.42-Math.abs(hiz)*.03,.26,.42),hz:MASA+.006+ust*.0045});ust++;const y=KT[ust];if(y&&y.k.tier>=3)acilis(y);}
  const RENK={3:['#c9a2ff','#ffffff','#8f6bff'],4:['#ffd35c','#fff3b0','#ffffff'],5:['#ff6b7a','#ffd36e','#5bf0a0','#62b6ff','#d48bff','#ffffff']};
  function acilis(k){const t=Math.min(5,k.k.tier),rn=RENK[t].map(renkCoz);yakinH=t>=5?.2:t>=4?.15:.09;kirpinti(0,0,.05,t>=5?60:t>=4?42:24,rn,t>=5?2.1:t>=4?1.7:1.2,t>=4?1.25:1);
    isle(t>=4?1.6:1.05,s=>{const a=Math.sin(Math.PI*Math.min(1,s*1.05))*(1-s*.3);hale.r=rn[0];hale.a=Math.max(0,a*(t>=5?1.1:t>=4?.95:.6));k.g=1+a*.7;isik=1-.12*a;},()=>{hale.a=0;k.g=1;isik=1;yakinH=0;});}
  function temizle(){nesil++;sur=null;SIRA=[];KT=[];ust=0;if(PK){gl.deleteTexture(PK.t);PK=null;}ISLER=[];hale.a=0;isik=1;yakin=yakinH=0;pz.length=0;pi=0;boyut={w:PW,h:PH};YUK.forEach(q=>{q.sil=true;if(q.t)gl.deleteTexture(q.t);});YUK.clear();}

  /* ---------- çizim ---------- */
  let ap=null;const kul=p=>{if(ap!==p){gl.useProgram(p);ap=p;gl.uniform3f(p.u.uK,K.x,K.y,K.z);gl.uniform2f(p.u.uF,FC*Y/G,FC);}return p.u;};
  const yerles=(u,x,y,z,a,b,c)=>{gl.uniformMatrix3fv(u.uR,false,donus(a,b,c));gl.uniform3f(u.uT,x,y,z);};
  const agCiz=a=>{gl.bindVertexArray(a.v);gl.drawElements(gl.TRIANGLES,a.n,gl.UNSIGNED_SHORT,0);};
  function golge(x,y,z,w,h,rz,g=1){const yk=Math.max(0,z-MASA),b=.05+yk*.42,W=w+b*2,H=h+b*2,u=kul(PE);yerles(u,x+yk*.42,y-yk*.55,MASA+.001,0,0,rz);gl.uniform2f(u.uB,W,H);const m=Math.min(W,H);gl.uniform3f(u.uX,1-b*1.5/(m/2),1-b*1.5/(m/2),0);gl.uniform4f(u.uC,0,0,0,(.62-Math.min(.3,yk*.45))*g);agCiz(DORT);}
  function kart(x,y,z,a,b,c,egri,q,h,g){const u=kul(PK_);yerles(u,x,y,z,a,b,c);gl.uniform1f(u.uB,egri);gl.uniform1f(u.uH,h);gl.uniform1f(u.uG,g);gl.uniform1f(u.uZ,T);gl.uniform1f(u.uQ,NIT);gl.uniform1f(u.uI,isik);gl.uniform2f(u.uE,eg.x*.5,eg.y*.5);gl.bindTexture(gl.TEXTURE_2D,q);agCiz(KAG);}
  function folyo(serit,on,x,y,z,a,b,c){const u=kul(PP);yerles(u,x,y,z,a,b,c);gl.uniform1f(u.uS,serit?1:0);gl.uniform1f(u.uO,on);gl.uniform1f(u.uP,PK.p);gl.uniform1f(u.uY,PK.yon);gl.uniform1f(u.uA,PK.acik);gl.uniform1f(u.uE,PK.ezik);gl.uniform1i(u.uM,0);gl.uniform1i(u.uW,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,KIR);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,PK.t);agCiz(serit?SER:GOV);}

  function adim(dt,cizme){T+=dt;
    if(SIRA.length&&!cizme)SIRA.shift()();
    for(const i of ISLER.slice()){i.t+=dt;const t=Math.min(1,i.t/i.sure);i.fn(t);if(t>=1){const n=ISLER.indexOf(i);if(n>=0)ISLER.splice(n,1);i.bit&&i.bit();}}
    const bos=T-eg.son>2.2,hx=bos?Math.sin(T*.72)*.62:eg.hx,hy=bos?Math.sin(T*.53+1)*.5:eg.hy,e=1-Math.exp(-dt*6);eg.x+=(hx-eg.x)*e;eg.y+=(hy-eg.y)*e;
    yakin+=(yakinH-yakin)*(1-Math.exp(-dt*3.5));const d=hedef.d*(1-yakin),ke=K.z?1-Math.exp(-dt*5):1;K.x+=(hedef.x-K.x)*ke;K.y+=(hedef.y-K.y)*ke;K.z+=(d-K.z)*ke;
    let pr=null;if(PK){const a=PK.gir,q=PK.siyir,qq=yum(.5,1,q),tl=PK.p>0&&!PK.bitti?.45:1;pr={x:0,y:-q*1.75,z:kar(.9,0,a)+Math.sin(T*1.1)*.008*(PK.bitti?0:1),rx:kar(-.6,eg.y*.26*tl,a)-qq*.3,ry:kar(1,eg.x*.34*tl,a),rz:kar(.2,Math.sin(T*.6)*.012*(PK.bitti?0:1),a)+qq*.22};
      if(PK.sf){const f=PK.sf;f.vz-=5.2*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.rx+=f.wx*dt;f.ry+=f.wy*dt;f.rz+=f.wz*dt;}}
    const c=KT.cik||0;
    for(let i=0;i<KT.length;i++){const k=KT[i];
      if(k.dur==='deste'){const f=i-ust,on=f===0;if(f>3)continue;let hx=k.ox,hy=k.oy,hz=.02-f*ARA,hr=(k.rz0==null?k.rz:k.rz0),hb=.05;if(k.rz0==null)k.rz0=k.rz;
        if(on&&sur){hx+=sur.x-sur.x0;hy+=(sur.y-sur.y0)*.55;hz+=.15;hr+=sinir(-(sur.x-sur.x0)*(.62+.4*sur.gy),-.32,.32);hb=-.24*sinir(Math.abs(sur.x-sur.x0)*2+Math.abs(sur.vx)*.12,0,1);}
        const h=1-Math.exp(-dt*(on&&sur?38:14));k.x+=(hx-k.x)*h;k.y+=(hy-k.y)*h;k.z+=(hz-k.z)*h;k.rz+=(hr-k.rz)*h;k.b+=(hb-k.b)*(1-Math.exp(-dt*12));
        let ax=eg.y*.3*(sur?.4:1),ay=eg.x*.4*(sur?.4:1)+(on&&sur?sinir(sur.vx*.05,-.35,.35):0),gx=k.x,gy=k.y-.05*(1-c),gz=k.z*c-f*.0016*(1-c)+Math.sin(T*1.05)*.006*c;
        if(pr){const w=1-yum(.55,.95,PK.siyir);if(w>0){ax=kar(ax,pr.rx,w);ay=kar(ay,pr.ry,w);gz=kar(gz,-f*.0016+Math.sin(pr.rx)*(k.y-.05),w);}}
        k.gx=gx;k.gy=gy;k.gz=gz;k.rx=ax;k.ry=ay;}
      else{k.t+=dt;const t=Math.min(1,k.t/k.sure),e2=cikis(t);k.gx=kar(k.x0,k.hx,e2);k.gy=kar(k.y0,k.hy,e2);k.gz=kar(k.z0,k.hz,t*t)+Math.sin(Math.PI*t)*.22;k.rx=Math.sin(Math.PI*t)*.25;k.ry=Math.sin(Math.PI*t)*.55*Math.sign(k.hx);k.rz=kar(k.rz0,k.hr,e2);k.b=kar(-.24,0,t);if(t>=1&&!k.indi){k.indi=true;o.indi&&o.indi();}}}
    const y=KT[ust+1];if(sur&&y&&y.k.tier>=3){hale.r=renkCoz(RENK[Math.min(5,y.k.tier)][0]);hale.a=sinir(Math.abs(sur.x-sur.x0)/KW*1.5,0,1)*(.5+.1*Math.sin(T*11));}else if(!ISLER.length&&hale.a>0)hale.a=hale.a<.02?0:hale.a*.85;
    let np=0,na=0;for(const kat of [0,1]){if(kat)na=np;for(const q of pz){if(!q||q.o<=0||(q.z>-.04?1:0)!==kat||q.ts===T)continue;q.ts=T;q.o-=dt;if(!q.y0){q.vz-=3.6*dt;const s=1-1.9*dt;q.vx*=s;q.vy*=s;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.wr*dt;q.q+=q.wq*dt;if(q.z<MASA+.004){q.z=MASA+.004;q.y0=true;q.q=0;}}
      const s=q.s*Math.min(1,Math.max(0,q.o)*2.5),cc=Math.cos(q.r),ss=Math.sin(q.r),f=Math.cos(q.q),pa=.55+.6*Math.pow(Math.abs(f),6),ax=cc*s*1.4,ay=ss*s*1.4,bx=-ss*s*f,by=cc*s*f,P=[[-ax-bx,-ay-by],[ax-bx,ay-by],[ax+bx,ay+by],[-ax-bx,-ay-by],[ax+bx,ay+by],[-ax+bx,-ay+by]];
      for(const w of P){const i=np*7;NB[i]=q.x+w[0];NB[i+1]=q.y+w[1];NB[i+2]=q.z;NB[i+3]=Math.min(1,q.c[0]*pa);NB[i+4]=Math.min(1,q.c[1]*pa);NB[i+5]=Math.min(1,q.c[2]*pa);NB[i+6]=1;np++;}}}
    if(cizme)return;
    /* --- */
    ap=null;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
    const kirpCiz=(a,b)=>{if(b<=a)return;gl.bindVertexArray(nv);kul(PN);gl.drawArrays(gl.TRIANGLES,a,b-a);};if(np){gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferSubData(gl.ARRAY_BUFFER,0,NB.subarray(0,np*7));}
    kirpCiz(0,na);
    /* masadaki yığın */
    const kart2=k=>kart(k.gx,k.gy,k.gz,k.rx,k.ry,k.rz,k.b,kartT(k.q),HOLO[k.k.holo]||0,k.g);
    for(let i=0;i<ust;i++){const k=KT[i];if(k.indi&&Math.abs(k.gx)-.6<G*wpp/2){golge(k.gx,k.gy,k.gz,KW,KH,k.rz,.7);kart2(k);}}
    if(PK)golge(pr.x,pr.y,pr.z,PW*.96,PH*.97,pr.rz);else if(KT[ust]){const k=KT[ust];golge(k.gx*.3,k.gy,.02,KW,KH,0);}
    if(PK&&PK.sf&&PK.sf.z>-3){const f=PK.sf;golge(f.x,f.y+.436*PH,Math.max(MASA,f.z),PW*.5,.1,f.rz,.6);}
    if(hale.a>0){const u=kul(PE);yerles(u,0,0,-.1,0,0,0);gl.uniform2f(u.uB,2.3,2.7);gl.uniform3f(u.uX,T*1.3,0,1);gl.uniform4f(u.uC,hale.r[0],hale.r[1],hale.r[2],hale.a);agCiz(DORT);}
    if(PK){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);const F=(s,on)=>folyo(s,on,pr.x,pr.y,pr.z,pr.rx,pr.ry,pr.rz);F(false,-1);if(!PK.sf)F(true,-1);if(KT[ust])kart2(KT[ust]);F(false,1);if(!PK.sf)F(true,1);
      else if(PK.sf.z>MASA-.6){const f=PK.sf;for(const on of [-1,1])folyo(true,on,f.x,f.y,Math.max(f.z,MASA+.02),f.rx,f.ry,f.rz);}gl.disable(gl.DEPTH_TEST);}
    else if(KT.length){for(let i=Math.min(KT.length-1,ust+(sur?2:1));i>=ust;i--)kart2(KT[i]);}
    for(let i=0;i<ust;i++){const k=KT[i];if(!k.indi){golge(k.gx,k.gy,k.gz,KW,KH,k.rz,.5);kart2(k);}}
    kirpCiz(na,np);
    gl.bindVertexArray(null);}
  /* döngü: kareler uzarsa çözünürlük bir basamak düşer, rahatlayınca geri çıkar (27 Aralık 2026: eskiden hiç geri çıkmıyordu, kartlar bulanık kalıyordu).
     Tek tük takılma sayılmaz (ortanca); iki kez yetişemediği basamağa bir daha çıkmaz. */
  let sonT=0,elle=false,OL=[],sonDeg=0;const BAS=YAZ?[.6,.46,.34]:[2,1.6,1.3,1,.8].filter(x=>x<DPR-.05);if(!YAZ)BAS.unshift(DPR);let bi=0;const YET=BAS.map(()=>0);
  function ayarla(){OL.sort((a,b)=>a-b);const m=OL[OL.length>>1];OL=[];const once=bi;
    if(m>23){if(NIT&&bi>=BAS.length-2&&m>30)NIT=0;if(bi<BAS.length-1){YET[bi]++;bi++;}}
    else if(m<17.8&&bi>0&&YET[bi-1]<2&&T-sonDeg>2&&!ISLER.length&&!sur)bi--;
    if(bi!==once){sonDeg=T;DPR=BAS[bi];olc();return true;}return false;}
  function dongu(ts){if(!canli||elle)return;requestAnimationFrame(dongu);if(document.hidden){sonT=0;return;}const ms=sonT?ts-sonT:16.7;sonT=ts;let dt=Math.min(.1,ms/1000);while(dt>.034){adim(.034,true);dt-=.034;}adim(dt);
    if(ms<250)OL.push(ms);if(OL.length>=(YAZ?14:24)&&ayarla())adim(0);}   /* boyut değişince aynı karede yeniden çizilir: titreme olmaz */
  olc();requestAnimationFrame(dongu);
  return {paket,bas,yirt,yirtBitir,onYukle,odak,dunya,tut,tasi,birak,at,temizle,cv,get ust(){return ust;},paketGen:()=>PW/wpp,boyut:{paket:{w:PW,h:PH},kart:{w:KW,h:KH}},
    _elle(){elle=true;},_adim:adim,_durum:()=>({DPR,NIT,YAZ,ad}),
    kapat(){canli=false;temizle();RO.disconnect();kap.removeEventListener('pointermove',fare);removeEventListener('deviceorientation',yonel);const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();cv.remove();}};}
