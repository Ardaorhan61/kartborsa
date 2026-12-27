/* ===== 21 Aralık 2026: Paket açma (Pokémon TCG Pocket tarzı) + Sanal albüm =====
   index.html sonunda oyunlar.js'ten SONRA yüklenir. oyunlar.js'teki booster sekmesi window.kbPaket.ciz(alan) ile buraya devreder.
   Akış: paket seç (kaydırmalı paket şeridi) → tam ekran sahne → paketin üstünü parmakla kaydırarak yırt → kartlar tek tek
   (kaydır / dokun), nadir kartlar kapalı gelir, dokununca parlayarak açılır → özet ekranı (YENİ etiketleri, paketin değeri).
   - 26 Aralık 2026: 3B sahne (folyo paket, gerçek yırtılma, holo kartlar). Kart düzeni ve oranlar oyunlar.js haneler() + ORAN.
   - Kart seçimi oyunlar.js'teki paketAc() ile (yaklaşık oranlar). Çok nadir "Tanrı paketi": bütün kartlar nadir.
   - Günün hediye paketi: günde bir kez, nadir hanesi en az ultra nadir.
   - Sanal albüm: açılan kartlar bu cihazda saklanır (localStorage kb_sanal). Her paket o sete 5 ⭐ paket puanı verir; puanla eksik kart alınır.
   - Sesler Web Audio ile üretilir (dosya yok), kapatılabilir (kb_ses). Telefonda titreşim (destekleyen cihazlarda).
   Sunucuya hiçbir şey gönderilmez. */
(function(){
'use strict';
if(typeof CAT==='undefined'||typeof el!=='function')return;
const O=()=>window.kbOyunlar||{};
/* 26 Aralık 2026: 3B sahne (kb-paket3b.js, kendi hafif WebGL2 motorumuz). Yalnız paket açılınca yüklenir; WebGL yoksa ya da hareket azaltma açıksa alttaki 2B sahne çalışır. */
const SURUM=(()=>{try{return new URL(document.currentScript.src).search;}catch(e){return '';}})();
const masaEl=(h,uyum)=>{const d=el('div',{class:'pkMasa','aria-hidden':'true'});d.style.setProperty('--h',(h+(uyum?180:205))%360);
  d.innerHTML='<svg viewBox="0 0 600 600"><g fill="none" stroke="currentColor"><circle cx="300" cy="300" r="280" stroke-width="3"/><circle cx="300" cy="300" r="267" stroke-width="1.3"/><circle cx="300" cy="300" r="172" stroke-width="3.5"/><circle cx="300" cy="300" r="163" stroke-width="9" stroke-dasharray="1.4 12.82"/></g><path id="pkYol" d="M300 86a214 214 0 1 1-.1 0" fill="none"/><text font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="36" fill="currentColor" textLength="1330"><textPath href="#pkYol">KARTBORSA  ◆  KARTBORSA  ◆  KARTBORSA  ◆ </textPath></text></svg>';return d;};
let UCM=null;const ucModul=()=>UCM||(UCM=import('/kb-paket3b.js'+SURUM).then(m=>m.destek()?m:null).catch(e=>{console.warn('3B paket',e);return null;}));
const resimBekle=(urller,sure)=>new Promise(ok=>{let n=0,bitti=false;const b=v=>{if(!bitti){bitti=true;ok(v);}};setTimeout(()=>b(null),sure);const l=urller.filter(Boolean);
  const dene=()=>{if(n>=l.length)return b(null);const im=new Image();im.crossOrigin='anonymous';im.onload=()=>b(im);im.onerror=()=>{n++;dene();};im.src=l[n];};dene();});
let KIRISIK=null;const kirisik=()=>KIRISIK||(KIRISIK=resimBekle(['/img/paket-kirisik.webp'],4000));
/* 28 Aralık 2026: şeritteki paketlere folyo kırışık-ışık katmanı. 3B sahnenin kırışık (normal) haritasından tarayıcıda bir kez hesaplanır
   (200×351 piksel, birkaç ms) → CSS değişkeni --pkFolyo. Ek dosya yok. */
let FOLYO=null;
function folyoHazirla(){if(FOLYO)return FOLYO;FOLYO=kirisik().then(im=>{if(!im)return;const W=200,H=351,c=document.createElement('canvas');c.width=W;c.height=H;
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H),p=d.data,ln=Math.hypot(.45,.55,.7),lx=-.45/ln,ly=.55/ln,lz=.7/ln;
    for(let y=0;y<H;y++){const v=(y+.5)/H,ust=.10*Math.exp(-v/.06)+.10*Math.exp(-(1-v)/.06),sv=.6+.4*Math.sin(v*9);
      for(let x=0;x<W;x++){const i=(y*W+x)*4,nx=p[i]/127.5-1,ny=p[i+1]/127.5-1,nz=p[i+2]/127.5-1,n=Math.hypot(nx,ny,nz)||1,u=(x+.5)/W*2-1,au=Math.abs(u),a=(u+.42)/.1,b=(u-.55)/.06;
        let q=.5+((nx*lx+ny*ly+nz*lz)/n-lz)*1.6-.16*au*au*au+.05*(1-au*au)+.1*Math.exp(-a*a)*sv+.06*Math.exp(-b*b)-ust;q=q<0?0:q>1?1:q;p[i]=p[i+1]=p[i+2]=q*255;p[i+3]=255;}}
    g.putImageData(d,0,0);return new Promise(ok=>c.toBlob(b=>{if(b)document.documentElement.style.setProperty('--pkFolyo','url('+URL.createObjectURL(b)+')');ok();},'image/webp',.86));}).catch(()=>{});return FOLYO;}
const tohumla=t=>{let h=7;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)>>>0;return h;};
/* 27 Aralık 2026: gerçek paket fotoğrafları (paket-resim.json: set → TCGplayer ürün no, [beyaz kenar kırpma ‰]). Resim TCGplayer'dan gelir; bulunamayan sette eski tasarım görünür. */
let PRES={},PRES_P=null;
const paketResimleri=()=>PRES_P||(PRES_P=fetch('/paket-resim.json'+SURUM).then(r=>r.ok?r.json():{}).then(x=>{PRES=x&&typeof x==='object'?x:{};}).catch(()=>{PRES_P=null;}));
function paketFoto(si){const v=PRES[CAT.sets[si][0]];if(!v)return null;const id=+(Array.isArray(v)?v[0]:v);if(!id)return null;return {k:'https://tcgplayer-cdn.tcgplayer.com/product/'+id,kirp:Array.isArray(v)?v.slice(1):[0,0,0,0]};}
const FOTO_IM=new Map();   /* 3B kapak için büyük fotoğraf; seçilen paket önden indirilir */
function fotoIndir(si){const f=paketFoto(si);if(!f)return Promise.resolve(null);if(FOTO_IM.has(f.k))return FOTO_IM.get(f.k);
  /* 27 Aralık 2026: büyük fotoğraf 1,8 sn içinde gelmezse 400 px fotoğrafla açılır. ?kb=c adresleri YALNIZ burada (crossOrigin ile) kullanılır:
     TCGplayer CORS başlığını istek başına veriyor; şeritteki CORS'suz ?kb=2 kopyası önbellekten gelince crossOrigin'li istek hemen hata verir. */
  const p=new Promise(ok=>{let bitti=false,kucuk=null;const son=im=>{if(!bitti){bitti=true;ok(im);}};
      const kP=resimBekle([f.k+'_400w.jpg?kb=c'],6000).then(im=>{kucuk=im;return im;});
      resimBekle([f.k+'_in_1000x1000.jpg?kb=c'],6000).then(im=>{if(im)son(im);else kP.then(son);});
      setTimeout(()=>{if(kucuk)son(kucuk);else kP.then(im=>{if(im)son(im);});},1800);})
    .then(im=>{if(!im){FOTO_IM.delete(f.k);return null;}return (im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(()=>im);});
  FOTO_IM.set(f.k,p);if(FOTO_IM.size>10)FOTO_IM.delete(FOTO_IM.keys().next().value);return p;}
/* paketin baskın rengi: masa ve kırpıntılar paketle uyumlu olsun */
function fotoTon(im){try{const c=document.createElement('canvas');c.width=24;c.height=44;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,24,44);const d=g.getImageData(0,0,24,44).data,k=new Float32Array(24);
  for(let i=0;i<d.length;i+=4){const r=d[i],e=d[i+1],b=d[i+2],M=Math.max(r,e,b),m=Math.min(r,e,b),f=M-m;if(f<30)continue;let h=M===r?((e-b)/f)%6:M===e?(b-r)/f+2:(r-e)/f+4;h=(h*60+360)%360;k[h/15|0]+=f*f/255;}
  let en=0;for(let i=1;i<24;i++)if(k[i]>k[en])en=i;return k[en]?en*15+7:220;}catch(e){return 220;}}
/* şeritte ve 2B sahnede paket fotoğrafı: kırpma bilgisi yüzde olarak uygulanır */
function gercekPaket(p,si,buyuk){const f=paketFoto(si);if(!f)return false;const [l,t,r,b]=f.kirp.map(x=>x/1000),w=1/(1-l-r),h=1/(1-t-b);
  const im=el('img',{class:'pkGercek',alt:'',draggable:'false',loading:buyuk?'eager':'lazy',decoding:'async',src:f.k+(buyuk?'_in_1000x1000.jpg?kb=2':'_400w.jpg?kb=2'),style:`width:${w*100}%;height:${h*100}%;left:${-l*w*100}%;top:${-t*h*100}%`});
  const kap=el('div',{class:'pkGKap'},im);im.addEventListener('load',()=>p.classList.add('gercek'));im.addEventListener('error',()=>kap.remove());p.append(kap);return true;}
