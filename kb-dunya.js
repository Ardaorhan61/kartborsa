/* ===== 30 Aralık 2026: "KartBorsa Dünyası" — Canlı Adalar'ın sitenin kalanına yayılması (yalnız window.KB_ADA açıkken yüklenir)
   1) Fiyat Şehri (Piyasa): 64 kart = 64 bina. Bina boyu kartın değeri ya da günlük değişimi; hava durumu bütün piyasanın günlük yönü; gece/gündüz İstanbul saati.
      Kart listesi ve çatı resimleri: /ada/sehir.json + /ada/sehir-<dil>-<kip>.webp (ada_kart.py her yayında yapar). Yoksa liste pzTaban()'dan seçilir, resimsiz çalışır.
   2) Koleksiyon Adası (Koleksiyonum): koleksiyon büyüdükçe ada büyür (kart sayısı, set sayısı, değer). Girişsiz ziyaretçiye örnek ada.
   3) Yoldaş: bulunan yaratık sayfanın altında gezer, gerçek piyasa verisiyle konuşur (localStorage kb_yoldas; 'yok' = gizli).
   4) Sayfa başlıkları: her sayfanın ev sahibi yaratığı (#dBant).
   Yaratık resimleri: img/yaratik.webp (9 sütun; üst sıra yan, alt sıra ön). 3B kütüphane kb-three.js yalnız gerektiğinde iner. */
(function(){
'use strict';
if(window.kbDunya||typeof el!=='function')return;
const EN=document.documentElement.lang==='en',C=(t,e)=>EN?e:t,SUR=(document.currentScript&&document.currentScript.src.split('?')[1])||'';
const AD=['Yosunto','Közgeç','Dalgoz','Voltekeç','Aygüve','Billurkele','Karyak','Hörgüç','Borsi'],ID=['orman','kor','dalga','simsek','ay','kristal','buz','col','borsi'];
const oku=(k,v)=>{try{return localStorage.getItem(k)??v;}catch(e){return v;}},yazL=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const bulunan=()=>{try{return JSON.parse(oku('kb_ada_bul','[]')).filter(x=>ID.includes(x));}catch(e){return [];}};
const sakin=matchMedia('(prefers-reduced-motion: reduce)'),dokun=matchMedia('(pointer:coarse)').matches;

const st=document.createElement('style');st.id='kb-dunya-css';st.textContent=`
.yar{display:block;background:url(/img/yaratik.webp?1) calc(var(--i)*12.5%) 100%/900% 200% no-repeat;aspect-ratio:1}
.yar.yan{background-position-y:0}
/* sayfa başlığı */
#dBant{position:relative;width:100vw;margin:-20px 0 22px calc(50% - 50vw);background:var(--g);color:var(--y);overflow:hidden;height:clamp(150px,19vw,230px)}
#dBant[hidden]{display:none}
#dBant::after{content:'';position:absolute;left:0;right:0;bottom:0;height:34px;background:linear-gradient(var(--u) 0 12px,var(--a) 12px);clip-path:polygon(0 0,7% 0,7% 6px,16% 6px,16% 0,31% 0,31% 8px,38% 8px,38% 2px,55% 2px,55% 0,69% 0,69% 7px,78% 7px,78% 0,91% 0,91% 5px,100% 5px,100% 100%,0 100%)}
#dBant .ic{position:relative;z-index:1;max-width:1240px;height:100%;margin:0 auto;padding:0 clamp(16px,3vw,32px) 34px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:6px}
#dBant h2{margin:0;font:400 clamp(30px,5.4vw,66px)/.95 Bungee,sans-serif;text-transform:uppercase;color:inherit;-webkit-text-fill-color:currentColor;background:none;letter-spacing:0;max-width:72%}
#dBant p{margin:0;font-weight:600;font-size:clamp(14px,1.5vw,18px);line-height:1.35;max-width:min(60%,46ch)}
#dBant .yar{position:absolute;z-index:2;right:max(3vw,calc(50vw - 590px));bottom:14px;width:clamp(120px,17vw,205px);padding:0;border:0;cursor:pointer;transform-origin:50% 100%;-webkit-tap-highlight-color:transparent}
#dBant .yar.zip{animation:dZip .7s cubic-bezier(.3,.6,.4,1)}
#dBant .yar:focus-visible{outline:3px solid currentColor}
@keyframes dZip{0%{transform:scale(1.1,.86)}40%{transform:translateY(-34%) scale(.94,1.08)}75%{transform:none}86%{transform:scale(1.07,.92)}100%{transform:none}}
body.dunya #v-oyun>h2:first-child,body.dunya #v-harita>h2:first-child,body.dunya #v-harita>.hero h2,body.dunya #v-takas>h2:first-child,body.dunya #v-rehber .hero h2,body.dunya #v-al>.hero h2,body.dunya #v-ver>h2,body.dunya #v-piyasa>.hero h2{display:none}
/* şehir ve ada kutusu */
.dKut{position:relative;overflow:hidden;color:#fff;background:#8fd0f0;user-select:none;-webkit-user-select:none;isolation:isolate;font:500 16px/1.4 Figtree,system-ui,sans-serif}
#dSehir{width:100vw;margin:-20px 0 22px calc(50% - 50vw);height:clamp(500px,calc(100vh - 200px),760px)}
#dAda{height:clamp(380px,56vh,520px);margin:0 0 16px}#v-profil #dAda:last-child{margin-top:22px}
.dKut canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab;outline:0;opacity:0;transition:opacity .4s}
.dKut.hazir canvas{opacity:1}
.dKut button{font:800 15px/1.1 Figtree,sans-serif;border:0;border-radius:0;cursor:pointer;min-height:46px;padding:0 14px;touch-action:manipulation}
.dKut button:active{transform:translateY(3px)}
.dKut button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.dKut .hv{position:absolute;left:clamp(12px,3vw,44px);top:18px;max-width:min(430px,calc(100vw - 24px));pointer-events:none}
.dKut .hv h2{margin:0;font:400 clamp(27px,4vw,50px)/.95 Bungee,sans-serif!important;color:var(--hy,#17120F)!important;-webkit-text-fill-color:currentColor!important;background:none!important;text-transform:uppercase;letter-spacing:0!important}
.dKut .hv p{display:inline-block;margin:9px 0 0;padding:7px 12px;background:#17120F;color:#fff;font-weight:600;font-size:15px;line-height:1.35}
.dKut .hv p b{color:#FFD23F}
.dKut .kip{position:absolute;right:clamp(12px,3vw,44px);top:20px;display:flex;gap:0;box-shadow:0 6px 0 rgba(23,18,15,.45)}
.dKut .kip button{background:#17120F;color:#fff}
.dKut .kip button[aria-pressed=true]{background:#FFD23F;color:#17120F}
.dKut .pn{position:absolute;left:clamp(12px,3vw,44px);bottom:26px;width:min(360px,calc(100vw - 24px));box-sizing:border-box;background:#17120F;padding:16px 20px 20px;box-shadow:0 8px 0 rgba(23,18,15,.35)}
.dKut .pn[hidden]{display:none}
.dKut .pn h3{margin:0!important;font:400 24px/1.05 Bungee,sans-serif!important;color:#fff!important;-webkit-text-fill-color:#fff!important;background:none!important;text-transform:uppercase;overflow-wrap:anywhere}
.dKut .pn .s{margin-top:4px;color:#D8CFC4;font-size:15px;font-weight:600}
.dKut .pn .f{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin-top:8px;font-weight:700}
.dKut .pn .f b{font:400 29px/1 Bungee,sans-serif;color:#FFD23F}
.dKut .pn .d{display:flex;gap:9px;margin-top:13px}
.dKut .pn .d button{flex:1}
.dKut .sari{background:#FFD23F;color:#17120F;box-shadow:0 5px 0 #B98A00}
.dKut .beyaz{background:#fff;color:#17120F;box-shadow:0 5px 0 #A79E93}
.dKut .ip{position:absolute;right:clamp(12px,3vw,44px);bottom:26px;background:#17120F;color:#fff;padding:8px 13px;font-weight:600;font-size:14px;pointer-events:none}
.dKut .cu{height:12px;background:#4a3f36;margin-top:12px}.dKut .cu i{display:block;height:100%;background:#FFD23F}
@media (max-width:760px){#dSehir{height:clamp(540px,calc(100svh - 190px),680px);margin-top:-14px}#dBant{margin-top:-14px;height:142px}#dBant h2{max-width:66%}#dBant p{max-width:62%}#dBant .yar{right:4px;width:118px}
.dKut .kip{left:12px;right:12px;top:auto;bottom:14px}.dKut .kip button{flex:1;padding:0 4px;font-size:14px}#dSehir .pn{bottom:76px;padding:12px 16px 17px}.dKut .pn h3{font-size:20px!important}.dKut .pn .f b{font-size:24px}.dKut .ip{display:none}#dAda{height:470px}}
/* yoldaş */
#dYol{position:fixed;z-index:34;left:0;bottom:0;width:74px;height:74px;pointer-events:none;transition:transform linear,opacity .25s;will-change:transform}
#dYol.sak{opacity:0;visibility:hidden}
#dYol .yar{width:74px;padding:0;border:0;pointer-events:auto;cursor:pointer;transform-origin:50% 100%;-webkit-tap-highlight-color:transparent}
#dYol .yar:focus-visible{outline:3px solid #FFD23F}
#dYol.yur .yar{animation:dYur .42s infinite}
#dYol.sol .yar{scale:-1 1}
#dYol.zip .yar{animation:dZip .7s}
#dYol.altin .yar{filter:sepia(1) saturate(5) hue-rotate(-8deg) brightness(1.12)}
@keyframes dYur{0%,100%{transform:none}50%{transform:translateY(-9%) rotate(-3deg)}}
#dSoz{position:fixed;z-index:35;bottom:84px;left:12px;width:min(290px,calc(100vw - 24px));box-sizing:border-box;background:#fff;color:#17120F;border:4px solid #17120F;padding:12px 14px;font:600 15px/1.4 Figtree,system-ui,sans-serif;box-shadow:0 6px 0 rgba(0,0,0,.4)}
#dSoz[hidden]{display:none}
#dSoz b{display:block;font:400 16px/1.1 Bungee,sans-serif;text-transform:uppercase;margin-bottom:4px}
#dSoz .d{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
#dSoz button{font:800 14px/1 Figtree,sans-serif;border:0;border-radius:0;min-height:40px;padding:0 11px;background:#17120F;color:#fff;cursor:pointer}
#dSoz button.y{background:#FFD23F;color:#17120F}
#dSoz .sec{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:8px}
#dSoz .sec button{padding:0;min-height:0;background:#efe9df}#dSoz .sec button[aria-pressed=true]{background:#FFD23F}#dSoz .sec button:disabled{cursor:default}#dSoz .sec button:disabled .yar{filter:brightness(0);opacity:.28}
@media (max-width:760px){#dYol{bottom:66px;width:60px;height:60px}#dYol .yar{width:60px}#dSoz{bottom:136px}}
@media (prefers-reduced-motion:reduce){#dYol .yar,#dBant .yar{animation:none!important}}
`;document.head.append(st);document.body.classList.add('dunya');
const yar=(i,yan,t='span',a={})=>el(t,Object.assign({class:'yar'+(yan?' yan':''),style:'--i:'+i},t==='button'?{type:'button'}:{'aria-hidden':'true'},a));

/* ---------- ortak 3B ---------- */
const ORT={};   /* kb-ucboyut.js buraya adres() ve resim() ekler */
let kur3=null;const three=()=>kur3||(kur3=new Promise((y,n)=>{if(window.THREE)return y();const s=document.createElement('script');s.src='/kb-three.js'+(SUR?'?'+SUR:'');s.onload=y;s.onerror=()=>{kur3=null;n(new Error('three'));};document.head.append(s);}));
const rr=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
/* kutu listesi -> tek ağ. [x,y,z,gen,boy,der,renk,dönüş]; doku=1 ise yüzlere pencere dokusu (1 birim = 1 pencere) */
function ag(T,L,m,pen){const G=new T.BoxGeometry(1,1,1),p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,ix=G.index.array,N=24,P=new Float32Array(L.length*72),Q=new Float32Array(L.length*72),R=new Float32Array(L.length*72),U=new Float32Array(L.length*48),I=new Uint32Array(L.length*36),c=new T.Color();
  L.forEach((b,k)=>{c.set(b[6]);const co=Math.cos(b[7]||0),si=Math.sin(b[7]||0);for(let i=0;i<N;i++){const j=(k*N+i)*3,X=p.getX(i)*b[3],Y=p.getY(i)*b[4],Z=p.getZ(i)*b[5],a=n.getX(i),d=n.getZ(i),alt=p.getY(i)<0?.86:1;
    P[j]=b[0]+X*co+Z*si;P[j+1]=b[1]+Y;P[j+2]=b[2]-X*si+Z*co;Q[j]=a*co+d*si;Q[j+1]=n.getY(i);Q[j+2]=-a*si+d*co;R[j]=c.r*alt;R[j+1]=c.g*alt;R[j+2]=c.b*alt;
    if(pen){const q=(k*N+i)*2,ust=Math.abs(n.getY(i))>.5,w=Math.round((Math.abs(a)>.5?b[5]:b[3])/.5),h=Math.round(b[4]/.55);U[q]=ust||b[8]?0:u.getX(i)*w/8+(k%8)/8;U[q+1]=ust||b[8]?0:u.getY(i)*h/8+(k%5)/8;}}
    for(let i=0;i<36;i++)I[k*36+i]=ix[i]+k*N;});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('color',new T.BufferAttribute(R,3));if(pen)g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1));return new T.Mesh(g,m||new T.MeshLambertMaterial({vertexColors:true}));}