function kapakBilgi(si,logo,tanri){const s=CAT.sets[si];return {hue:setHue(s),ad:String(s[1]).replace(/\s*\(.*\)$/,''),logo,dil:s[7]==='ja'?'JP':'EN',sayi:O().paketBoy(si)+(document.documentElement.lang==='en'?' cards':' kart'),tohum:tohumla(s[0]),tanri};}
const AZ=matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- stil ---------- */
const css=`
.pkSerit{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:18px 6px 22px;margin:0 -6px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
.pkSerit>button{flex:0 0 auto;scroll-snap-align:center;border:0;background:none;padding:0;cursor:pointer;color:inherit;font:inherit;display:flex;flex-direction:column;align-items:center;gap:8px;width:134px;transition:transform .25s}
.pkSerit>button .pkPak{width:126px}
.pkSerit>button.on{transform:translateY(-8px) scale(1.06)}
.pkSerit>button.on .pkPak{box-shadow:0 0 0 3px var(--accent),0 14px 30px rgba(0,0,0,.45)}
.pkSerit>button span{font-size:12px;line-height:1.25;text-align:center;max-width:134px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pkPak.foto{background:none;box-shadow:none!important;overflow:visible}.pkPak.foto .pkYuz{display:none}
.pkRenk,.pkIsik{position:absolute;inset:0;width:100%;height:100%;-webkit-mask:url(/img/paket-maske.webp) center/100% 100% no-repeat;mask:url(/img/paket-maske.webp) center/100% 100% no-repeat}
.pkRenk{background:linear-gradient(165deg,hsl(var(--h) 84% 56%),hsl(calc(var(--h) + 38) 74% 43%) 45%,hsl(calc(var(--h) - 20) 76% 22%))}.pkIsik{object-fit:fill}
.pkLogo3{position:absolute;left:12%;top:32%;width:76%;height:23%;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
.pkAd3{position:absolute;left:10%;right:10%;bottom:15%;text-align:center;font:800 9px/1.15 "Bricolage Grotesque",Figtree,sans-serif;color:#fff;text-shadow:0 1px 3px #000}
.pkGKap{position:absolute;inset:0;overflow:hidden;border-radius:4px;opacity:0;transition:opacity .25s}.gercek>.pkGKap{opacity:1}
.pkGercek{position:absolute;max-width:none!important;display:block;-webkit-user-drag:none;pointer-events:none}
.pkPak.gercek .pkRenk,.pkPak.gercek .pkIsik,.pkPak.gercek .pkLogo3,.pkPak.gercek .pkAd3,.gercek>.pkYuz{visibility:hidden}
.pkPak.foto.gercek{box-shadow:0 12px 22px -8px rgba(0,0,0,.65)!important}
.pkGKap::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,255,255,.16),transparent 18%,transparent 78%,rgba(0,0,0,.22))}
.pkSerit{padding-top:30px!important;padding-left:12px!important}
.pkSerit>button.on .pkPak.foto{outline:3px solid var(--accent);outline-offset:3px;border-radius:6px}
.pkSerit>button .pkCikti{position:absolute;top:2px;right:-6px;z-index:3;background:#ff3d6e;color:#fff;font-weight:800;font-size:10px;line-height:1;padding:4px 6px;border-radius:999px;max-width:none}
.pk3b{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:0;pointer-events:none}
.pkSahne.uc{background:#05070d}.pkSahne.uc>*:not(.pk3b){position:relative;z-index:1}.pkSahne.uc .sr{position:absolute}
.pkSahne.uc.ozet .pk3b{opacity:0}
.pkMasa{position:absolute!important;inset:0;z-index:0!important;overflow:hidden;pointer-events:none;background:radial-gradient(circle at 46% 40%,hsl(var(--h) 24% 25%),hsl(var(--h) 26% 14%) 48%,hsl(var(--h) 30% 6%) 100%)}
.pkMasa svg{position:absolute;left:50%;top:50%;width:min(150vmin,1150px);height:min(150vmin,1150px);transform:translate(-50%,-50%);opacity:.13;color:hsl(var(--h) 40% 75%)}
.pkSahne.uc.ozet .pkMasa{opacity:.45}
.pkAcik body>*:not(.pkSahne):not(.toast):not(#toast){visibility:hidden!important}
.pkSahne.uc .pkOrta{padding:0 0 4px;gap:6px}
.pk3Alan{flex:1;width:100%;min-height:0;touch-action:none;cursor:grab;position:relative;outline:none;-webkit-user-select:none;user-select:none}.pk3Alan:active{cursor:grabbing}
.pk3Alan:focus,.pk3Alan:focus-visible{outline:none!important;box-shadow:none!important}
.pkSahne.uc.ozet .pkOrta{padding:6px 16px}
.pkSahne.uc .pkBilgi,.pkSahne.uc .pkAlt{text-shadow:0 2px 8px rgba(0,0,0,.8)}.pkSahne.uc .pkFiy{background:rgba(0,0,0,.45)}
.pk3El{position:absolute;pointer-events:none;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,#fff);opacity:0;animation:pk3El 2s ease-in-out infinite}
.pk3El::after{content:"";position:absolute;right:-9px;top:-8px;width:19px;height:19px;border-radius:50%;background:radial-gradient(circle,#fff 0 35%,rgba(255,255,255,.25) 40%);box-shadow:0 0 14px #fff}
@keyframes pk3El{0%{clip-path:inset(-20px 100% -20px 0);opacity:0}12%{opacity:.95}78%{clip-path:inset(-20px -20px -20px 0);opacity:.95}100%{clip-path:inset(-20px -20px -20px 0);opacity:0}}
.pkYuk{position:absolute;inset:0;display:grid;place-items:center;color:rgba(255,255,255,.75)}
.pkOran td:last-child{font-weight:700}
@media (max-height:560px){.pkSahne.uc .pkBilgi{min-height:44px}}
.pkPak{position:relative;aspect-ratio:5/8.78;border-radius:10px;--h:210;user-select:none;-webkit-user-select:none;box-shadow:0 10px 24px rgba(0,0,0,.4)}
.pkYuz{position:absolute;inset:0;border-radius:inherit;overflow:hidden;
  background:linear-gradient(160deg,hsl(var(--h) 85% 62%) 0%,hsl(calc(var(--h) + 35) 75% 42%) 45%,hsl(calc(var(--h) - 25) 80% 24%) 100%);
  -webkit-mask:linear-gradient(#000,#000) center/100% calc(100% - 14px) no-repeat,conic-gradient(from -45deg at 50% 100%,#000 90deg,#0000 0) 0 0/8px 7px repeat-x,conic-gradient(from 135deg at 50% 0,#000 90deg,#0000 0) 0 100%/8px 7px repeat-x;
  mask:linear-gradient(#000,#000) center/100% calc(100% - 14px) no-repeat,conic-gradient(from -45deg at 50% 100%,#000 90deg,#0000 0) 0 0/8px 7px repeat-x,conic-gradient(from 135deg at 50% 0,#000 90deg,#0000 0) 0 100%/8px 7px repeat-x}
.pkYuz::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.0) 0 14px,rgba(255,255,255,.07) 14px 15px),radial-gradient(circle at 50% 58%,rgba(255,255,255,.35),transparent 55%)}
.pkYuz::after{content:"";position:absolute;inset:-40%;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);transform:translateX(-60%);animation:pkParla 3.4s ease-in-out infinite}
@keyframes pkParla{0%,55%{transform:translateX(-60%)}100%{transform:translateX(60%)}}
.pkYuz .lg{position:absolute;left:8%;right:8%;top:30%;height:30%;display:grid;place-items:center}
.pkYuz .lg img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}
.pkYuz .lg b{color:#fff;font-weight:800;font-size:15px;line-height:1.15;text-align:center;text-shadow:0 2px 6px rgba(0,0,0,.5)}
.pkYuz .mk{position:absolute;left:0;right:0;top:9%;text-align:center;color:rgba(255,255,255,.92);font-weight:800;font-size:10px;line-height:1;letter-spacing:.18em;text-transform:uppercase}
.pkYuz .ad{position:absolute;left:6%;right:6%;bottom:13%;text-align:center;color:#fff;font-weight:700;font-size:11px;line-height:1.2;text-shadow:0 1px 4px rgba(0,0,0,.6)}
.pkYuz .sy{position:absolute;right:7%;bottom:5.5%;color:rgba(255,255,255,.85);font-weight:700;font-size:9px;line-height:1}
.pkYuz .dl{position:absolute;left:7%;bottom:5.5%;color:rgba(255,255,255,.85);font-weight:700;font-size:9px;line-height:1}
.pkPak.buyuk{width:min(280px,64vw,calc((100dvh - 250px)*.61))}
.pkPak.buyuk .mk{font-size:13px}.pkPak.buyuk .ad{font-size:15px}.pkPak.buyuk .sy,.pkPak.buyuk .dl{font-size:12px}
.pkPak .pkUst,.pkPak .pkGovde{position:absolute;inset:0;border-radius:inherit}
.pkPak .pkUst{clip-path:inset(0 0 83% 0);transition:transform .7s cubic-bezier(.3,.6,.3,1),opacity .7s}
.pkPak .pkGovde{clip-path:inset(17% 0 0 0);transition:transform .6s cubic-bezier(.5,0,.6,1),opacity .6s}
.pkPak.yirtildi .pkUst{transform:translate(70%,-140%) rotate(28deg);opacity:0}
.pkPak.bosalt .pkGovde{transform:translateY(55%) scale(.96);opacity:0}
.pkPak.bosalt{box-shadow:none}
.pkKesik{position:absolute;top:17%;height:4px;margin-top:-2px;left:0;width:0;border-radius:4px;background:#fff;box-shadow:0 0 10px #fff,0 0 22px #ffe27a;pointer-events:none;z-index:3}
.pkKesik.geri{transition:width .3s,left .3s}
.pkCizgi{position:absolute;top:17%;left:4%;right:4%;border-top:2px dashed rgba(255,255,255,.75);pointer-events:none;z-index:2;animation:pkNabiz 1.4s ease-in-out infinite}
@keyframes pkNabiz{50%{opacity:.35}}
.pkEl{position:absolute;top:calc(17% - 6px);left:6%;font-size:30px;pointer-events:none;z-index:4;animation:pkEl 1.8s ease-in-out infinite;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}
@keyframes pkEl{0%{transform:translateX(0);opacity:0}15%{opacity:1}75%{opacity:1}100%{transform:translateX(min(200px,48vw));opacity:0}}
.pkPak.titret{animation:pkTitret .4s}
@keyframes pkTitret{25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}
.pkPak.tanri .pkYuz{background:linear-gradient(135deg,#ff5f6d,#ffc371,#47e891,#3fa7ff,#c86bff,#ff5f6d);background-size:300% 300%;animation:pkGokkusagi 2.5s linear infinite}
@keyframes pkGokkusagi{to{background-position:300% 0}}

.pkSahne{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;color:#fff;--h:210;
  background:radial-gradient(ellipse at 50% 40%,hsl(var(--h) 55% 26%) 0%,hsl(var(--h) 60% 10%) 60%,#05060c 100%);overscroll-behavior:contain;animation:pkGir .25s ease-out}
@keyframes pkGir{from{opacity:0}}
.pkSahne button{font:inherit;color:inherit}
.pkBar{display:flex;align-items:center;gap:8px;padding:max(10px,env(safe-area-inset-top)) 12px 6px}
.pkBar .ttl{flex:1;min-width:0;text-align:center;font-weight:700;font-size:15px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pkBar button{border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);border-radius:999px;min-width:42px;height:42px;padding:0 14px;cursor:pointer;font-weight:700}
.pkBar button:hover{background:rgba(255,255,255,.16)}
.pkOrta{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:6px 14px;position:relative}
.pkAlt{text-align:center;padding:6px 14px max(16px,env(safe-area-inset-bottom));font-size:14px;color:rgba(255,255,255,.8);min-height:44px}
.pkAlt .btn{margin:4px}
.pkSahne .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.pkYirtAlan{touch-action:none;cursor:grab;position:relative}
.pkYirtAlan:active{cursor:grabbing}
.pkYirtAlan:focus,.pkDeste:focus{outline:none}.pkYirtAlan:focus-visible,.pkDeste:focus-visible{outline:2px dashed rgba(255,255,255,.6);outline-offset:8px;border-radius:12px}
.pkOto{background:none;border:0;color:rgba(255,255,255,.75);text-decoration:underline;cursor:pointer;font-size:14px;padding:6px}

.pkDeste{position:relative;width:var(--kw);aspect-ratio:63/88;touch-action:none;--kw:min(300px,70vw,calc((100dvh - 280px)*.716))}
.pkK{position:absolute;inset:0;perspective:1200px;transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .35s;will-change:transform}
.pkK.giris{transform:translateY(40%) scale(.85)!important;opacity:0}
.pkK.ucus{transition:transform .38s cubic-bezier(.4,0,.8,.4),opacity .38s;opacity:0}
.pkK.surukle{transition:none}
.pkIc{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,1.3,.5,1);transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))}
.pkK.kapali .pkIc{transform:rotateY(180deg)}
.pkOn,.pkArka{position:absolute;inset:0;border-radius:4.5%/3.3%;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 18px 40px rgba(0,0,0,.55)}
.pkOn{background:#1c2133}
.pkOn>img{width:100%;height:100%;object-fit:cover;display:block;-webkit-user-drag:none;pointer-events:none}
.pkOn .yok{position:absolute;inset:0;display:grid;place-items:center;padding:14px;text-align:center;font-weight:700;font-size:16px;line-height:1.3}
.pkArka{transform:rotateY(180deg);display:grid;place-items:center;background:radial-gradient(circle at 50% 50%,#ffd54a 0 17%,#1b2452 18% 100%);border:6px solid #ffcb3d}
.pkArka img{width:44%;opacity:.95}
.pkPar{position:absolute;inset:0;pointer-events:none;mix-blend-mode:color-dodge;opacity:0;
  background:linear-gradient(115deg,transparent calc(var(--mx,50%) - 30%),rgba(255,255,255,.65) var(--mx,50%),transparent calc(var(--mx,50%) + 30%))}
.pkK.t2 .pkPar,.pkK.ters .pkPar{opacity:.55}
.pkK.t3 .pkPar,.pkK.t4 .pkPar,.pkK.t5 .pkPar{opacity:.8;
  background:linear-gradient(115deg,transparent calc(var(--mx,50%) - 35%),hsla(0,100%,70%,.5) calc(var(--mx,50%) - 18%),hsla(60,100%,70%,.55) calc(var(--mx,50%) - 6%),hsla(160,100%,70%,.55) var(--mx,50%),hsla(220,100%,72%,.55) calc(var(--mx,50%) + 8%),hsla(290,100%,72%,.5) calc(var(--mx,50%) + 18%),transparent calc(var(--mx,50%) + 35%))}
.pkK.oto .pkPar{animation:pkPar 2.8s ease-in-out infinite}
@keyframes pkPar{0%{--mx:-20%}100%{--mx:120%}}
@property --mx{syntax:'<percentage>';inherits:true;initial-value:50%}
.pkK.aura::before{content:"";position:absolute;inset:-14px;border-radius:18px;filter:blur(16px);opacity:.95;animation:pkAura 1.1s ease-in-out infinite alternate;z-index:-1}
.pkK.aura.t3::before{background:#b07bff}
.pkK.aura.t4::before{background:#ffcf40}
.pkK.aura.t5::before{background:conic-gradient(#ff5f6d,#ffc371,#47e891,#3fa7ff,#c86bff,#ff5f6d)}
@keyframes pkAura{from{transform:scale(.97);opacity:.6}to{transform:scale(1.04);opacity:1}}
.pkK.aura .pkIc{animation:pkSalla 1.6s ease-in-out infinite}
@keyframes pkSalla{0%,100%{transform:rotateY(180deg) rotateZ(0)}25%{transform:rotateY(180deg) rotateZ(-1.5deg)}75%{transform:rotateY(180deg) rotateZ(1.5deg)}}
.pkFlas{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,0) 70%);animation:pkFlas .7s ease-out forwards;z-index:20}
@keyframes pkFlas{from{opacity:1}to{opacity:0}}
.pkBilgi{text-align:center;min-height:62px;max-width:min(420px,92vw)}
.pkBilgi .ad{color:#fff;font-weight:800;font-size:19px;line-height:1.25}
.pkBilgi .alt{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:6px;font-size:14px}
.pkNad{letter-spacing:1px;font-weight:800}
.pkNad.t0{color:#cfd6e4}.pkNad.t1{color:#cfd6e4}.pkNad.t2{color:#7ad3ff}.pkNad.t3{color:#d1a6ff}.pkNad.t4{color:#ffd54a}.pkNad.t5{background:linear-gradient(90deg,#ff7a85,#ffd36e,#5bf0a0,#62b6ff,#d48bff);-webkit-background-clip:text;background-clip:text;color:transparent}
.pkFiy{background:rgba(255,255,255,.12);border-radius:999px;padding:2px 10px;font-weight:800}
.pkYeni{background:#ff3d6e;color:#fff;border-radius:6px;padding:1px 7px;font-weight:800;font-size:11px;line-height:1.5;letter-spacing:.06em}
.pkEtk{background:rgba(122,211,255,.2);color:#a8e3ff;border-radius:6px;padding:1px 7px;font-size:12px;font-weight:700}
.pkSay{font-weight:800}

.pkSon{width:min(760px,100%);max-height:100%;overflow:auto;text-align:center;padding:4px 2px 10px}
.pkSon h2{margin:0 0 4px;font-size:24px;color:#fff}
.pkSon .top{font-weight:800;font-size:30px;line-height:1.2;margin:2px 0}
.pkSonGrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:14px auto;max-width:640px}
.pkSonGrid.az{max-width:360px}
@media(max-width:520px){.pkSonGrid{gap:6px}}
@media(min-width:700px) and (max-height:860px){.pkSonGrid{max-width:430px;margin:8px auto}.pkSon h2{font-size:19px}.pkSon .top{font-size:24px}}
.pkMini{position:relative;cursor:pointer;border:0;padding:0;background:none;animation:pkPop .45s cubic-bezier(.3,1.5,.5,1) backwards;border-radius:6px}
.pkMini img,.pkMini .yok{width:100%;aspect-ratio:63/88;object-fit:cover;border-radius:6px;display:block;background:#1c2133}
.pkMini .yok{display:grid;place-items:center;font-size:10px;padding:4px}
.pkMini .f{display:block;font-weight:700;font-size:11px;line-height:1.3;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pkMini .pkYeni{position:absolute;top:-6px;right:-4px;font-size:9px;padding:0 5px}
.pkMini.t3 img,.pkMini.t3 .yok{box-shadow:0 0 0 2px #c38bff,0 0 14px #b07bff}
.pkMini.t4 img,.pkMini.t4 .yok{box-shadow:0 0 0 2px #ffcb3d,0 0 16px #ffcf40}
.pkMini.t5 img,.pkMini.t5 .yok{box-shadow:0 0 0 2px #fff,0 0 18px #ff8bd8}
@keyframes pkPop{from{transform:scale(.4) translateY(20px);opacity:0}}
.pkYildiz{display:inline-flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:8px 14px;margin:4px 0 8px;text-align:left}
.pkYildiz img{width:40px;border-radius:4px}
.pkTanri{display:inline-block;font-weight:900;font-size:20px;line-height:1.2;padding:6px 16px;border-radius:999px;margin-bottom:8px;background:linear-gradient(90deg,#ff5f6d,#ffc371,#47e891,#3fa7ff,#c86bff);color:#111;animation:pkPop .6s backwards}
.pkDug{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.pkDug .btn{min-height:44px}
.pkSahne .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.3)}

.pkSecKart .ust{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.pkDil{display:flex;gap:6px}
.pkDil button{border:1px solid var(--line);background:var(--panel2);color:inherit;border-radius:999px;padding:6px 12px;font-weight:600;font-size:13px;line-height:1.2;cursor:pointer}
.pkDil button.on{background:var(--accent);border-color:var(--accent);color:#111}
.pkSecBilgi{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:4px 0 12px}
.pkSecBilgi .bar{flex:1 1 180px;height:10px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);overflow:hidden}
.pkSecBilgi .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),#7ad3ff);border-radius:inherit}
.pkAcDug{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.pkAcDug .btn{font-size:17px;padding:12px 22px;min-height:48px}
.pkHediye{background:linear-gradient(90deg,#ff5f6d,#ffc371)!important;color:#1a1a1a!important;border:0!important}
.pkOran{margin-top:12px;font-size:13px}
.pkOran table{border-collapse:collapse;margin-top:6px}
.pkOran td{padding:3px 10px 3px 0}

.alGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:12px}
@media(max-width:520px){.alGrid{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}}
.alK{position:relative;border:0;padding:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:center}
.alK img,.alK .bos{width:100%;aspect-ratio:63/88;border-radius:6px;display:block;object-fit:cover}
.alK .bos{background:repeating-linear-gradient(45deg,var(--panel2) 0 8px,transparent 8px 16px);border:2px dashed var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;opacity:.85}
.alK .bos b{font-size:15px}
.alK .yok{aspect-ratio:63/88;display:grid;place-items:center;background:var(--panel2);border:1px solid var(--line);border-radius:6px;font-size:12px;padding:4px}
.alK .adet{position:absolute;top:4px;right:4px;background:rgba(10,12,24,.85);color:#fff;border-radius:999px;padding:0 7px;font-weight:800;font-size:11px;line-height:1.6}
.alK .al{display:block;margin-top:3px;font-size:11px;font-weight:700;color:var(--accent)}
.alK.alinamaz .al{color:inherit;opacity:.5;font-weight:500}
.alOzet{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 10px}
.alOzet>div{flex:1 1 120px;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:8px 12px}
.alOzet b{display:block;font-size:19px}
@media (prefers-reduced-motion:reduce){.pkYuz::after,.pkCizgi,.pkEl,.pkK.aura .pkIc,.pkK.aura::before,.pkK.oto .pkPar{animation:none!important}.pkK,.pkIc,.pkPak .pkUst,.pkPak .pkGovde{transition-duration:.01s!important}}
`;
const st=document.createElement('style');st.id='paket-ac-css';st.textContent=css;document.head.appendChild(st);
/* 28 Aralık 2026: paket şeridinde gerçekçi folyo paket (Arda: "paket seçerken paketler kâğıt gibi görünüyor")
   üst/alt kenarda kıvrım dişleri (SVG maske), folyo kırışık-ışık katmanı (.pkFolyo, folyoHazirla), kayan parlama (.pkParlak),
   seçili pakette yavaş salınım, fareyle üstüne gelince fareyi izleyen eğim (seritEgim), altında yumuşak gölge. Yalnız seçili paket canlanır. */
{const nk=[];for(let i=0;i<=30;i++){nk.push(i*4+',2.6');if(i<30)nk.push((i*4+2)+',0.6');}for(let i=30;i>=0;i--){nk.push(i*4+',208.1');if(i>0)nk.push((i*4-2)+',210.1');}
 const M='url("data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 210.7' preserveAspectRatio='none'><path d='M"+nk.join(' L')+"Z'/></svg>").replace(/'/g,'%27')+'") center/100% 100% no-repeat';
 const s2=document.createElement('style');s2.id='paket-folyo-css';s2.textContent=`
.pkSerit>button{position:relative}
.pkSerit>button::before{content:"";position:absolute;left:14%;right:14%;top:calc(126px*1.756 - 8px);height:16px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent);filter:blur(2px);pointer-events:none;transition:transform .3s,opacity .3s}
.pkSerit>button.on::before{transform:translateY(10px) scale(1.08);opacity:.75}
.pkSerit .pkPak.foto{box-shadow:none!important;transform:perspective(620px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.pkSerit .pkPak.foto .pkGKap,.pkSerit .pkPak.foto .pkRenk,.pkSerit .pkPak.foto .pkIsik,.pkFolyo,.pkParlak{-webkit-mask:${M};mask:${M};border-radius:0}
.pkFolyo,.pkParlak{position:absolute;inset:0;pointer-events:none;z-index:2}
.pkFolyo{background:var(--pkFolyo,none) center/100% 100% no-repeat;mix-blend-mode:overlay;opacity:.85}
.pkPak:not(.gercek)>.pkFolyo{opacity:.5}
.pkParlak{background:linear-gradient(104deg,transparent 38%,rgba(255,255,255,0) 41%,rgba(255,255,255,.6) 48%,rgba(200,235,255,.4) 52%,rgba(255,255,255,0) 58%,transparent 62%) var(--sx,130%) 0/260% 100% no-repeat;mix-blend-mode:soft-light;opacity:.9}
.pkSerit .pkPak.foto .pkGKap::after{background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.08) 22%,transparent 45%,transparent 70%,rgba(0,0,0,.3))}
.pkSerit>button.on .pkPak.foto{outline:0!important;filter:drop-shadow(0 0 2.5px var(--accent)) drop-shadow(0 0 2.5px var(--accent))}
@media (hover:hover){.pkSerit>button:hover .pkPak.foto{transition:transform .12s ease-out}}
@media (prefers-reduced-motion:no-preference){
.pkSerit>button.on:not(.egik) .pkPak.foto{animation:pkSalin 4.6s ease-in-out infinite}
.pkSerit>button.on:not(.egik) .pkParlak{animation:pkParla 4.6s ease-in-out infinite}}
@keyframes pkSalin{0%,100%{transform:perspective(620px) rotateX(3deg) rotateY(-11deg)}50%{transform:perspective(620px) rotateX(-2deg) rotateY(11deg)}}
@keyframes pkParla{0%,100%{background-position:115% 0}50%{background-position:-15% 0}}`;document.head.appendChild(s2);}
/* şeritte fareyle eğme (dokunmatikte seçili paket kendi salınır) */
function seritEgim(serit){if(serit._egim)return;serit._egim=1;let son=null;
  const sifirla=b=>{if(!b)return;b.classList.remove('egik');const p=b.querySelector('.pkPak');if(p){p.style.removeProperty('--rx');p.style.removeProperty('--ry');p.style.removeProperty('--sx');}};
  serit.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('.pkSerit>button');if(b!==son){sifirla(son);son=b;}if(!b)return;
    const p=b.querySelector('.pkPak');if(!p)return;const r=p.getBoundingClientRect(),x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
    b.classList.add('egik');p.style.setProperty('--ry',((x-.5)*26).toFixed(1)+'deg');p.style.setProperty('--rx',((.5-y)*18).toFixed(1)+'deg');p.style.setProperty('--sx',(130-x*145).toFixed(0)+'%');},{passive:true});
  serit.addEventListener('pointerleave',()=>{sifirla(son);son=null;});}

/* ---------- kayıt ---------- */
const SANAL={get(){try{const v=JSON.parse(localStorage.getItem('kb_sanal')||'{}');if(v&&typeof v==='object'){v.k=v.k||{};v.p=v.p||{};return v;}}catch(e){}return {k:{},p:{}};},
  set(v){try{localStorage.setItem('kb_sanal',JSON.stringify(v));}catch(e){try{toast('Cihazda yer kalmadı, albüm kaydedilemedi');}catch(_){}}}};
const ses={acik:(()=>{try{return localStorage.getItem('kb_ses')!=='0';}catch(e){return true;}})()};
const PUAN_PAKET=5;
const PUAN_FIYAT=[35,70,150,500,1250,1500];
const NAD_ISARET=['◆','◆◆◆','◆◆◆◆','★','★★','👑'];
const nadIsaret=o=>o.s==='c'?'◆':o.s==='u'?'◆◆':NAD_ISARET[O().SEV_T[o.s]||0];
const tier=o=>(O().SEV_T||{})[o.s]||0;
const bugun=()=>{try{return O().bugun();}catch(e){return new Date().toISOString().slice(0,10);}};

/* ---------- ses ---------- */
let AC=null;
function sesBaglam(){if(!ses.acik)return null;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC;}catch(e){return null;}}
function gurultu(sure,f1,f2,vol,q){const a=sesBaglam();if(!a)return;try{const t=a.currentTime,n=Math.max(1,Math.floor(a.sampleRate*sure)),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n*.3);
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=q||1.1;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+sure);
  const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+sure);
  s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+sure+.05);}catch(e){}}