/* sahne kabuğu: boyut, kalite, döngü, temizlik */
function kabuk(T,cv,fov,ay={}){const pr0=devicePixelRatio||1;let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:pr0<2,stencil:false,powerPreference:'high-performance'});}catch(e){return null;}
  let pr=Math.min(pr0,1.5);gl.setPixelRatio(pr);const sc=new T.Scene(),kam=new T.PerspectiveCamera(fov,1,.5,160);let son=0,kap=false,gor=true,kay=0,top=0,n=0,yavas=0;
  const boy=()=>{const w=cv.clientWidth||300,h=cv.clientHeight||300;gl.setSize(w,h,false);kam.aspect=w/h;kam.updateProjectionMatrix();};const ro=new ResizeObserver(boy);ro.observe(cv);boy();
  const io=new IntersectionObserver(e=>{gor=e[0].isIntersecting;});io.observe(cv);const kd=()=>{kay=performance.now();};addEventListener('scroll',kd,{passive:true});
  const modal=document.getElementById('modal');
  const s={gl,sc,kam,kare:null,boyut(){gl.setPixelRatio(pr);boy();},kapat(){if(kap)return;kap=true;ro.disconnect();io.disconnect();removeEventListener('scroll',kd);sc.traverse(m=>{if(m.geometry)m.geometry.dispose();for(const x of [].concat(m.material||[]))if(x.map&&x.map.dispose)x.map.dispose();});gl.dispose();gl.forceContextLoss&&gl.forceContextLoss();},
    olcum(k=40){const c=gl.getContext(),b=new Uint8Array(4),t0=performance.now();for(let i=0;i<k;i++)gl.render(sc,kam);c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,b);return {ms:+((performance.now()-t0)/k).toFixed(2),cagri:gl.info.render.calls,ucgen:gl.info.render.triangles};}};
  const don=z=>{if(kap)return;if(!cv.isConnected)return s.kapat();requestAnimationFrame(don);if(!gor||document.hidden||(!ay.modalda&&modal.classList.contains('on'))||(dokun&&!ay.modalda&&z-kay<110)){son=z;return;}const a=z-son;if(a<9.5||(yavas&&a<30))return;
    if(a<260){top+=a;if(++n===50){if(top/n>25&&!yavas){if(pr>1){pr=1;gl.setPixelRatio(pr);boy();}else yavas=1;}top=n=0;}}
    son=z;s.kare(Math.min(.05,a/1000),z/1000);gl.render(sc,kam);};
  s.basla=()=>requestAnimationFrame(don);return s;}
const kartDoku=(T,ls)=>new Promise(ok=>{const den=()=>{const u=ls.shift();if(!u)return ok(null);const im=new Image();if(u[0]!=='/')im.crossOrigin='anonymous';im.onload=()=>{const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;ok(t);};im.onerror=den;im.src=u;};den();});
let yarT=null;const yaratikMat=(T,i)=>{const t=new T.TextureLoader().load('/img/yaratik.webp?1');t.colorSpace=T.SRGBColorSpace;t.repeat.set(1/9,.5);t.offset.set(i/9,.5);return new T.SpriteMaterial({map:t,transparent:true,alphaTest:.4});};

/* ================= 1) FİYAT ŞEHRİ ================= */
const TR_={Grass:['#58B947','#2E7D32'],Fire:['#F2602B','#A8330F'],Water:['#2F9BE8','#125C9E'],Lightning:['#FFCB24','#B98A00'],Psychic:['#C46BD6','#7C3590'],Fighting:['#D9813A','#8F4A16'],Darkness:['#5B5478','#322C4A'],Metal:['#A9B7C4','#66747F'],Fairy:['#F58CC0','#B04A80'],Dragon:['#D6A531','#85601A'],Colorless:['#EDE3D2','#A99C86']};
const YEDEK=[['#F2602B','#A8330F'],['#2F9BE8','#125C9E'],['#58B947','#2E7D32'],['#C46BD6','#7C3590'],['#FFCB24','#B98A00'],['#A9B7C4','#66747F']];
let SV=null;const sehirVeri=()=>SV||(SV=fetch('/ada/sehir.json'+(SUR?'?'+SUR:'')).then(r=>r.ok?r.json():{}).catch(()=>({})));
const HAVA=[['firtina',C('Fırtınalı','Stormy')],['yagmur',C('Yağmurlu','Rainy')],['bulut',C('Parçalı bulutlu','Partly cloudy')],['gunes',C('Güneşli','Sunny')]];
function havaBul(){let a=0,d=0;for(const r of pzTaban()){if(r.d1>.05)a++;else if(r.d1<-.05)d++;}const o=a+d?a/(a+d):.5;return {a,d,h:HAVA[o<.36?0:o<.46?1:o<.55?2:3]};}
const saat=()=>+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',hour12:false}).format(new Date());
let S=null,sKip='val',sNo=0;
function sehirKapat(){sNo++;if(S){S.kapat();S=null;}const k=document.getElementById('dSehir');if(k)k.remove();}
async function sehirAc(){const v=document.getElementById('v-piyasa');if(!v||!v.classList.contains('on')||!CAT||!OZET||!KUR)return;
  const im=DIL+'|'+sKip+'|'+OZET.u;const es=document.getElementById('dSehir');if(es&&es._im===im)return;sehirKapat();const no=++sNo;
  const H=havaBul(),ge=saat(),gece=ge>=19||ge<7,koyu=gece||H.h[0]==='firtina';
  const cv=el('canvas',{role:'img','aria-label':C('Kart fiyatlarından kurulan 3 boyutlu şehir','3D city built from card prices')}),pn=el('div',{class:'pn',hidden:'','aria-live':'polite'}),ip=el('div',{class:'ip',text:C('Çevir, bir binaya dokun','Spin it, tap a building')});
  const kip=el('div',{class:'kip',role:'group','aria-label':C('Şehir görünümü','City view')},...[['val',C('En değerli','Most valuable')],['art',C('Yükselen','Rising')],['dus',C('Düşen','Falling')]].map(([k,t])=>el('button',{type:'button','aria-pressed':String(k===sKip),onclick:()=>{if(sKip!==k){sKip=k;sehirAc();}}},t)));
  const bin=n=>n.toLocaleString(EN?'en-US':'tr-TR');
  const k=el('section',{id:'dSehir',class:'dKut','aria-label':C('Fiyat Şehri','Price City')},cv,el('div',{class:'hv'},el('h2',{text:C('Fiyat Şehri','Price City')}),el('p',{},C('Bugün hava ','Today: '),el('b',{text:H.h[1]}),'. '+(H.a+H.d?C(bin(H.a)+' kart yükseldi, '+bin(H.d)+' kart düştü.',bin(H.a)+' cards up, '+bin(H.d)+' down.'):''))),kip,pn,ip);
  k._im=im;k.style.setProperty('--hy',koyu?'#fff':'#17120F');k.style.background=gece?'#1B1440':H.h[0]==='gunes'?'#8FD6F5':'#A9BCC9';v.prepend(k);
  let sv={};try{[sv]=await Promise.all([sehirVeri(),three()]);}catch(e){if(no===sNo)sehirKapat();return;}if(no!==sNo||!k.isConnected)return;
  const hz=sv[DIL]&&sv[DIL][sKip],T=pzTaban(),yol=hz?'/ada/'+hz.r:'kendi';let L;
  if(hz){const m=new Map(T.map(r=>[r.i,r]));L=hz.l.map((id,q)=>({q,r:m.get(BYID[id])})).filter(x=>x.r);}
  else{const s=new Set(),e=sKip==='val'?(a,b)=>b.v-a.v:sKip==='art'?(a,b)=>b.d1-a.d1:(a,b)=>a.d1-b.d1;L=T.filter(r=>sKip==='val'||r.d1!=null&&r.v>80&&(sKip==='art'?r.d1>0:r.d1<0)).sort(e).filter(r=>!s.has(r.c[0])&&s.add(r.c[0])).slice(0,64).map((r,q)=>({q,r}));}
  if(L.length<6){sehirKapat();return;}
  try{S=sehirSahne(window.THREE,k,cv,L,yol,{gece,hava:H.h[0],sec:b=>{pn.innerHTML='';pn.hidden=!b;ip.hidden=!!b;if(!b)return;const r=b.r,c=r.c;pn.append(el('h3',{lang:'en',text:c[0]}),el('div',{class:'s',text:setOf(c)[1]+' · #'+c[2]}),el('div',{class:'f'},el('b',{text:tlx(r.v)}),r.d1!=null?chg(r.d1):null),el('div',{class:'d'},el('button',{type:'button',class:'sari',onclick:()=>openCard(r.i)},C('Karta bak','View card')),el('button',{type:'button',class:'beyaz',onclick:()=>S&&S.birak()},C('Şehre dön','Back to city'))));}});if(!S)sehirKapat();}catch(e){console.warn('şehir',e);sehirKapat();}}
/* hazır resim tablosu olmayan oyunlarda (Cyberpunk, Magic) 64 küçük resim tarayıcıda tek tabloya dizilir; geldikçe görünür */
async function kendiTablo(T,B){for(let i=0;i<40&&!ORT.adres;i++)await new Promise(r=>setTimeout(r,100));if(!ORT.adres)return null;const c=document.createElement('canvas');c.width=1200;c.height=1680;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;let z=0;
  const is=B.map(b=>ORT.resim(ORT.adres(b.r.c,false)).then(im=>{if(!im)return;g.drawImage(im,(b.q%8)*150,Math.floor(b.q/8)*210,150,210);if(!z)z=setTimeout(()=>{z=0;t.needsUpdate=true;},150);}));await Promise.race([Promise.all(is.slice(0,8)),new Promise(r=>setTimeout(r,2500))]);return t;}