function notalar(fr,ara,sure,vol,tip){const a=sesBaglam();if(!a)return;try{const t0=a.currentTime;fr.forEach((f,i)=>{const t=t0+i*ara,o=a.createOscillator(),g=a.createGain();o.type=tip||'triangle';o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+sure);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+sure+.05);});}catch(e){}}
/* folyo sesi: çok kısa, tiz gürültü taneleri; kart sesi: yumuşak sürtünme + tık. Küçük bir oda yankısından geçer. */
let ODA=null,GUR=null;
function oda(a){if(ODA&&ODA.a===a)return ODA.g;const n=a.sampleRate*.32|0,b=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}
  const v=a.createConvolver(),g=a.createGain(),w=a.createGain();v.buffer=b;w.gain.value=.16;g.connect(a.destination);g.connect(v);v.connect(w);w.connect(a.destination);ODA={a,g};return g;}
function tane(t,sure,tur,f,q,vol,pan){const a=AC;if(!GUR||GUR.sampleRate!==a.sampleRate){GUR=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=GUR.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=GUR;s.playbackRate.value=.8+Math.random()*.5;fl.type=tur;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.006,sure*.2));g.gain.exponentialRampToValueAtTime(.0001,t+sure);
  s.connect(fl);fl.connect(g);let son=g;if(pan!=null&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=pan;g.connect(p);son=p;}son.connect(oda(a));s.start(t,Math.random()*.7,sure+.05);}
const calV=f=>{const a=sesBaglam();if(!a)return;try{f(a.currentTime+.004);}catch(e){}};
const SES={
  tik(){gurultu(.04,3000,3500,.12,4);},
  hisirti(k,pan){calV(t=>{const n=2+Math.round(k*9);for(let i=0;i<n;i++)tane(t+Math.random()*.05,.008+Math.random()*.03,'bandpass',2600+Math.random()*6200,.9+Math.random()*3,(.05+Math.random()*.2)*(.5+k),pan);tane(t,.07,'highpass',4200,.4,.045+.09*k,pan);});},
  yirt(){calV(t=>{for(let i=0;i<42;i++){const x=i/42;tane(t+x*.24+Math.random()*.015,.01+Math.random()*.035,'bandpass',2200+Math.random()*7000,1+Math.random()*3,.12+Math.random()*.26,x-.5);}tane(t,.3,'highpass',3000,.5,.2);tane(t+.22,.12,'bandpass',900,.7,.3);});},
  siyir(){calV(t=>{for(let i=0;i<34;i++)tane(t+i*.022+Math.random()*.02,.02+Math.random()*.05,'bandpass',1500+Math.random()*4200,1.2,.03+Math.random()*.08,(Math.random()-.5)*.6);tane(t,.75,'bandpass',1300,.5,.10);tane(t+.72,.09,'lowpass',420,.7,.4);});},
  tut(){calV(t=>tane(t,.03,'bandpass',2400,1.4,.10));},
  kay(){calV(t=>{tane(t,.17,'bandpass',2100,.7,.20);tane(t+.03,.12,'highpass',5200,.5,.07);});},
  kon(){calV(t=>{tane(t,.05,'lowpass',620,.8,.42);tane(t,.014,'bandpass',3300,1.2,.16);});},
  cevir(){gurultu(.12,900,1800,.2);},
  nadir(t){calV(t0=>{const a=AC,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(t>=4?96:130,t0);o.frequency.exponentialRampToValueAtTime(38,t0+.5);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(t>=4?.5:.3,t0+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+.6);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+.65);
      const n=t>=5?26:t>=4?18:10;for(let i=0;i<n;i++)tane(t0+.05+i*.045+Math.random()*.03,.08+Math.random()*.12,'bandpass',5200+Math.random()*5200,14,.10+Math.random()*.1,Math.random()*1.6-.8);});
    if(t>=5){notalar([523,659,784,1047,1319,1568,2093],.07,1.1,.12,'sine');setTimeout(()=>notalar([1047,1319,1568,2093],.0,1.6,.05,'sine'),520);}
    else if(t>=4)notalar([659,784,988,1319,1568],.08,1,.11,'sine');else notalar([784,988,1175],.08,.8,.09,'sine');},
  bitir(){notalar([523,659,784],.09,.6,.07,'sine');}
};
const titre=p=>{try{if(ses.acik&&navigator.vibrate)navigator.vibrate(p);}catch(e){}};

/* ---------- kıvılcım ---------- */
function kivilcim(kap,x,y,renkler,n){if(AZ.matches)n=Math.min(n,14);
  const cv=el('canvas',{style:'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:30'});kap.append(cv);
  const r=kap.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const p=[];for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=2+Math.random()*7;p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:2+Math.random()*4,c:renkler[i%renkler.length],o:1,s:Math.random()<.4});}
  let t0=null;const ad=ts=>{if(!t0)t0=ts;const dt=ts-t0;g.clearRect(0,0,r.width,r.height);let canli=false;
    p.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.16;q.vx*=.985;q.o-=.012;if(q.o<=0)return;canli=true;g.globalAlpha=Math.max(0,q.o);g.fillStyle=q.c;
      if(q.s){g.beginPath();for(let k=0;k<4;k++){const a=k*Math.PI/2+dt/300;g.lineTo(q.x+Math.cos(a)*q.r*2,q.y+Math.sin(a)*q.r*2);g.lineTo(q.x+Math.cos(a+Math.PI/4)*q.r*.6,q.y+Math.sin(a+Math.PI/4)*q.r*.6);}g.closePath();g.fill();}
      else{g.beginPath();g.arc(q.x,q.y,q.r,0,7);g.fill();}});
    if(canli&&dt<2600)requestAnimationFrame(ad);else cv.remove();};
  requestAnimationFrame(ad);}
const RENK={3:['#c38bff','#e6d0ff','#fff','#8f6bff'],4:['#ffcb3d','#fff3b0','#fff','#ff9f1c'],5:['#ff5f6d','#ffc371','#47e891','#3fa7ff','#c86bff','#fff']};

/* ---------- paket görseli ---------- */
const hue=s=>{let h=0;const t=String(s||'');for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%360;return h;};
const setHue=s=>tohumla('kb'+s[0]+s[0].split('').reverse().join(''))%360;   /* her setin kendi rengi */
function zincirImg(urller,alt,yedek){const l=[...new Set(urller.filter(Boolean))];let n=0;const im=el('img',{src:l[0],alt:alt||'',decoding:'async',draggable:'false'});
  im.addEventListener('error',()=>{n++;if(n<l.length){im.src=l[n];return;}const y=yedek();if(im.parentNode)im.replaceWith(y);});return im;}
function setLogoEl(s,w){const yedek=()=>{const y=el('b',{text:s[1]});setTimeout(()=>{const z=y.closest('.pkYuz'),a=z&&z.querySelector('.ad');if(a)a.style.visibility='hidden';},0);return y;};if(!s[5])return yedek();return zincirImg([px(s[5],w||300,85),s[5]],'',yedek);}
function paketYuz(si){const s=CAT.sets[si],ja=s[7]==='ja';
  return el('div',{class:'pkYuz'},el('div',{class:'mk',text:'KartBorsa'}),el('div',{class:'lg'},setLogoEl(s,300)),el('div',{class:'ad',text:s[1]}),
    el('div',{class:'dl',text:ja?'JP':'EN'}),el('div',{class:'sy',text:`${O().paketBoy(si)} kart`}));}
function paketEl(si,cls){const s=CAT.sets[si];const p=el('div',{class:'pkPak'+(cls?' '+cls:''),style:'--h:'+setHue(s)});
  if(cls&&cls.includes('buyuk')){const a=el('div',{class:'pkGovde'},paketYuz(si)),b=el('div',{class:'pkUst'},paketYuz(si));gercekPaket(a,si,true);gercekPaket(b,si,true);p.append(a,b);}else p.append(paketYuz(si));return p;}

/* ---------- kart resmi ---------- */
function resimUrl(c,buyuk){try{const u=buyuk?imgLarge(c):imgSmall(c);if(u&&u!=='data:,')return u;}catch(e){}return null;}
/* 27 Aralık 2026: paket kartları doğrudan kaynak CDN'den (Scrydex / TCGdex hazır boyutları, ~0,1 sn). wsrv.nl ilk istekte 4–8 sn sürebiliyor; yalnız keskin büyük resim ve yedek için. */
function dogrudan(c){const s=resimUrl(c,false)||'';let b=null;if(/assets\.tcgdex\.net/.test(s)){b=s.replace(/\/(low|high)\.webp$/,'');return {k:[b+'/low.webp'],b:[b+'/high.webp']};}
  if(/images\.scrydex\.com/.test(s))b=s.replace(/\/(small|medium|large)$/,'');else if(!jaSet(CAT.sets[c[1]]))b='https://images.scrydex.com/pokemon/'+c[14];
  return b?{k:[b+'/medium',b+'/small'],b:[b+'/large']}:{k:[],b:[]};}
const korsAdres=u=>u&&/images\.pokemontcg\.io/.test(u)?u+'?kb=c':u;   /* aynı CORS önbellek sorunu */
/* özet ekranı: 3B sahnede zaten inmiş resim kullanılır */
function resimOzet(c){const l=[...dogrudan(c).k,resimUrl(c,false)&&px(resimUrl(c,false),200,82),resimUrl(c,false)].filter(Boolean),yedek=()=>el('div',{class:'yok',text:c[0]});return l.length?zincirImg(l,c[0],yedek):yedek();}
function resimEl(c,w,buyuk){const yedek=()=>el('div',{class:'yok',text:c[0]});const b=buyuk?resimUrl(c,true):null,k=resimUrl(c,false);
  if(!b&&!k)return yedek();return zincirImg([b&&px(b,w,82),b,k&&px(k,Math.min(w,367),82),k],c[0],yedek);}
function onYukle(paket){paket.forEach(o=>{const c=CAT.cards[o.i],u=resimUrl(c,true);if(u){const im=new Image();im.decoding='async';im.src=px(u,500,82);}const k=resimUrl(c,false);if(k){const im2=new Image();im2.src=px(k,200,82);}});}

/* ---------- paket üretme ---------- */
const jaSet=s=>s&&s[7]==='ja';
function paketUret(si,mod){const o=O(),g=o.setHavuzu(si),n=o.paketBoy(si);
  const yuksek=['rr','ultra','ir','sir','hyper','klasik','ps','pu','mar'].filter(k=>g[k]&&g[k].length);
  const tanriSans=mod==='hediye'?1/200:1/1200;
  if(yuksek.length>=2&&Math.random()<tanriSans){const W={rr:3,ultra:2.5,ir:3,sir:1.4,hyper:.3,klasik:2,ps:3,pu:1.4,mar:1};const kul=new Set(),out=[];
    for(let k=0;k<n*8&&out.length<n;k++){const top=yuksek.reduce((a,x)=>a+W[x],0);let r=Math.random()*top,sv=yuksek[0];for(const x of yuksek){r-=W[x];if(r<=0){sv=x;break;}}
      const arr=g[sv],i=arr[Math.floor(Math.random()*arr.length)];if(!kul.has(i)){kul.add(i);out.push({i,s:sv});}}
    if(out.length>=Math.min(n,3))return {kartlar:sirala(out),tanri:true};}
  let p=o.paketAc(si);
  if(mod==='hediye'){const enUst=()=>p.reduce((a,x)=>Math.max(a,tier(x)),0);for(let k=0;k<60&&enUst()<3;k++)p=o.paketAc(si);
    if(enUst()<3){const ust=['ultra','ir','sir','hyper'].filter(k=>g[k]&&g[k].length);if(ust.length){const sv=ust[Math.floor(Math.random()*ust.length)];p[p.length-1]={i:g[sv][Math.floor(Math.random()*g[sv].length)],s:sv};}}}
  return {kartlar:sirala(p),tanri:false};}
function sirala(p){return p.map((o,n)=>({o,n})).sort((a,b)=>(tier(a.o)-tier(b.o))||(a.n-b.n)).map(x=>x.o);}