function sehirSahne(T,kutu,cv,L,yol,o){const s=kabuk(T,cv,innerWidth<=760?46:36);if(!s)return null;const {sc,kam}=s,dar=innerWidth<=760,r0=rr(4242),gok=new T.Color(o.gece?'#1B1440':o.hava==='gunes'?'#8FD6F5':o.hava==='bulut'?'#A5CFE4':o.hava==='yagmur'?'#93A9B8':'#55606E');
  sc.background=gok;sc.fog=new T.Fog(gok,38,86);sc.add(new T.HemisphereLight(o.gece?'#8f86ff':'#ffffff',o.gece?'#2a1e5a':'#8f8a78',o.gece?1.25:1.9));const gun=new T.DirectionalLight(o.gece?'#b9b4ff':'#fff1d2',o.gece?.9:o.hava==='gunes'?2.7:1.6);gun.position.set(-12,20,14);sc.add(gun);
  const G=new T.Group();sc.add(G);
  /* yerler: ızgara, merkeze yakın olan önce (en büyük kart ortada) */
  const A=2.75,yer=[];for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){const X=(x+(x>0?.22:x<0?-.22:0))*A,Z=(z+(z>0?.22:z<0?-.22:0))*A;yer.push([X,Z,Math.hypot(x,z)+((x*7+z*13)%5)*.01]);}yer.sort((a,b)=>a[2]-b[2]);
  const art=sKip!=='val',mx=Math.max(...L.map(b=>art?Math.min(Math.abs(b.r.d1),400):b.r.v)),kutular=[],cati=[],B=L.slice(0,64).map((b,i)=>{const [x,z]=yer[i],w=1.75,v=art?Math.min(Math.abs(b.r.d1),400):b.r.v,h=Math.round((1.4+(dar?10:9.6)*Math.pow(v/mx,.42))/.55)*.55,[c1,c2]=TR_[b.r.c[7]]||YEDEK[b.r.c[1]%6],h1=Math.round(h*.68/.55)*.55;
    kutular.push([x,h1/2,z,w,h1,w,c1],[x,h1+(h-h1)/2,z,w*.74,h-h1,w*.74,c1]);cati.push([x,h1+.07,z,w+.14,.16,w+.14,c2],[x,h+.08,z,w*.74+.14,.18,w*.74+.14,c2],[x,.12,z,w+.5,.24,w+.5,'#E9E0D0']);
    return Object.assign({x,z,h,w,ku:new T.Box3(new T.Vector3(x-w/2,0,z-w/2),new T.Vector3(x+w/2,h+2.6,z+w/2))},b);});
  const RG=Math.max(...B.map(b=>Math.max(Math.abs(b.x),Math.abs(b.z))))+2.4,yr=[[0,-.45,0,RG*2,.9,RG*2,o.gece?'#3a3560':'#6d7078'],[0,-1.7,0,RG*2-.8,1.6,RG*2-.8,'#8a5a34'],[0,-3.2,0,RG*2-3.4,1.5,RG*2-3.4,'#7a4e2c'],[0,-4.6,0,RG*2-7,1.4,RG*2-7,'#6b4226']];
  for(let i=0;i<34;i++){const a=r0()*6.283,d=3+r0()*(RG-5),h=1+r0()*2.6;yr.push([Math.cos(a)*d,-5.3-h/2+(1-d/RG)*-1.4,Math.sin(a)*d,1.4,h,1.4,r0()<.5?'#7a4e2c':'#5d3920']);}
  const bos=yer.slice(L.length>64?64:L.length).filter(([x,z])=>Math.abs(x)<RG-1&&Math.abs(z)<RG-1);bos.forEach(([x,z],i)=>{yr.push([x,.1,z,2.3,.2,2.3,'#58B947']);if(i%2===0){yr.push([x,.7,z,.3,1,.3,'#6b4226'],[x,1.5,z,1.3,.9,1.3,'#2FAE50'],[x,2.1,z,.8,.6,.8,'#4FC24A']);}});
  for(let i=-6;i<=6;i++){const q=(i<0?i+.5-.22:i+.5+.22)*A;if(Math.abs(q)>RG-.4)continue;for(let j=-RG+1;j<RG;j+=2.2)yr.push([q,.02,j,.1,.05,.9,'#FFD23F'],[j,.02,q,.9,.05,.1,'#FFD23F']);}
  G.add(ag(T,yr),ag(T,cati));
  /* pencere dokusu: 8x8 pencere; gece bir kısmı ışıklı */
  const pc=(yan)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=rr(77);g.fillStyle=yan?'#000':'#fff';g.fillRect(0,0,128,128);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const l=r();g.fillStyle=yan?(l<.55?(l<.2?'#ffe9a0':'#ffc94a'):'#000'):(l<.5?'#5b6b86':'#7d90ad');g.fillRect(x*16+4,y*16+4,8,8);}g.fillStyle=yan?'#000':'#fff';g.fillRect(0,124,4,4);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.anisotropy=4;return t;};
  G.add(ag(T,kutular,new T.MeshLambertMaterial({vertexColors:true,map:pc(0),emissive:o.gece?'#ffffff':'#000000',emissiveMap:o.gece?pc(1):null}),1));
  /* çatıdaki kartlar: tek çizim, hep kameraya dönük */
  let kM=null;if(yol){const n=B.length,g=new T.InstancedBufferGeometry(),P=new T.PlaneGeometry(1,88/63);g.index=P.index;g.attributes.position=P.attributes.position;g.attributes.uv=P.attributes.uv;const of=new Float32Array(n*3),uo=new Float32Array(n*2),ol=new Float32Array(n);B.forEach((b,i)=>{const q=b.q,k=i===0?2.7:i<5?2.1:1.62;b.kb=k;of.set([b.x,b.h+.25+k*88/63/2,b.z],i*3);uo.set([(q%8)/8,1-(Math.floor(q/8)+1)/8],i*2);ol[i]=k;});
    g.setAttribute('of',new T.InstancedBufferAttribute(of,3));g.setAttribute('uo',new T.InstancedBufferAttribute(uo,2));g.setAttribute('ol',new T.InstancedBufferAttribute(ol,1));g.setAttribute('no',new T.InstancedBufferAttribute(new Float32Array(B.map((x,i)=>i)),1));g.instanceCount=n;
    kM=new T.ShaderMaterial({uniforms:{m:{value:null},t:{value:0},si:{value:-1},kc:{value:1}},transparent:false,vertexShader:'attribute vec3 of;attribute vec2 uo;attribute float ol;attribute float no;varying vec2 u;uniform float t;uniform float si;uniform float kc;void main(){u=uo+uv*vec2(.125);vec4 p=modelViewMatrix*vec4(of+vec3(0.,sin(t*1.6+of.x)*.09,0.),1.);float b=abs(no-si)<.5?1.:kc;p.xy+=(position.xy-vec2(0.,(1.-b)*.7))*ol*b;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D m;varying vec2 u;void main(){vec4 c=texture2D(m,u);if(c.a<.5)discard;gl_FragColor=linearToOutputTexel(c);}'});
    const q=new T.Mesh(g,kM);q.frustumCulled=false;q.visible=false;G.add(q);(yol==='kendi'?kendiTablo(T,B):kartDoku(T,[yol])).then(t=>{if(t){kM.uniforms.m.value=t;q.visible=true;}kutu.classList.add('hazir');});}else kutu.classList.add('hazir');
  setTimeout(()=>kutu.classList.add('hazir'),1500);
  /* yükselen: yeşil küpler yukarı; düşen: kırmızı küpler aşağı */
  const ok=[];B.forEach(b=>{if(b.r.d1!=null&&Math.abs(b.r.d1)>=2)for(let i=0;i<4;i++)ok.push([b,b.r.d1>0?1:-1,i/4+r0()*.1,(i%2?1:-1)*(b.w*.62),(i<2?1:-1)*(b.w*.62)]);});
  const M=new T.Matrix4(),im=new T.InstancedMesh(new T.BoxGeometry(.24,.24,.24),new T.MeshBasicMaterial(),Math.max(1,ok.length));im.frustumCulled=false;ok.forEach((q,i)=>im.setColorAt(i,new T.Color(q[1]>0?'#7CFF6B':'#FF4B3E')));im.visible=ok.length>0;G.add(im);
  /* arabalar */
  const yolq=[];for(let i=-4;i<=3;i++){const q=(i<0?i+.5-.22:i+.5+.22)*A;if(Math.abs(q)<RG-1)yolq.push(q);}const ara=Array.from({length:dar?10:16},(_,i)=>({q:yolq[i%yolq.length],x:i%2,h:(1.2+r0()*1.6)*(i%3?1:-1),f:r0()*RG*2,c:['#e8402a','#2F9BE8','#FFD23F','#ffffff','#7CFF6B'][i%5]})),aM=new T.InstancedMesh(new T.BoxGeometry(.34,.3,.7),new T.MeshLambertMaterial(),ara.length);ara.forEach((a,i)=>aM.setColorAt(i,new T.Color(a.c)));aM.frustumCulled=false;G.add(aM);
  /* hava: güneş/ay, bulut, yağmur, şimşek */
  const gk=new T.Mesh(new T.BoxGeometry(4,4,1),new T.MeshBasicMaterial({color:o.gece?'#FFF0C9':'#FFE27A',fog:false}));gk.position.set(dar?9:22,dar?25:21,-34);gk.rotation.z=.4;gk.visible=o.gece||o.hava==='gunes'||o.hava==='bulut';sc.add(gk);
  const bn=o.hava==='gunes'?4:o.hava==='bulut'?8:13,bl=Array.from({length:bn},(_,i)=>{const l=[];for(let q=0;q<5;q++)l.push([(q-2)*1.3,r0()*.6,r0()*.7,1.7,.8+r0(),1.5,'#fff']);const m=ag(T,l,new T.MeshLambertMaterial({color:o.gece?'#6b62b0':o.hava==='firtina'?'#4d5663':o.hava==='yagmur'?'#8494a1':'#ffffff',transparent:true,opacity:.92}));m.position.set((r0()-.5)*46,15+r0()*7,-22+r0()*(dar?18:26));m.scale.setScalar(.8+r0()*.7);sc.add(m);return m;});
  const yn=o.hava==='yagmur'?170:o.hava==='firtina'?300:0,yM=yn?new T.InstancedMesh(new T.BoxGeometry(.05,.8,.05),new T.MeshBasicMaterial({color:'#dcefff',transparent:true,opacity:.6}),yn):null,yD=yn?Array.from({length:yn},()=>[(r0()-.5)*40,r0()*26,(r0()-.5)*34]):null;if(yM){yM.frustumCulled=false;sc.add(yM);}
  /* kamera */
  let a=-.5,ha=a,sec=null,tut=null,yolu=0,t=0,sonE=0;const p=new T.Vector3(),b=new T.Vector3(),hp=new T.Vector3(),hb=new T.Vector3();
  const hed=()=>{if(sec){const r=Math.hypot(sec.x,sec.z),hh=sec.h+(sec.kb||0)*.9;hp.set(dar?0:-1,hh+1.6,r+(dar?9.5:9));hb.set(dar?0:-2.1,hh-(dar?2.6:.6),r);}else{hp.set(0,dar?21:17,dar?42:33);hb.set(0,dar?3.4:4.3,0);}};hed();p.copy(hp).multiplyScalar(1.25);b.copy(hb);
  const sece=x=>{sec=x;if(x){const y=-Math.atan2(x.x,x.z);let d=(y-ha)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;ha+=d;}hed();o.sec(x);};
  const ray=new T.Raycaster(),nk=new T.Vector2(),mi=new T.Matrix4(),tmp=new T.Vector3();
  const vur=e=>{const q=cv.getBoundingClientRect();nk.set((e.clientX-q.left)/q.width*2-1,-(e.clientY-q.top)/q.height*2+1);ray.setFromCamera(nk,kam);const ri=ray.ray.clone().applyMatrix4(mi.copy(G.matrixWorld).invert());let en=null,d=1e9;for(const x of B)if(ri.intersectBox(x.ku,tmp)){const u=tmp.distanceTo(ri.origin);if(u<d){d=u;en=x;}}return en;};
  cv.addEventListener('pointerdown',e=>{tut=[e.clientX,e.clientY];yolu=0;});
  cv.addEventListener('pointermove',e=>{if(tut){const d=e.clientX-tut[0];yolu+=Math.abs(d)+Math.abs(e.clientY-tut[1]);if(sec&&yolu>12)sece(null);ha+=d*(dar?.0085:.005);tut=[e.clientX,e.clientY];sonE=t;}else if(e.pointerType==='mouse'&&e.timeStamp-(cv._z||0)>80){cv._z=e.timeStamp;cv.style.cursor=vur(e)?'pointer':'grab';}});
  const bir=e=>{if(!tut)return;tut=null;sonE=t;if(yolu<8&&e.type==='pointerup'){const x=vur(e);sece(x===sec?null:x);}};for(const n of ['pointerup','pointerleave','pointercancel'])cv.addEventListener(n,bir);
  s.kare=dt=>{const dur=sakin.matches;if(!dur)t+=dt;const y=1-Math.pow(.02,dt);if(!sec&&!tut&&!dur&&t-sonE>1.2)ha+=dt*.07;a+=(ha-a)*(1-Math.pow(.002,dt));G.rotation.y=a;p.lerp(hp,y);b.lerp(hb,y);kam.position.copy(p);kam.lookAt(b);if(kM){const U=kM.uniforms;U.t.value=t;if(sec)U.si.value=B.indexOf(sec);U.kc.value+=((sec?.22:1)-U.kc.value)*y;}
    ok.forEach(([q,yo,f,x,z],i)=>{const u=(t*.42+f)%1,k=yo>0?u:1-u;M.makeScale(1,1,1).setPosition(q.x+x,k*(q.h+1.4),q.z+z);const e=Math.min(1,u*6,(1-u)*6);M.elements[0]=M.elements[5]=M.elements[10]=Math.max(.001,e);im.setMatrixAt(i,M);});im.instanceMatrix.needsUpdate=true;
    ara.forEach((q,i)=>{const u=((q.f+t*q.h)%(RG*2-1.4)+RG*2-1.4)%(RG*2-1.4)-RG+.7,yan=q.h>0?.32:-.32;if(q.x)M.makeRotationY(Math.PI/2).setPosition(u,.2,q.q+yan);else M.makeRotationY(0).setPosition(q.q-yan,.2,u);aM.setMatrixAt(i,M);});aM.instanceMatrix.needsUpdate=true;
    bl.forEach((m,i)=>{m.position.x+=dur?0:dt*(.3+i*.03);if(m.position.x>30)m.position.x=-30;});
    if(yM){yD.forEach((q,i)=>{const h=((q[1]-t*17)%26+26)%26-2;M.makeTranslation(q[0],h,q[2]);yM.setMatrixAt(i,M);});yM.instanceMatrix.needsUpdate=true;if(o.hava==='firtina')gun.intensity=(o.gece?.9:1.4)+(Math.sin(t*1.7)>.985?4:0);}};
  s.birak=()=>sece(null);s.sec=i=>sece(B[i]);s.B=B;s.basla();return s;}