/* kayıt: albüm + istatistik (oyunlar.js kb_oyun alanlarıyla uyumlu) */
function kaydet(si,sonuc){const s=SANAL.get(),set=CAT.sets[si][0];const yeniler=new Set();
  sonuc.kartlar.forEach(o=>{const id=CAT.cards[o.i][14];if(!s.k[id]&&!yeniler.has(id))yeniler.add(id);s.k[id]=(s.k[id]||0)+1;});
  s.p[set]=(s.p[set]||0)+PUAN_PAKET;s.n=(s.n||0)+sonuc.kartlar.length;if(sonuc.tanri)s.t=(s.t||0)+1;if(sonuc.hediye)s.g=bugun();SANAL.set(s);
  try{const kay=O().kayit,k=kay.get();const b=k.b||(k.b={});const fo=O().fiyatOf;const top=sonuc.kartlar.reduce((a,x)=>a+(fo(CAT.cards[x.i])||0),0);
    b.paket=(b.paket||0)+1;b.deger=Math.round((b.deger||0)+top);
    sonuc.kartlar.forEach(x=>{const c=CAT.cards[x.i],v=fo(c);if(v!=null&&(!b.enIyi||v>b.enIyi.v))b.enIyi={v:Math.round(v*100)/100,ad:c[0]+' · '+((setOf(c)||[])[1]||''),id:c[14]};if(x.s==='sir'||x.s==='hyper')b.ozel=(b.ozel||0)+1;});
    if(top>=1000)b.bin=(b.bin||0)+1;k.set=set;kay.set(k);sonuc.top=top;}catch(e){console.warn(e);}
  sonuc.yeni=yeniler;sonuc.puan=s.p[set];return sonuc;}

/* ---------- albüm hesapları ---------- */
const HAVUZ={};
function setKartlari(si){if(HAVUZ[si])return HAVUZ[si];const g=O().setHavuzu(si),l=[];Object.keys(g).forEach(k=>g[k].forEach(i=>l.push({i,s:k})));
  const no=c=>{const m=String(c[2]||'').match(/\d+/);return m?+m[0]:1e6;};
  l.sort((a,b)=>no(CAT.cards[a.i])-no(CAT.cards[b.i])||String(CAT.cards[a.i][2]).localeCompare(String(CAT.cards[b.i][2])));return HAVUZ[si]=l;}
function setIlerleme(si,s){s=s||SANAL.get();const l=setKartlari(si);let v=0;l.forEach(o=>{if(s.k[CAT.cards[o.i][14]])v++;});return {var:v,top:l.length};}
window.kbPaketRozet=()=>{const s=SANAL.get();let tekil=Object.keys(s.k).length,tam=0;
  try{const setler=new Set(Object.keys(s.k).map(id=>{const i=BYID[id];return i!=null?CAT.cards[i][1]:null;}).filter(x=>x!=null));
    setler.forEach(si=>{const p=setIlerleme(si,s);if(p.top&&p.var>=p.top)tam++;});}catch(e){}
  return {tekil,tanri:s.t||0,tam};};