/* ================= 2) KOLEKSİYON ADASI ================= */
const SEV=[[0,C('Boş kayalık','Bare rock')],[1,C('Adacık','Islet')],[10,C('Köy adası','Village isle')],[50,C('Kasaba adası','Town isle')],[200,C('Krallık','Kingdom')],[1000,C('Efsane diyar','Legendary realm')]];
let AS=null;
function adaCiz(area,ornek){if(!CAT||!OZET)return;
  const L=ornek?[]:COLL.filter(x=>BYID[x.card_id]!=null),n=ornek?64:L.reduce((s,x)=>s+x.qty,0),set=ornek?7:new Set(L.map(x=>CAT.cards[BYID[x.card_id]][1])).size;let deg=ornek?26000:0;const tur={};L.forEach(x=>{const c=CAT.cards[BYID[x.card_id]],m=mainValue(OZET.c[x.card_id]);if(m)deg+=m.tl*x.qty;if(c[7])tur[c[7]]=(tur[c[7]]||0)+x.qty;});
  const k=SEV.reduce((s,x,i)=>n>=x[0]?i:s,0),so=SEV[k+1],ust=ornek?'Grass':(Object.entries(tur).sort((a,b)=>b[1]-a[1])[0]||['Grass'])[0];
  const en=ornek?pzTaban().slice().sort((a,b)=>b.v-a.v).slice(4,7).map(r=>r.i):[...new Set(L.map(x=>BYID[x.card_id]))].map(i=>[(mainValue(OZET.c[CAT.cards[i][14]])||{tl:0}).tl,i]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]);
  const cv=el('canvas',{role:'img','aria-label':C('Koleksiyonunla büyüyen 3 boyutlu ada','3D island that grows with your collection')}),kutu=el('section',{id:'dAda',class:'dKut hazir','aria-label':C('Koleksiyon adası','Collection island')},cv,
    el('div',{class:'pn'},el('h3',{text:ornek?C('Örnek ada','Sample island'):SEV[k][1]}),el('div',{class:'s',text:ornek?C('Giriş yap, kartlarını ekle; senin adan da böyle büyüsün.','Log in and add your cards to grow your own.'):so?C((so[0]-n)+' kart daha: '+so[1],(so[0]-n)+' more cards: '+so[1]):C('En üst seviyedesin.','You reached the top level.')}),
      ornek||!so?null:el('div',{class:'cu'},el('i',{style:'width:'+Math.max(3,Math.round((n-SEV[k][0])/(so[0]-SEV[k][0])*100))+'%'})),
      ornek?null:el('div',{class:'d'},el('button',{type:'button',class:'sari',onclick:()=>AS&&AS.paylas()},C('Adanı paylaş','Share your island')))));
  if(ornek)area.append(kutu);else area.prepend(kutu);if(AS){AS.kapat();AS=null;}
  three().then(()=>{if(!kutu.isConnected)return;AS=adaSahne(window.THREE,cv,{n,k,set,deg,ust,en,ad:!ornek&&PROFILE&&PROFILE.display_name||''});if(!AS)kutu.remove();}).catch(e=>{console.warn('ada',e);kutu.remove();});}