/* ---------- sahne ---------- */
let SAHNE=null;
function sahneAc(si,mod,onKapat){if(SAHNE)SAHNE.kapat(true);
  const s=CAT.sets[si];
  const kok=el('div',{class:'pkSahne',role:'dialog','aria-modal':'true','aria-label':'Paket açma',style:'--h:'+setHue(s)});
  const ttl=el('div',{class:'ttl'});
  const sesB=el('button',{type:'button','aria-label':'Ses',title:'Ses aç / kapat'});const sesYaz=()=>{sesB.textContent=ses.acik?'🔊':'🔇';sesB.setAttribute('aria-pressed',String(ses.acik));};sesYaz();
  sesB.addEventListener('click',()=>{ses.acik=!ses.acik;try{localStorage.setItem('kb_ses',ses.acik?'1':'0');}catch(e){}sesYaz();if(ses.acik)SES.tik();});
  const atla=el('button',{type:'button',style:'visibility:hidden'},'Atla ⏭');
  const kapatB=el('button',{type:'button','aria-label':'Kapat'},'✕');
  const orta=el('div',{class:'pkOrta'}),alt=el('div',{class:'pkAlt'}),sr=el('div',{class:'sr','aria-live':'polite'});
  kok.append(el('div',{class:'pkBar'},kapatB,ttl,sesB,atla),orta,alt,sr);
  document.body.append(kok);
  const eskiTasma=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  const onceOdak=document.activeElement;
  let gecmis=false;try{history.pushState(Object.assign({},history.state||{},{pk:1}),'');gecmis=true;}catch(e){}
  const pop=e=>{if(!(e.state&&e.state.pk)){gecmis=false;kapat(true);}};addEventListener('popstate',pop);
  let tusFn=null;const tus=e=>{if(e.key==='Escape'){e.preventDefault();kapat();return;}if(e.key==='Tab'){const f=[...kok.querySelectorAll('button,[tabindex="0"]')].filter(x=>x.offsetParent!==null);if(f.length){const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}return;}if(tusFn)tusFn(e);};
  document.addEventListener('keydown',tus);
  let kapandi=false;
  function kapat(sessiz){if(kapandi)return;kapandi=true;document.removeEventListener('keydown',tus);removeEventListener('popstate',pop);document.documentElement.classList.remove('pkAcik');if(U){try{U.kapat();}catch(e){}U=null;}kok.remove();
    document.documentElement.style.overflow=eskiTasma;SAHNE=null;if(gecmis&&history.state&&history.state.pk){try{history.back();}catch(e){}}
    try{onceOdak&&onceOdak.focus&&onceOdak.focus({preventScroll:true});}catch(e){}
    if(onKapat)try{onKapat();}catch(e){}}
  kapatB.addEventListener('click',()=>kapat());
  SAHNE={kapat};
  let U=null;  /* 3B sahne */
  const duyur=t=>{sr.textContent=t;};

  /* --- 1) yırtma --- */
  function yirtma(mod){if(U)return yirtma3(mod);tusFn=null;atla.style.visibility='hidden';atla.onclick=null;
    const sonuc=paketUret(si,mod);sonuc.hediye=mod==='hediye';onYukle(sonuc.kartlar);
    ttl.textContent=s[1]+(mod==='hediye'?' · 🎁 Hediye paketi':'');
    const pak=paketEl(si,'buyuk'+(sonuc.tanri?' tanri':''));const kesik=el('div',{class:'pkKesik'});
    pak.append(el('div',{class:'pkCizgi'}),kesik,el('div',{class:'pkEl',text:'👆'}));
    const alanY=el('div',{class:'pkYirtAlan',tabindex:'0',role:'button','aria-label':'Paketi yırt: üst kısmı yana kaydır ya da Enter tuşuna bas'},pak);
    const oto=el('button',{type:'button',class:'pkOto'},'Otomatik aç');
    orta.replaceChildren(alanY);alt.replaceChildren(el('div',{style:'font-weight:700;color:#fff',text:'Parmağınla kesik çizgiyi soldan sağa kaydır ve paketi yırt'}),oto);
    duyur('Paket hazır. Üst kısmı kaydırarak yırt.');
    let bitti=false,bas=null,son=0,minX=0,maxX=0;
    const yirt=()=>{if(bitti)return;bitti=true;kesik.style.left='0';kesik.style.width='100%';SES.yirt();titre(30);kaydet(si,sonuc);
      pak.querySelectorAll('.pkCizgi,.pkEl').forEach(x=>x.remove());
      setTimeout(()=>{pak.classList.add('yirtildi');kesik.style.opacity='0';},60);
      setTimeout(()=>{pak.classList.add('bosalt');},AZ.matches?60:520);
      setTimeout(()=>deste(sonuc,mod),AZ.matches?120:900);};
    const otoAc=()=>{if(bitti)return;bitti=true;let w=0;const t=setInterval(()=>{w+=10;kesik.style.left='0';kesik.style.width=w+'%';if(w%30===0)SES.tik();if(w>=100){clearInterval(t);bitti=false;yirt();}},28);};
    oto.addEventListener('click',otoAc);
    tusFn=e=>{if(e.key==='Enter'||e.key===' '){if(document.activeElement===kapatB||document.activeElement===sesB||document.activeElement===oto)return;e.preventDefault();otoAc();}};
    alanY.addEventListener('pointerdown',e=>{if(bitti)return;e.preventDefault();try{alanY.setPointerCapture(e.pointerId);}catch(_){}const r=pak.getBoundingClientRect();
      bas={l:r.left,w:r.width,x:e.clientX,y:e.clientY,t:Date.now()};minX=maxX=Math.max(0,Math.min(r.width,e.clientX-r.left));son=0;kesik.classList.remove('geri');sesBaglam();});
    alanY.addEventListener('pointermove',e=>{if(!bas||bitti)return;const x=Math.max(0,Math.min(bas.w,e.clientX-bas.l));minX=Math.min(minX,x);maxX=Math.max(maxX,x);
      const ilerle=(maxX-minX)/bas.w;kesik.style.left=(minX/bas.w*100)+'%';kesik.style.width=(ilerle*100)+'%';
      if(ilerle-son>.12){son=ilerle;SES.tik();titre(5);}
      if(ilerle>=.78)yirt();});
    const birak=e=>{if(!bas||bitti){bas=null;return;}const kisa=Math.abs(e.clientX-bas.x)<8&&Math.abs(e.clientY-bas.y)<8;bas=null;
      kesik.classList.add('geri');kesik.style.width='0';
      if(kisa){pak.classList.remove('titret');void pak.offsetWidth;pak.classList.add('titret');alt.firstChild.textContent='Dokunmak yetmez: parmağını paketin üstünde yana doğru sürükle 👉';}};
    alanY.addEventListener('pointerup',birak);alanY.addEventListener('pointercancel',birak);
    setTimeout(()=>{try{alanY.focus({preventScroll:true});}catch(e){}},50);}

  /* --- 2) kart destesi --- */
  function deste(sonuc,mod){const ks=sonuc.kartlar,fo=O().fiyatOf;let i=0,gecis=false;
    const d=el('div',{class:'pkDeste',role:'button',tabindex:'0','aria-label':'Sonraki kart'});
    const bilgi=el('div',{class:'pkBilgi'});
    const kartlar=ks.map((o,n)=>{const c=CAT.cards[o.i],t=tier(o);
      const k=el('div',{class:`pkK t${t} giris`+(t>=3?' kapali aura':'')+(o.etk?' ters':'')+(matchMedia('(hover:hover)').matches?'':' oto')});
      k.append(el('div',{class:'pkIc'},el('div',{class:'pkOn'},resimEl(c,500,true),el('div',{class:'pkPar'})),el('div',{class:'pkArka'},el('img',{src:'/img/logo-128.webp',alt:''}))));
      k.style.zIndex=String(100-n);d.append(k);return k;});
    orta.replaceChildren(d,bilgi);
    atla.style.visibility='visible';atla.onclick=()=>{if(gecis)return;sonucGoster(sonuc,mod);};
    const yerlestir=()=>{kartlar.forEach((k,n)=>{if(n<i)return;const f=n-i;k.style.zIndex=String(100-f);
      k.style.transform=f===0?'':`translateY(${Math.min(f,3)*7}px) scale(${1-Math.min(f,3)*.035})`;k.style.visibility=f>3?'hidden':'';});
      const o=ks[i],k=kartlar[i],c=CAT.cards[o.i],t=tier(o),v=fo(c);
      alt.replaceChildren(el('span',{class:'pkSay',text:`${i+1} / ${ks.length}`}),document.createTextNode(k.classList.contains('kapali')?' · Dokun ve aç':' · Kaydır ya da dokun'));
      if(k.classList.contains('kapali')){bilgi.replaceChildren(el('div',{class:'ad',text:t>=5?'👑 Efsanevi bir şey geliyor…':t>=4?'🌟 Çok nadir bir kart geliyor…':'✨ Nadir bir kart geliyor…'}),el('div',{class:'alt muted',text:'Açmak için karta dokun'}));duyur('Nadir bir kart geliyor. Açmak için dokun.');}
      else{const yeni=sonuc.yeni.has(c[14])&&!sonuc._gor?.has(c[14]);
        bilgi.replaceChildren(el('div',{class:'ad',text:c[0]}),el('div',{class:'alt'},el('span',{class:'pkNad t'+t,text:nadIsaret(o)}),el('span',{text:o.s==='c'||o.s==='u'?(o.s==='c'?'Yaygın':'Az yaygın'):(O().SEV_AD[o.s]||c[3]||'')}),
          o.etk?el('span',{class:'pkEtk',text:o.etk}):null,el('span',{class:'pkFiy',text:v!=null?tlx(v):'fiyat yok'}),yeni?el('span',{class:'pkYeni',text:'YENİ'}):null));
        duyur(`${c[0]}, ${v!=null?tlx(v):'fiyat yok'}`+(yeni?', yeni':''));}};
    const ac=k=>{const n=kartlar.indexOf(k),t=tier(ks[n]);k.classList.remove('aura');gecis=true;SES.cevir();
      setTimeout(()=>{k.classList.remove('kapali');const fl=el('div',{class:'pkFlas'});orta.append(fl);setTimeout(()=>fl.remove(),800);
        const r=d.getBoundingClientRect(),ro=orta.getBoundingClientRect();kivilcim(orta,r.left-ro.left+r.width/2,r.top-ro.top+r.height/2,RENK[Math.min(5,Math.max(3,t))],t>=5?110:t>=4?80:50);
        SES.nadir(t);titre(t>=5?[30,50,30,50,90]:t>=4?[25,40,70]:[20,40]);yerlestir();gecis=false;},AZ.matches?10:180);};
    const ucur=yon=>{const k=kartlar[i];gecis=true;k.classList.remove('surukle');k.classList.add('ucus');k.style.transform=`translate(${yon*120}vw,-8vh) rotate(${yon*28}deg)`;SES.kay();
      (sonuc._gor||(sonuc._gor=new Set())).add(CAT.cards[ks[i].i][14]);i++;
      setTimeout(()=>{k.remove();},420);
      if(i>=ks.length){setTimeout(()=>sonucGoster(sonuc,mod),AZ.matches?30:330);return;}
      yerlestir();setTimeout(()=>{gecis=false;},AZ.matches?20:200);};
    const ileri=(yon)=>{if(gecis||i>=ks.length)return;const k=kartlar[i];if(k.classList.contains('kapali')){ac(k);return;}ucur(yon||1);};
    /* sürükleme */
    let sb=null;
    d.addEventListener('pointerdown',e=>{if(gecis||i>=ks.length)return;e.preventDefault();try{d.setPointerCapture(e.pointerId);}catch(_){}sb={x:e.clientX,y:e.clientY,t:Date.now(),dx:0,dy:0,s:false};sesBaglam();});
    d.addEventListener('pointermove',e=>{const k=kartlar[i];if(!k)return;
      if(!sb){if(e.pointerType==='mouse'){const r=d.getBoundingClientRect(),px_=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
          if(px_>=0&&px_<=1&&py>=0&&py<=1&&!k.classList.contains('kapali')){const ic=k.firstChild;ic.style.setProperty('--ry',((px_-.5)*18).toFixed(1)+'deg');ic.style.setProperty('--rx',((.5-py)*14).toFixed(1)+'deg');ic.style.setProperty('--mx',(px_*100).toFixed(0)+'%');}}return;}
      sb.dx=e.clientX-sb.x;sb.dy=e.clientY-sb.y;if(!sb.s&&Math.hypot(sb.dx,sb.dy)>8)sb.s=true;
      if(sb.s){k.classList.add('surukle');k.style.transform=`translate(${sb.dx}px,${sb.dy*.35}px) rotate(${sb.dx/14}deg)`;
        const ic=k.firstChild;if(!k.classList.contains('kapali'))ic.style.setProperty('--mx',(50+sb.dx/3)+'%');}});
    d.addEventListener('pointerleave',e=>{if(sb||e.pointerType!=='mouse')return;const k=kartlar[i];if(k){const ic=k.firstChild;ic.style.removeProperty('--rx');ic.style.removeProperty('--ry');}});
    const birak=e=>{if(!sb)return;const b=sb;sb=null;const k=kartlar[i];if(!k)return;
      if(!b.s){ileri(1);return;}
      const hiz=Math.abs(b.dx)/Math.max(1,Date.now()-b.t);
      if(k.classList.contains('kapali')){k.classList.remove('surukle');k.style.transform='';if(Math.abs(b.dx)>60)ac(k);return;}
      if(Math.abs(b.dx)>Math.min(90,d.offsetWidth*.3)||hiz>.55)ucur(b.dx<0?-1:1);else{k.classList.remove('surukle');k.style.transform='';}};
    d.addEventListener('pointerup',birak);d.addEventListener('pointercancel',e=>{if(!sb)return;sb=null;const k=kartlar[i];if(k){k.classList.remove('surukle');k.style.transform='';}});
    tusFn=e=>{if(['Enter',' ','ArrowRight','ArrowLeft'].includes(e.key)){if([kapatB,sesB,atla].includes(document.activeElement))return;e.preventDefault();ileri(e.key==='ArrowLeft'?-1:1);}};
    /* kartlar paketten çıkar */
    requestAnimationFrame(()=>{kartlar.forEach((k,n)=>setTimeout(()=>k.classList.remove('giris'),AZ.matches?0:n*35));yerlestir();});
    setTimeout(()=>{try{d.focus({preventScroll:true});}catch(e){}},60);}

  /* --- 3) özet --- */
  function sonucGoster(sonuc,mod){if(U){U.temizle();kok.classList.add('ozet');}tusFn=null;atla.style.visibility='hidden';atla.onclick=null;SES.bitir();
    const fo=O().fiyatOf,ks=sonuc.kartlar,top=sonuc.top!=null?sonuc.top:ks.reduce((a,o)=>a+(fo(CAT.cards[o.i])||0),0);
    const eniyi=ks.reduce((a,o)=>{const v=fo(CAT.cards[o.i])||0;return v>a.v?{v,o}:a;},{v:-1,o:null});
    const grid=el('div',{class:'pkSonGrid'+(ks.length<=5?' az':'')});
    ks.forEach((o,n)=>{const c=CAT.cards[o.i],v=fo(c),t=tier(o);const b=el('button',{type:'button',class:'pkMini t'+t,style:`animation-delay:${n*60}ms`,'aria-label':`${c[0]}, ${v!=null?tlx(v):'fiyat yok'}. Kart sayfasını aç`},
      resimOzet(c),sonuc.yeni.has(c[14])?el('span',{class:'pkYeni',text:'YENİ'}):null,el('span',{class:'f',text:v!=null?tlx(v):'—'}));
      b.addEventListener('click',()=>{kapat();setTimeout(()=>{try{O().kartAcGit(c);}catch(e){}},60);});grid.append(b);});
    const ilerle=setIlerleme(si);
    const yeniSay=sonuc.yeni.size;
    const paylas=el('button',{type:'button',class:'btn sec'},'📤 Paylaş');
    paylas.addEventListener('click',async()=>{const yc=eniyi.o?CAT.cards[eniyi.o.i]:null;
      const metin=`KartBorsa'da sanal bir ${s[1]} paketi açtım${sonuc.tanri?' ve TANRI PAKETİ çıktı':''}! Paketin değeri ${tlx(top)}`+(yc?`, en değerlisi ${yc[0]} (${tlx(eniyi.v)})`:'')+'. Sen de dene:';
      const url='https://www.kartborsa.com/?oyun=booster';
      try{if(navigator.share){await navigator.share({text:metin,url});return;}}catch(e){if(e&&e.name==='AbortError')return;}
      try{await navigator.clipboard.writeText(metin+' '+url);toast('Panoya kopyalandı');}catch(e){toast(metin+' '+url);}});
    const tekrar=el('button',{type:'button',class:'btn'},'📦 Bir paket daha');tekrar.addEventListener('click',()=>yirtma('normal'));
    const secB=el('button',{type:'button',class:'btn sec'},'Başka paket seç');secB.addEventListener('click',()=>kapat());
    const albumB=el('button',{type:'button',class:'btn sec'},'📚 Albüm');albumB.addEventListener('click',()=>{kapat();setTimeout(()=>{try{O().ac('album');}catch(e){}},30);});
    orta.replaceChildren(el('div',{class:'pkSon'},
      sonuc.tanri?el('div',{class:'pkTanri',text:'✨ TANRI PAKETİ! ✨'}):null,
      el('h2',{text:'Paket açıldı!'}),
      el('div',{class:'muted',text:'Paketin değeri'}),el('div',{class:'top',text:tlx(top)}),
      grid,
      eniyi.o&&eniyi.v>0?el('div',{class:'pkYildiz'},resimOzet(CAT.cards[eniyi.o.i]),el('div',{},el('div',{class:'muted small',text:'Paketin yıldızı'}),el('b',{text:CAT.cards[eniyi.o.i][0]}),el('div',{text:tlx(eniyi.v)}))):null,
      el('div',{class:'small',style:'opacity:.85'},yeniSay?`${yeniSay} yeni kart albüme eklendi · `:'Yeni kart yok · ',`Albüm ${ilerle.var} / ${ilerle.top} · ⭐ ${sonuc.puan} paket puanı (+${PUAN_PAKET})`),
      el('div',{class:'pkDug'},tekrar,albumB,paylas,secB)));
    alt.replaceChildren(el('span',{class:'small',text:'Kartlara dokunursan kart sayfası açılır.'}));
    duyur(`Paket açıldı. Toplam değer ${tlx(top)}. ${yeniSay} yeni kart.`);
    setTimeout(()=>{try{tekrar.focus({preventScroll:true});}catch(e){}},80);
    if(sonuc.tanri){const ro=orta.getBoundingClientRect();kivilcim(orta,ro.width/2,ro.height*.25,RENK[5],120);}}

  /* --- 3B: yırtma ve deste --- */
  const HOLO_S={c:'yok',u:'yok',r:'yok',holo:'resim',rr:'tam',ace:'tam',ultra:'doku',ir:'doku',ps:'doku',sir:'doku',pu:'doku',mar:'doku',hyper:'altin',pika:'tam',klasik:'tam'};
  const yeniDonem=/^(sv|zsv|rsv|me)\d|^ja-(SV|M)/i.test(s[0]),hepsiFolyo=/^(me55|ja-M6a)$/.test(s[0]);
  const holoTur=o=>o.etk?'ters':o.s==='r'&&yeniDonem?'resim':hepsiFolyo&&(o.s==='c'||o.s==='r')?'resim':HOLO_S[o.s]||'yok';
  let LOGO,FOTO=null;
  function yirtma3(mod){tusFn=null;atla.style.visibility='hidden';atla.onclick=null;kok.classList.remove('ozet');
    const sonuc=paketUret(si,mod);sonuc.hediye=mod==='hediye';   /* resimleri 3B motor yükler (U.onYukle); onYukle burada çağrılmaz: her kart üç ayrı boyutta iniyordu */
    ttl.textContent=s[1]+(mod==='hediye'?' · 🎁 Hediye paketi':'');
    const l3=sonuc.kartlar.map((o,n)=>{const c=CAT.cards[o.i],b=resimUrl(c,true),k=resimUrl(c,false);return {anahtar:n+'|'+c[14],ad:c[0],url:[b&&px(b,640,84),...dogrudan(c).b,korsAdres(b)].filter(Boolean),kucuk:[...dogrudan(c).k,k&&px(k,200,82),korsAdres(k)].filter(Boolean),holo:holoTur(o),tier:tier(o)};});
    const alanY=el('div',{class:'pk3Alan',tabindex:'0',role:'button','aria-label':'Paketi yırt: üst kısmı yana kaydır ya da Enter tuşuna bas'});
    const ipucu=el('div',{class:'pk3El'});alanY.append(ipucu);
    const oto=el('button',{type:'button',class:'pkOto'},'Otomatik aç');
    const yaz=el('div',{style:'font-weight:700;color:#fff',text:'Paketin üstünden tut ve yana çekerek yırt'});
    orta.replaceChildren(alanY);alt.replaceChildren(yaz,oto);duyur('Paket hazır. Üst kısmı yana çekerek yırt.');
    U.paket(UM.kapakCiz(Object.assign(kapakBilgi(si,LOGO,sonuc.tanri),FOTO?{foto:FOTO,kirp:paketFoto(si).kirp}:{}),devicePixelRatio>1.4?.9:.72));U.onYukle(l3);
    const yerles=()=>{if(!alanY.isConnected||!U)return;const r=alanY.getBoundingClientRect();U.odak(r,U.boyut.paket);requestAnimationFrame(()=>{if(!U)return;const w=U.paketGen(),h=w*1.757;ipucu.style.width=w*.86+'px';ipucu.style.left=(r.width-w*.86)/2+'px';ipucu.style.top=(r.height-h)/2+h*.128+'px';});};
    yerles();const ro=new ResizeObserver(yerles);ro.observe(alanY);
    let bitti=false,bas=null,p=0;
    const bitir=()=>{if(bitti)return;bitti=true;ro.disconnect();ipucu.remove();alt.replaceChildren();SES.yirt();titre([18,30,40]);kaydet(si,sonuc);setTimeout(()=>{if(U)SES.siyir();},520);U.yirtBitir(l3,()=>{if(!kapandi)deste3(sonuc,mod);});};
    const ilerlet=(y,pan)=>{if(bitti)return;const f=y-p;if(f<=0)return;p=y;ipucu.style.display='none';U.yirt(p);if(f>.004){SES.hisirti(Math.min(1,f*9),pan);if(Math.random()<.5)titre(6);}if(p>=.9)bitir();};
    let otoT=null;const otoAc=()=>{if(bitti||otoT)return;U.bas(1);let t0=null,son=p;const g=ts=>{if(bitti||kapandi)return;if(!t0)t0=ts;const k=Math.min(1,(ts-t0)/780),e=k*k*(3-2*k);ilerlet(son+(.92-son)*e,e-.5);if(k<1&&!bitti)requestAnimationFrame(g);};otoT=1;requestAnimationFrame(g);};
    oto.addEventListener('click',otoAc);
    tusFn=e=>{if(e.key==='Enter'||e.key===' '){if([kapatB,sesB,oto].includes(document.activeElement))return;e.preventDefault();otoAc();}};
    alanY.addEventListener('pointerdown',e=>{if(bitti||otoT)return;e.preventDefault();try{alanY.setPointerCapture(e.pointerId);}catch(_){}bas={x:e.clientX,p0:p,yon:p>0?bas0:0};sesBaglam();SES.hisirti(.05,0);});
    let bas0=0;
    alanY.addEventListener('pointermove',e=>{if(!bas||bitti)return;const dx=e.clientX-bas.x;if(!bas.yon){if(Math.abs(dx)<7)return;bas.yon=dx>0?1:-1;bas0=bas.yon;U.bas(bas.yon);}
      ilerlet(bas.p0+Math.max(0,dx*bas.yon-5)/(U.paketGen()*.98),(e.clientX/innerWidth-.5)*1.4);});
    const birak=e=>{if(!bas)return;const kisa=!bas.yon;bas=null;if(bitti)return;if(kisa)yaz.textContent='Dokunmak yetmez: parmağını yana doğru çek 👉';else if(p>.03)yaz.textContent='Az kaldı, yırtmaya devam et';};
    alanY.addEventListener('pointerup',birak);alanY.addEventListener('pointercancel',birak);
    setTimeout(()=>{try{alanY.focus({preventScroll:true});}catch(e){}},50);}

  function deste3(sonuc,mod){const ks=sonuc.kartlar,fo=O().fiyatOf;let i=0,son=false;const gor=new Set();
    const d=el('div',{class:'pk3Alan',role:'button',tabindex:'0','aria-label':'Sonraki kart'}),bilgi=el('div',{class:'pkBilgi'});
    orta.replaceChildren(d,bilgi);atla.style.visibility='visible';atla.onclick=()=>{son=true;sonucGoster(sonuc,mod);};
    const ro=new ResizeObserver(()=>{if(!d.isConnected||!U){ro.disconnect();return;}U.odak(d.getBoundingClientRect());});ro.observe(d);U.odak(d.getBoundingClientRect());
    const yaz=()=>{const o=ks[i],c=CAT.cards[o.i],t=tier(o),v=fo(c),yeni=sonuc.yeni.has(c[14])&&!gor.has(c[14]);
      alt.replaceChildren(el('span',{class:'pkSay',text:`${i+1} / ${ks.length}`}),document.createTextNode(' · Kaydır ya da dokun'));
      bilgi.replaceChildren(el('div',{class:'ad',text:c[0]}),el('div',{class:'alt'},el('span',{class:'pkNad t'+t,text:nadIsaret(o)}),el('span',{text:o.s==='c'?'Yaygın':o.s==='u'?'Az yaygın':(O().SEV_AD[o.s]||c[3]||'')}),
        o.etk?el('span',{class:'pkEtk',text:o.etk}):null,el('span',{class:'pkFiy',text:v!=null?tlx(v):'fiyat yok'}),yeni?el('span',{class:'pkYeni',text:'YENİ'}):null));
      duyur(`${c[0]}, ${v!=null?tlx(v):'fiyat yok'}`+(yeni?', yeni':''));};
    const at=(yon,hiz)=>{if(son||i>=ks.length)return;gor.add(CAT.cards[ks[i].i][14]);U.at(yon,hiz||0);SES.kay();titre(8);i++;
      if(i>=ks.length){son=true;ro.disconnect();setTimeout(()=>{if(!kapandi&&kok.isConnected)sonucGoster(sonuc,mod);},620);return;}
      yaz();const t=tier(ks[i]);if(t>=3){SES.nadir(t);titre(t>=5?[30,50,30,50,90]:t>=4?[25,40,70]:[20,40]);}};
    let sb=null;
    d.addEventListener('pointerdown',e=>{if(son)return;e.preventDefault();try{d.setPointerCapture(e.pointerId);}catch(_){}sesBaglam();if(!U.tut(e.clientX,e.clientY))return;sb={x:e.clientX,y:e.clientY,t:Date.now(),s:false};SES.tut();});
    d.addEventListener('pointermove',e=>{if(!sb)return;if(Math.hypot(e.clientX-sb.x,e.clientY-sb.y)>7)sb.s=true;if(sb.s)U.tasi(e.clientX,e.clientY);});
    d.addEventListener('pointerup',()=>{if(!sb)return;const b=sb,r=U.birak();sb=null;if(!b.s){at(1);return;}if(Math.abs(r.dx)>.33||Math.abs(r.vx)>1.6&&Math.sign(r.vx)===Math.sign(r.dx))at(r.dx<0?-1:1,r.vx);});
    d.addEventListener('pointercancel',()=>{if(sb){sb=null;U.birak();}});
    tusFn=e=>{if(['Enter',' ','ArrowRight','ArrowLeft'].includes(e.key)){if([kapatB,sesB,atla].includes(document.activeElement))return;e.preventDefault();if(!e.repeat)at(e.key==='ArrowLeft'?-1:1);}};
    yaz();{const t=tier(ks[0]);if(t>=3)SES.nadir(t);}
    setTimeout(()=>{try{d.focus({preventScroll:true});}catch(e){}},60);}

  let UM=null;
  if(AZ.matches)Promise.race([O().fiyatHazir(),new Promise(r=>setTimeout(r,6000))]).then(()=>{if(!kapandi)yirtma(mod);});
  else{ttl.textContent=s[1];const yk=el('div',{class:'pkYuk',text:'Paket hazırlanıyor…'});orta.append(yk);
    (async()=>{const [m,logo,borsi,kr,foto]=await Promise.all([ucModul(),paketResimleri().then(()=>paketFoto(si)||!s[5]?null:resimBekle([px(s[5],500,88),s[5]],1600)),resimBekle(['/img/logo-128.webp'],1500),kirisik(),paketResimleri().then(()=>fotoIndir(si)),Promise.race([O().fiyatHazir(),new Promise(r=>setTimeout(r,6000))]),(document.fonts&&document.fonts.load?document.fonts.load('800 60px "Bricolage Grotesque"').catch(()=>{}):0)]);
      if(kapandi)return;LOGO=logo;FOTO=foto;const ton=foto?fotoTon(foto):setHue(s);kok.style.setProperty('--h',ton);yk.remove();
      if(m)try{UM=m;const y=await m.kur(kok,{hue:ton,logo:borsi,kirisik:kr,indi:()=>SES.kon()});if(kapandi){y.kapat();return;}U=y;kok.classList.add('uc');kok.prepend(masaEl(ton,!!foto));document.documentElement.classList.add('pkAcik');}catch(e){console.warn('3B sahne',e);U=null;kok.classList.remove('uc');kok.querySelectorAll('.pk3b,.pkMasa').forEach(x=>x.remove());}
      yirtma(mod);})();}
  return SAHNE;}

/* ---------- paket şeridi: hazır ışık-gölge görseli + CSS rengi (çizim yükü yok) ---------- */
function fotoTak(p,si){if(p.querySelector('.pkRenk'))return;gercekPaket(p,si);const s=CAT.sets[si],u=s[5]&&px(s[5],220,82);p.classList.add('foto');p.style.setProperty('--h',setHue(s));
  p.append(el('div',{class:'pkRenk'}),el('img',{class:'pkIsik',src:'/img/paket-isik.webp',alt:'',draggable:'false',decoding:'async'}));
  if(u)p.append(el('img',{class:'pkLogo3',src:u,alt:'',loading:'lazy',decoding:'async',draggable:'false',onerror:e=>{e.target.remove();}}));p.append(el('div',{class:'pkAd3',text:s[1].replace(/\s*\(.*\)$/,'')}));
  p.append(el('div',{class:'pkFolyo'}),el('div',{class:'pkParlak'}));folyoHazirla();}

/* ---------- booster sekmesi (paket seçimi) ---------- */
let DIL_SEC=null;
async function ciz(alan){const o=O();alan.replaceChildren(el('div',{class:'muted small',text:'Yükleniyor…'}));
  try{await Promise.all([o.katalogHazir(),paketResimleri()]);}catch(e){}   /* fiyatlar burada beklenmez (28 Aralık 2026): sahne açılırken beklenir */
  alan.replaceChildren();
  const setler=o.paketSetleri();if(!setler.length){alan.append(el('div',{class:'card',text:'Paket açılabilecek set bulunamadı.'}));return;}
  const k=o.kayit.get();
  const enL=setler.filter(i=>!CAT.sets[i][7]),jaL=setler.filter(i=>jaSet(CAT.sets[i]));
  /* Japonca (ya da İngilizce) katalog sayfadan sonra gelir: gelince dil düğmesi çıksın */
  if((!jaL.length||!enL.length)&&window.__ikinciDil&&!ciz.bekliyor){ciz.bekliyor=true;Promise.resolve(window.__ikinciDil).then(()=>{if(alan.isConnected&&alan.querySelector('.pkSecKart')&&!SAHNE&&o.paketSetleri().length!==setler.length)ciz(alan);}).catch(()=>{});}
  if(!DIL_SEC){const ks=k.set&&setler.find(i=>CAT.sets[i][0]===k.set);DIL_SEC=ks!=null?(jaSet(CAT.sets[ks])?'ja':'en'):(DIL==='ja'&&jaL.length?'ja':'en');}
  if(DIL_SEC==='ja'&&!jaL.length)DIL_SEC='en';
  const liste=DIL_SEC==='ja'?jaL:enL;
  let secili=(k.set&&liste.find(i=>CAT.sets[i][0]===k.set));if(secili==null)secili=liste[0];
  const kart=el('div',{class:'card pkSecKart'});
  const dil=el('div',{class:'pkDil',role:'group','aria-label':'Paket dili'});
  [['en','🇬🇧 İngilizce',enL],['ja','🇯🇵 Japonca',jaL]].forEach(([d,t,l])=>{if(!l.length)return;const b=el('button',{type:'button',class:DIL_SEC===d?'on':'','aria-pressed':String(DIL_SEC===d)},t);b.addEventListener('click',()=>{if(DIL_SEC===d)return;DIL_SEC=d;ciz(alan);});dil.append(b);});
  const sel=el('select',{'aria-label':'Bütün setler',style:'max-width:100%'});liste.forEach(i=>{const s=CAT.sets[i];sel.append(el('option',{value:String(i)},s[1]+(s[3]?' ('+String(s[3]).slice(0,4)+')':'')));});
  const serit=el('div',{class:'pkSerit',role:'listbox','aria-label':'Paketler'});seritEgim(serit);
  const bilgi=el('div',{class:'pkSecBilgi'});
  const acB=el('button',{type:'button',class:'btn'},'📦 Paketi aç');
  const hedB=el('button',{type:'button',class:'btn pkHediye'},'🎁 Günün hediye paketi');
  const sanal=SANAL.get();const hediyeAlindi=sanal.g===bugun();
  const yeniCikti=s=>{const t=Date.parse(String(s[3]||'').replace(/\//g,'-'));return t&&Date.now()-t<120*864e5&&Date.now()>=t-864e5;};
  const seritCiz=()=>{serit.replaceChildren();const goster=liste.slice(0,90);if(!goster.includes(secili))goster.unshift(secili);
    goster.forEach(i=>{const s=CAT.sets[i];const b=el('button',{type:'button',role:'option',class:i===secili?'on':'','aria-selected':String(i===secili),title:s[1],'data-si':String(i)},(()=>{const p=paketEl(i);fotoTak(p,i);if(yeniCikti(s))p.append(el('span',{class:'pkCikti',text:'YENİ'}));p.dataset.si=i;return p;})(),el('span',{text:s[1]}));
      b.addEventListener('click',()=>{if(secili===i){acB.click();return;}sec(i);});serit.append(b);});
    requestAnimationFrame(()=>{const on=serit.querySelector('.on');if(on){serit.scrollLeft=on.offsetLeft-serit.clientWidth/2+on.offsetWidth/2;}});};
  /* seçim değişince şerit baştan çizilmez: yalnız işaret taşınır, seçilen paket yumuşakça ortaya kayar */
  const seritSec=()=>{const b=[...serit.children].find(x=>+x.dataset.si===secili);if(!b){seritCiz();return;}
    for(const x of serit.children){const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',String(on));}
    serit.scrollTo({left:b.offsetLeft-serit.clientWidth/2+b.offsetWidth/2,behavior:AZ.matches?'auto':'smooth'});};
  const bilgiCiz=()=>{const s=CAT.sets[secili],p=setIlerleme(secili),pu=(SANAL.get().p[s[0]]||0);
    bilgi.replaceChildren(el('div',{},el('b',{text:s[1]}),el('div',{class:'muted small',text:[s[2],s[3]?String(s[3]).slice(0,4):''].filter(Boolean).join(' · ')})),
      el('div',{class:'bar',title:`Albüm: ${p.var} / ${p.top}`},el('i',{style:`width:${p.top?Math.round(p.var/p.top*100):0}%`})),
      el('div',{class:'small'},`📚 ${p.var} / ${p.top}`),el('div',{class:'small'},`⭐ ${pu} puan`));};
  const sec=i=>{secili=i;sel.value=String(i);const kk=o.kayit.get();kk.set=CAT.sets[i][0];o.kayit.set(kk);
    seritSec();bilgiCiz();oranCiz();fotoIndir(i);};
  sel.value=String(secili);sel.addEventListener('change',()=>sec(+sel.value));
  const yenile=()=>{try{ciz(alan);}catch(e){}};
  acB.addEventListener('click',()=>sahneAc(secili,'normal',yenile));
  if(hediyeAlindi){hedB.disabled=true;hedB.textContent='🎁 Hediye paketi yarın yenilenir';hedB.title='Günde bir hediye paketi açabilirsin';}
  else hedB.addEventListener('click',()=>sahneAc(secili,'hediye',yenile));
  const oran=el('details',{class:'pkOran'});
  const oranCiz=()=>{const acik=oran.open,n=o.paketBoy(secili);const yz=p=>p>=.995?'her pakette':p>=.3?'%'+Math.round(p*100):`yaklaşık ${(1/p)<20?(Math.round(10/p)/10).toLocaleString('tr-TR'):Math.round(1/p).toLocaleString('tr-TR')} pakette 1`;
    oran.replaceChildren(el('summary',{text:'Oranlar ve kurallar'}),el('div',{class:'muted'},
      el('p',{text:`Bu pakette ${n} kart var. Nadir kart çıkma sıklığı:`}),
      el('table',{},...o.oranTablo(secili).map(x=>el('tr',{},el('td',{text:x.ad}),el('td',{text:yz(x.p)})))),
      el('p',{text:'Resmî oran yayınlanmıyor; bunlar toplulukların açtığı paketlerden sayılan yaklaşık oranlardır.'}),
      el('p',{text:'Çok nadiren bütün kartları nadir olan bir Tanrı paketi çıkar. Günün hediye paketinde en az bir ultra nadir ya da üstü kart olur ve Tanrı paketi şansı daha yüksektir.'}),
      el('p',{text:`Her paket o sete ${PUAN_PAKET} ⭐ paket puanı verir. Albümde eksik bir kartı puanla alabilirsin. Bu bir oyundur, gerçek kart vermez ve albüm koleksiyonuna eklenmez.`})));oran.open=acik;};
  kart.append(el('div',{class:'ust'},el('h3',{style:'margin:0;font-size:18px',text:'📦 Paket seç'}),dil),serit,bilgi,
    el('div',{class:'pkAcDug'},acB,hedB),el('div',{style:'margin-top:12px'},el('label',{class:'small muted',text:'Bütün setler'}),sel),oran);
  seritCiz();bilgiCiz();oranCiz();
  /* motor ve dokular boş zamanda önden gelir: "Paketi aç" deyince beklenmez */
  if(!AZ.matches)(window.requestIdleCallback||(f=>setTimeout(f,900)))(()=>{ucModul();kirisik();fotoIndir(secili);},{timeout:3000});
  /* istatistik */
  const b=(o.kayit.get().b)||{},rz=window.kbPaketRozet();
  const ist=el('div',{class:'oyOzet'},
    el('div',{},el('span',{class:'muted small',text:'Açılan paket'}),el('b',{text:String(b.paket||0)})),
    el('div',{},el('span',{class:'muted small',text:'Albümdeki kart'}),el('b',{text:String(rz.tekil)})),
    el('div',{},el('span',{class:'muted small',text:'Toplam değer'}),el('b',{text:tl(b.deger||0)})),
    el('div',{},el('span',{class:'muted small',text:'En değerli çekiliş'}),el('b',{text:b.enIyi?tlx(b.enIyi.v):'—'}),b.enIyi?el('span',{class:'muted small',text:b.enIyi.ad}):null));
  const albumGit=el('button',{type:'button',class:'btn sec'},'📚 Albümü aç');albumGit.addEventListener('click',()=>o.ac('album'));
  alan.append(kart,el('div',{class:'card',style:'margin-top:14px'},el('h3',{style:'margin-top:0;font-size:16px',text:'📊 Paket istatistiklerin'}),ist,
    el('div',{style:'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px'},albumGit,el('span',{class:'muted small',text:'İstatistikler ve albüm bu cihazda saklanır.'}))));
  /* ?paket=ac bağlantısı */
  if(ACILIS){ACILIS=false;setTimeout(()=>acB.click(),200);}
}
let ACILIS=false;

/* ---------- albüm sekmesi ---------- */
let ALBUM_SET=null;
async function albumCiz(alan){const o=O();alan.replaceChildren(el('div',{class:'muted small',text:'Yükleniyor…'}));
  try{await o.katalogHazir();}catch(e){}alan.replaceChildren();
  const s=SANAL.get(),setler=o.paketSetleri();if(!setler.length){alan.append(el('div',{class:'card',text:'Albüm için set bulunamadı.'}));return;}
  const sayac={};Object.keys(s.k).forEach(id=>{const i=BYID[id];if(i==null)return;const si=CAT.cards[i][1];sayac[si]=(sayac[si]||0)+1;});
  const baslanan=setler.filter(i=>sayac[i]).sort((a,b)=>(sayac[b]||0)-(sayac[a]||0));
  const kalan=setler.filter(i=>!sayac[i]);
  if(ALBUM_SET==null||!setler.includes(ALBUM_SET)){const kk=o.kayit.get();const ks=kk.set&&setler.find(i=>CAT.sets[i][0]===kk.set);ALBUM_SET=ks!=null?ks:(baslanan[0]??setler[0]);}
  const rz=window.kbPaketRozet();
  const sel=el('select',{'aria-label':'Albüm seti',style:'max-width:100%'});
  const grp=(ad,l)=>{if(!l.length)return;const og=el('optgroup',{label:ad});l.forEach(i=>{const st=CAT.sets[i],p=sayac[i]?setIlerleme(i,s):null;og.append(el('option',{value:String(i)},st[1]+(st[7]==='ja'?' (JP)':'')+(p?` · ${p.var}/${p.top}`:'')));});sel.append(og);};
  grp('Başladığın setler',baslanan);grp('Diğer setler',kalan);sel.value=String(ALBUM_SET);
  const icerik=el('div');
  const ciz2=()=>{const si=ALBUM_SET,st=CAT.sets[si],s2=SANAL.get(),l=setKartlari(si),p=setIlerleme(si,s2),pu=s2.p[st[0]]||0;
    const grid=el('div',{class:'alGrid'});
    l.forEach(ox=>{const c=CAT.cards[ox.i],id=c[14],n=s2.k[id]||0,t=tier(ox),fiyat=PUAN_FIYAT[t]||35;
      if(n){const b=el('button',{type:'button',class:'alK',title:c[0],'aria-label':`${c[0]}, ${n} adet. Kart sayfasını aç`},resimEl(c,200,false),n>1?el('span',{class:'adet',text:'×'+n}):null);
        b.addEventListener('click',()=>o.kartAcGit(c));grid.append(b);}
      else{const yeter=pu>=fiyat;const b=el('button',{type:'button',class:'alK'+(yeter?'':' alinamaz'),'aria-label':`#${c[2]} eksik. ${fiyat} puanla alınabilir`},
          el('div',{class:'bos'},el('b',{text:'#'+c[2]}),el('span',{class:'pkNad t'+t,style:t>=3?'':'color:inherit',text:nadIsaret(ox)})),el('span',{class:'al',text:`⭐ ${fiyat}`}));
        b.addEventListener('click',()=>{if(!yeter){toast(`Bu kart için ${fiyat} puan gerekiyor, ${pu} puanın var. Bu setten paket açarak puan topla.`);return;}
          if(b.dataset.onay!=='1'){b.dataset.onay='1';b.querySelector('.al').textContent='Almak için tekrar dokun';setTimeout(()=>{if(b.isConnected){b.dataset.onay='';const a=b.querySelector('.al');if(a)a.textContent=`⭐ ${fiyat}`;}},3500);return;}
          const s3=SANAL.get();if((s3.p[st[0]]||0)<fiyat)return;s3.p[st[0]]-=fiyat;s3.k[id]=(s3.k[id]||0)+1;SANAL.set(s3);SES.nadir(3);toast(`${c[0]} albüme eklendi`);ciz2();});
        grid.append(b);}});
    icerik.replaceChildren(...[
      el('div',{class:'pkSecBilgi'},el('div',{},el('b',{text:st[1]}),el('div',{class:'muted small',text:[st[2],st[3]?String(st[3]).slice(0,4):''].filter(Boolean).join(' · ')})),
        el('div',{class:'bar'},el('i',{style:`width:${p.top?Math.round(p.var/p.top*100):0}%`})),el('div',{class:'small'},`📚 ${p.var} / ${p.top}`),el('div',{class:'small'},`⭐ ${pu} puan`)),
      p.top&&p.var>=p.top?el('div',{class:'card',style:'text-align:center;font-weight:800',text:'🏁 Bu seti tamamladın!'}):null,
      el('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},(()=>{const b=el('button',{type:'button',class:'btn'},'📦 Bu setten paket aç');b.addEventListener('click',()=>sahneAc(si,'normal',()=>albumCiz(alan)));return b;})()),
      grid,
      el('div',{class:'muted small',style:'margin-top:10px',text:'Eksik kartlara dokunup paket puanınla alabilirsin. Puanlar sete özeldir.'})].filter(Boolean));};
  sel.addEventListener('change',()=>{ALBUM_SET=+sel.value;ciz2();});
  const sifir=el('button',{type:'button',class:'btn sec',style:'font-size:13px'},'Albümü sıfırla');
  sifir.addEventListener('click',()=>{if(!confirm('Sanal albümdeki bütün kartlar ve paket puanları bu cihazdan silinsin mi?'))return;try{localStorage.removeItem('kb_sanal');}catch(e){}albumCiz(alan);});
  alan.append(el('div',{class:'card'},el('h3',{style:'margin-top:0;font-size:18px',text:'📚 Sanal albüm'}),
    el('div',{class:'alOzet'},el('div',{},el('span',{class:'muted small',text:'Farklı kart'}),el('b',{text:String(rz.tekil)})),
      el('div',{},el('span',{class:'muted small',text:'Açılan kart'}),el('b',{text:String(s.n||0)})),
      el('div',{},el('span',{class:'muted small',text:'Başlanan set'}),el('b',{text:String(baslanan.length)})),
      el('div',{},el('span',{class:'muted small',text:'Tamamlanan set'}),el('b',{text:String(rz.tam)}))),
    el('label',{class:'small muted',text:'Set'}),sel,icerik,
    el('div',{style:'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px'},sifir,el('span',{class:'muted small',text:'Albüm bu cihazda saklanır, gerçek koleksiyonuna eklenmez.'}))));
  ciz2();}

window.kbPaket={resimHazir:paketResimleri,fotoVar:i=>!!paketFoto(i),kucukPaket:i=>{const p=paketEl(i);fotoTak(p,i);return p;},ciz,albumCiz,sahneAc,paketUret,setIlerleme,acilis(){ACILIS=true;}};
})();