function adaSahne(T,cv,o){const s=kabuk(T,cv,34);if(!s)return null;const {sc,kam,gl}=s,dar=innerWidth<=760,r=rr(911),gok=new T.Color('#8FD6F5');sc.background=gok;sc.add(new T.HemisphereLight('#fff','#8a8f78',1.9));const gu=new T.DirectionalLight('#fff1d2',2.6);gu.position.set(-8,14,10);sc.add(gu);
  const G=new T.Group();sc.add(G);const S_=.7,R=[2.1,3,4.1,5.2,6.3,7.4][o.k],[c1,c2]=TR_[o.ust]||TR_.Grass,TOP={Fire:['#7c3034','#6e2a30'],Water:['#ffe3a8','#ffd994'],Lightning:['#6650b8','#5b46a8'],Psychic:['#c4efe6','#d9f7f0'],Darkness:['#8a66de','#7d5ad0'],Fighting:['#ffd98a','#f7cb74'],Metal:['#cfd8df','#bcc7cf']}[o.ust]||['#5ecb4a','#54bd42'];
  const L=[],yer=[];for(let x=-11;x<=11;x++)for(let z=-11;z<=11;z++){const d=Math.hypot(x,z)*S_+r()*.6;if(d>R)continue;const h=1+Math.round(Math.pow(1-d/(R+.3),.8)*(3+o.k*1.4)+r());L.push([x*S_,-.35,z*S_,S_,.7,S_,TOP[(r()*2)|0]],[x*S_,-.7-h*S_/2,z*S_,S_,h*S_,S_,['#8a5a34','#7a4e2c','#6b4226'][(r()*3)|0]]);if(d<R-.8)yer.push([x*S_,z*S_,d]);}
  /* kart kaideleri ortada; evler, ağaçlar ve kule çevrede */
  const kart=o.en.map((i,q)=>({i,x:[0,-1.55,1.55][q],z:q?-.1:-.5,o:q?1:1.28}));if(o.k<1)kart.length=0;kart.forEach(q=>L.push([q.x,.14,q.z,1.35*q.o,.28,.9,'#e6dfca'],[q.x,.36,q.z,1.05*q.o,.2,.6,'#c9c2ad']));
  const bos=yer.filter(([x,z])=>!(Math.abs(x)<2.6&&z>-1.3)&&!(Math.abs(x)<1.2&&z>0&&z<R*.5)).sort(()=>r()-.5),al=()=>bos.pop();
  for(let i=0;i<Math.min(o.set,12);i++){const q=al();if(!q)break;const w=.95,h=.7+(i%3)*.35;L.push([q[0],h/2,q[1],w,h,w,['#fff1d6','#ffd9b0','#e9f3ff'][i%3]],[q[0],h+.13,q[1],w+.2,.26,w+.2,c2],[q[0],h+.36,q[1],w*.6,.22,w*.6,c1],[q[0],.24,q[1]+w/2,.26,.48,.05,'#6b3410']);}
  const kt=Math.min(7,Math.floor(Math.log10(Math.max(1,o.deg)/400)*3));if(kt>0){const q=al();if(q){for(let i=0;i<kt;i++)L.push([q[0],.35+i*.7,q[1],1.1-i*.05,.7,1.1-i*.05,i%2?'#FFD23F':'#F2B705']);L.push([q[0],.35+kt*.7,q[1],.34,.6,.34,'#e8402a']);}}
  for(let i=0;i<Math.min(Math.ceil(o.n/5),26);i++){const q=al();if(!q)break;const b=.8+r()*.5;L.push([q[0],.35*b,q[1],.24,.7*b,.24,'#6b4226'],[q[0],1*b,q[1],.95*b,.6*b,.95*b,'#2FAE50',r()],[q[0],1.45*b,q[1],.6*b,.45*b,.6*b,'#4FC24A',r()]);}
  G.add(ag(T,L));
  const su=new T.Mesh(new T.CylinderGeometry(R+5,R+5,.2,40),new T.MeshLambertMaterial({color:'#2FA8EE',transparent:true,opacity:.0}));su.visible=false;G.add(su);
  kart.forEach(q=>{const c=CAT.cards[q.i],w=1.15*q.o,m=new T.Mesh(new T.BoxGeometry(w,w*88/63,.06),[0,0,0,0,1,1].map(x=>new T.MeshBasicMaterial({color:x?'#ffffff':'#f4f1e6'})));m.position.set(q.x,.5+w*88/63/2,q.z);q.m=m;m.material[4].color.set(c1);m.material[5].color.set('#1f8a77');G.add(m);const b=imgLarge(c);kartDoku(T,ORT.adres?ORT.adres(c,true):[px(imgSmall(c),367,82),px(b,400,82),b].filter(u=>/^https?:/.test(u))).then(t=>{if(t){m.material[4].map=t;m.material[4].color.set('#fff');m.material[4].needsUpdate=true;}});});
  const yl=[...new Set(['borsi',...bulunan()])].slice(0,1+o.k*2).map((id,i)=>{const p=new T.Sprite(yaratikMat(T,ID.indexOf(id)));p.scale.setScalar(1.25);G.add(p);return {p,a:i*1.9+.4,r:Math.max(1,R-1.1-(i%3)*.5),h:.12+r()*.1};});
  const bl=[0,1,2,3].map(i=>{const l=[];for(let q=0;q<4;q++)l.push([(q-1.5)*1.1,r()*.4,0,1.4,.7+r()*.5,1.1,'#fff']);const m=ag(T,l,new T.MeshLambertMaterial({color:'#fff',transparent:true,opacity:.9}));m.position.set(-12+i*8,5+i%2*2.4,-9-i);sc.add(m);return m;});
  let a=0,ha=0,tut=null,t=0,sonE=-9;kam.position.set(0,R*.75+2.6,R*2.5+(dar?8.5:5.4));const kaydir=dar?0:R*.42;
  cv.addEventListener('pointerdown',e=>{tut=e.clientX;});cv.addEventListener('pointermove',e=>{if(tut!=null){ha+=(e.clientX-tut)*.007;tut=e.clientX;sonE=t;}});for(const n of ['pointerup','pointerleave','pointercancel'])cv.addEventListener(n,()=>{tut=null;});
  s.kare=dt=>{const d=sakin.matches;if(!d)t+=dt;if(tut==null&&t-sonE>2.5)ha+=(Math.sin(t*.35)*.5-ha)*Math.min(1,dt*.8);a+=(ha-a)*(1-Math.pow(.004,dt));G.rotation.y=a;G.position.y=Math.sin(t*.8)*.12;kam.lookAt(-kaydir,dar?-R*.55:-R*.12,0);
    kart.forEach((q,i)=>{q.m.rotation.y=-a*.6+Math.sin(t*.9+i)*.16;q.m.position.y=.56+.575*q.o*88/63+Math.sin(t*1.5+i)*.05;});
    yl.forEach((y,i)=>{const w=y.a+t*y.h*(i%2?1:-1);y.p.position.set(Math.sin(w)*y.r,.52+Math.abs(Math.sin(t*5+i))*.16,Math.cos(w)*y.r);});bl.forEach((m,i)=>{m.position.x+=d?0:dt*.25;if(m.position.x>17)m.position.x=-17;});};
  s.paylas=async()=>{const c=document.createElement('canvas');c.width=c.height=1080;const g=c.getContext('2d'),kp=kam.position.clone();gl.setPixelRatio(1);gl.setSize(1080,850,false);kam.aspect=1080/850;kam.updateProjectionMatrix();kam.position.set(0,R*.75+2.6,R*2.5+5.6);kam.lookAt(0,R*.02,0);gl.render(sc,kam);g.drawImage(cv,0,0);kam.position.copy(kp);s.boyut();
    try{await document.fonts.load('60px Bungee');}catch(e){}g.fillStyle='#17120F';g.fillRect(0,850,1080,230);g.fillStyle='#FFD23F';g.font='64px Bungee,sans-serif';g.fillText((o.ad?o.ad+' · ':'')+SEV[o.k][1],50,935,980);g.fillStyle='#fff';g.font='700 36px Figtree,sans-serif';g.fillText(C(o.n+' kart, '+o.set+' set','' +o.n+' cards, '+o.set+' sets')+'  ·  kartborsa.com',50,1010,980);
    c.toBlob(async b=>{if(!b)return toast(C('Resim hazırlanamadı','Could not create the image'));const f=new File([b],'kartborsa-adam.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'KartBorsa'});return;}}catch(e){if(e.name==='AbortError')return;}const u=URL.createObjectURL(b),x=el('a',{href:u,download:f.name});document.body.append(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast(C('Ada resmin indirildi','Your island image was downloaded'));},'image/png');};
  s.basla();return s;}

/* ================= 4) SAYFA BAŞLIKLARI ================= */
const BANT={oyun:[5,'#FF9CC7','#3A0B22','#d9f7f0','#1f8f8a',C('Oyunlar','Games'),C('Paket aç, gizli kartı bul, rekorunu kır.','Open packs, find the hidden card, beat your record.')],rehber:[6,'#A6DDF7','#0B2540','#ffffff','#7cc4ee',C('Rehber','Guides'),C('Sahte kart, kart durumu, fiyatlar: hepsi kısa ve açık.','Fakes, condition, prices: short and clear.')],
harita:[7,'#FFB848','#3A1504','#ffe3a2','#d98a36',C('Harita','Map'),C('Yakınındaki dükkânlar ve turnuvalar.','Shops and tournaments near you.')],takas:[2,'#4CC3EE','#04203A','#ffe3a8','#c99a55',C('Takas','Trade'),C('Fazla kartını ver, eksik kartını al.','Give your doubles, get what you miss.')],
al:[0,'#8AD14B','#10300A','#5ecb4a','#8a5a34',C('Kart al','Buy cards'),C('Koleksiyonculardan, aracısız.','Straight from collectors.')],ver:[1,'#FF7A3D','#2A0610','#7c3034','#4a1a22',C('İlan ver','Sell'),C('Kartını seç, fiyatını yaz, yayınla.','Pick your card, set a price, publish.')],
profil:[4,'#33206E','#ffffff','#8a66de','#4a2c8c',C('Hesabım','My account'),C('Koleksiyonun, takip listen ve kendi adan.','Your collection, watchlist and island.')],deste:[3,'#7B4DF0','#ffffff','#6650b8','#3b2b6e',C('Desteler','Decks'),C('Desteni kur, eksik kartını gör.','Build your deck, see what is missing.')]};
const bant=el('section',{id:'dBant',hidden:''});document.querySelector('main').prepend(bant);let bV='';
function bantYaz(v){if(v===bV)return;bV=v;const b=BANT[v];bant.hidden=!b;if(!b)return;bant.style.cssText='--g:'+b[1]+';--y:'+b[2]+';--u:'+b[3]+';--a:'+b[4];const y=yar(b[0],false,'button',{'aria-label':AD[b[0]],onclick:()=>{y.classList.remove('zip');void y.offsetWidth;y.classList.add('zip');}});bant.replaceChildren(el('div',{class:'ic'},el('h2',{text:b[5]}),el('p',{text:b[6]})),y);}

/* ================= 3) YOLDAŞ ================= */
let yol=null,soz=null,yI=8,yX=20,yZ=0,ilkSoz=false;
const secili=()=>{const k=oku('kb_yoldas','borsi');if(k==='yok')return -1;const i=ID.indexOf(k);return i<0||(i<8&&!bulunan().includes(k))?8:i;};
function haber(){const l=[],T=OZET&&CAT&&KUR?pzTaban():[];if(T.length){const a=T.filter(r=>r.v>100&&r.d1>0).sort((x,y)=>y.d1-x.d1).slice(0,5),d=T.filter(r=>r.v>100&&r.d1<0).sort((x,y)=>x.d1-y.d1).slice(0,4),z=x=>x[(Math.random()*x.length)|0],yz=n=>(EN?Math.abs(n).toFixed(1)+'%':'%'+Math.abs(n).toFixed(1).replace('.',','));
    if(a.length){const r=z(a);l.push([C(r.c[0]+' dünden beri '+yz(r.d1)+' yükseldi. Şimdi '+tlx(r.v)+'.',r.c[0]+' is up '+yz(r.d1)+' since yesterday, now '+tlx(r.v)+'.'),r.i]);}if(d.length){const r=z(d);l.push([C(r.c[0]+' '+yz(r.d1)+' düştü. Şimdi '+tlx(r.v)+'.',r.c[0]+' dropped '+yz(r.d1)+', now '+tlx(r.v)+'.'),r.i]);}
    const u=z(T.filter(r=>r.v>40&&r.v<150&&/Illustration|Ultra|Secret|VMAX|Holo/.test(r.c[3]||'')));if(u)l.push([C('Bütçene dost güzel bir kart: '+u.c[0]+', '+tlx(u.v)+'.','A nice card on a budget: '+u.c[0]+', '+tlx(u.v)+'.'),u.i]);}
  const b=bulunan().length;if(b<8)l.push([C('Ana sayfadaki adalarda '+(8-b)+' yaratık daha saklanıyor. Otlara dokun!',(8-b)+' more creatures hide on the islands. Tap the grass!'),null]);l.push([C('Piyasa sayfasında fiyatlardan yapılmış bir şehir var.','There is a city made of prices on the Market page.'),'sehir']);return l;}
let sonH=-1;
function konus(){const l=haber();let i;do{i=(Math.random()*l.length)|0;}while(l.length>1&&i===sonH);sonH=i;const [m,k]=l[i];soz.hidden=false;soz.replaceChildren(el('b',{text:AD[yI]}),el('span',{text:m}),el('div',{class:'d'},k!=null?el('button',{type:'button',class:'y',onclick:()=>{kapa();if(k==='sehir')go('piyasa');else openCard(k);}},k==='sehir'?C('Şehre git','Go to city'):C('Karta bak','View card')):null,el('button',{type:'button',onclick:konus},C('Başka?','More')),el('button',{type:'button',onclick:degis},C('Değiştir','Change'))));yerles();}
function degis(){const b=bulunan();soz.replaceChildren(el('b',{text:C('Yoldaşını seç','Pick your buddy')}),el('span',{text:b.length===8?C('Hepsini buldun! Borsi artık altın.','You found them all! Borsi is golden now.'):C('Adalarda buldukların burada açılır.','Creatures you find on the islands unlock here.')}),
    el('div',{class:'sec'},...[8,0,1,2,3,4,5,6,7].map(i=>{const v=i===8||b.includes(ID[i]);return el('button',Object.assign({type:'button','aria-pressed':String(i===yI),'aria-label':v?AD[i]:C('Henüz bulunmadı','Not found yet'),onclick:()=>{yazL('kb_yoldas',ID[i]);yoldasKur();zipla();}},v?{}:{disabled:''}),yar(i));})),
    el('div',{class:'d'},el('button',{type:'button',onclick:kapa},C('Tamam','Done')),el('button',{type:'button',onclick:()=>{yazL('kb_yoldas','yok');kapa();yoldasKur();toast(C('Yoldaş gizlendi. Geri çağırmak için ana sayfadaki yaratık defterine dokun.','Buddy hidden. Tap the creature notebook on the home page to bring it back.'));}},C('Gizle','Hide'))));}
const kapa=()=>{soz.hidden=true;},zipla=()=>{yol.classList.remove('yur','zip');void yol.offsetWidth;yol.classList.add('zip');setTimeout(()=>yol.classList.remove('zip'),700);};
const yerles=()=>{const w=soz.offsetWidth;soz.style.left=Math.max(12,Math.min(innerWidth-w-12,yX))+'px';};
function yoldasKur(){yI=secili();if(!yol){soz=el('div',{id:'dSoz',hidden:'',role:'status'});yol=el('div',{id:'dYol',class:'sak'});document.body.append(yol,soz);yol.style.transform='translateX(20px)';
    document.addEventListener('pointerdown',e=>{if(!soz.hidden&&!soz.contains(e.target)&&!yol.contains(e.target))kapa();});document.addEventListener('keydown',e=>{if(e.key==='Escape')kapa();});
    addEventListener('scroll',()=>{if(!yZ)yZ=setTimeout(()=>{yZ=0;gorun();},180);},{passive:true});setInterval(gez,5200);}
  if(yI<0){gorun();return;}yol.classList.toggle('altin',yI===8&&bulunan().length===8);yol.replaceChildren(yar(yI,true,'button',{'aria-label':AD[yI]+C(': konuş',': talk'),onclick:()=>{zipla();kapa();if(window.kbBorsi)window.kbBorsi.ac();else konus();}}));gorun();}
let zorla=false; /* Borsi panelinden seçici açıldıysa sahne üstünde de dursun */
function gorun(){if(!yol)return;const v=(document.querySelector('.view.on')||{}).id,sah=[...document.querySelectorAll('#adaSahne,#dSehir,#uHar,#uAlbum:not(.kapali)')].find(x=>x.offsetHeight),ust=sah&&sah.getBoundingClientRect().bottom>innerHeight*(innerWidth<=760||sah.id==='adaSahne'?.45:.8);if(soz.hidden)zorla=false;const s=yI<0||ust&&!zorla||v==='v-yonetim'||document.getElementById('modal').classList.contains('on')||(t=>!!t&&t.style.display!=='none')(document.getElementById('topluBar'));yol.classList.toggle('sak',s);if(s)kapa();}
function gez(){gorun();if(!yol||yI<0||yol.classList.contains('sak')||!soz.hidden||document.hidden||sakin.matches)return;if(!ilkSoz&&!oku('kb_yol_ilk','')){ilkSoz=true;yazL('kb_yol_ilk','1');soz.hidden=false;soz.replaceChildren(el('b',{text:AD[yI]}),el('span',{text:C('Selam! Bana dokun, kartlar ve site hakkında ne istersen sor.','Hi! Tap me and ask anything about cards or the site.')}));yerles();setTimeout(kapa,5000);return;}
  if(Math.random()<.35)return;const sn=Math.min(520,innerWidth-(innerWidth<760?80:110)),x=12+Math.random()*sn,d=Math.abs(x-yX);if(d<30)return;yol.classList.toggle('sol',x<yX);yol.style.transitionDuration=(d/46)+'s,.25s';yol.classList.add('yur');yol.style.transform='translateX('+x+'px)';yX=x;clearTimeout(yol._t);yol._t=setTimeout(()=>yol.classList.remove('yur'),d/46*1000);}
/* gizlenen yoldaşı geri çağırma: ana sayfadaki "Yaratık defteri" kutusu */
document.addEventListener('click',e=>{const n=e.target.closest&&e.target.closest('#adaSahne .adN');if(!n)return;if(yI<0){yazL('kb_yoldas','borsi');yoldasKur();}yol.classList.remove('sak');soz.hidden=false;degis();yerles();});

/* ---------- bağlama ---------- */
const suan=()=>((document.querySelector('.view.on')||{}).id||'').slice(2);
function yenile(){const v=suan();bantYaz(v);if(v==='piyasa')sehirAc();else if(S||document.getElementById('dSehir'))sehirKapat();gorun();}
for(const f of ['go','dilDegistir']){const o=window[f];window[f]=function(){const r=o.apply(this,arguments);try{kapa();setTimeout(yenile,0);}catch(e){}return r;};}
const _dp=window.drawPiyasa;window.drawPiyasa=function(){const r=_dp.apply(this,arguments);setTimeout(()=>{if(suan()==='piyasa')sehirAc();},0);return r;};
const _dc=window.drawColl;window.drawColl=function(area){const r=_dc.apply(this,arguments);try{adaCiz(area);}catch(e){console.warn('ada',e);}return r;};
const _af=window.authForm;if(typeof _af==='function')window.authForm=function(area){const r=_af.apply(this,arguments);try{adaCiz(area,true);}catch(e){console.warn('ada',e);}return r;};
yoldasKur();yenile();setInterval(()=>{if(suan()!==bV)yenile();},1500);
Object.assign(ORT,{three,ag,kabuk,kartDoku,yaratikMat,yar,rr,C,EN,SUR,TR_,sakin,dokun,suan,bant});window.kbDunya={sehir:()=>S,ada:()=>AS,yenile,konus,degis:()=>{zorla=true;if(yI<0){yazL('kb_yoldas','borsi');yoldasKur();}yol.classList.remove('sak');soz.hidden=false;degis();yerles();},ortak:ORT};
document.dispatchEvent(new Event('kbDunyaHazir'));
})();
