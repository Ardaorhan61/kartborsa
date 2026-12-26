/* ===== 21 Aralık 2026: "Parlak Albüm" — Albüm tasarımının (tasarim-3) canlı, belirgin hâli. Sadece görünüm + ana sayfa vitrini + kart detayı düzeni.
   Arda: "siteyi biraz daha güzelleştirelim" → ana sayfa vitrini, kart detayı, küçük cilalar, renk/tema; "belirgin değişsin".
   - body'ye .parlak sınıfı eklenir; tüm stiller body.t3.parlak altında → 4 palet (lacivert/kırmızı/yeşil/mor) ve açık tema değişkenlerle çalışır.
   - Kapatmak için: tarayıcıda localStorage kb_parlak="0" ya da adrese ?parlak=0 (o tarayıcıda kalıcı). Dosyayı index.html'den çıkarınca tamamen kalkar.
   - Ana sayfa (#catArea'daki .kbhero görününce): "Keşfet" kısayolları + "en yeni setin en değerli kartları" vitrini.
   - Kart detayı: ad altında set/numara/nadirlik çipleri, görsel sütunu yapışkan, sekmeler segment düğme.
   - Telefonda ağır efekt yok (bulanıklaştırma yalnız geniş ekranda, animasyonlar transform/opacity). */
(function(){
'use strict';
try{const q=new URLSearchParams(location.search).get('parlak');if(q==='0'||q==='1')localStorage.setItem('kb_parlak',q);}catch(e){}
let kapali=false;try{kapali=localStorage.getItem('kb_parlak')==='0';}catch(e){} /* 21 Aralık 2026: herkese açık; ?parlak=0 o tarayıcıda kapatır */
if(kapali||!document.body.classList.contains('t3')||typeof el!=='function')return;
document.body.classList.add('parlak');

const css=`
/* ---------- zemin ve yüzeyler ---------- */
body.t3.parlak{--parlak-a:color-mix(in srgb,var(--accent) 16%,transparent);--parlak-b:color-mix(in srgb,var(--accent2,#7FD8F0) 14%,transparent);--yuzey:color-mix(in srgb,var(--panel) 88%,#fff 4%);--kenar2:color-mix(in srgb,var(--line) 70%,var(--accent2,#7FD8F0) 30%)}
body.t3.parlak:not(.acik){background:radial-gradient(1100px 620px at 8% -8%,var(--parlak-a),transparent 62%),radial-gradient(900px 560px at 100% 4%,var(--parlak-b),transparent 60%),var(--bg)!important;background-repeat:no-repeat!important}
body.t3.parlak.acik{background:radial-gradient(1100px 620px at 8% -8%,color-mix(in srgb,var(--accent) 12%,transparent),transparent 62%),var(--bg)!important;background-repeat:no-repeat!important}
@media (min-width:900px){body.t3.parlak header{background:color-mix(in srgb,var(--bg) 80%,transparent)!important;backdrop-filter:blur(12px) saturate(1.2)!important;-webkit-backdrop-filter:blur(12px) saturate(1.2)!important}}
body.t3.parlak .card,body.t3.parlak .kbhero,body.t3.parlak .kbbox,body.t3.parlak .settile,body.t3.parlak .settile::before{background:linear-gradient(180deg,var(--yuzey),var(--panel))!important}
body.t3.parlak .card,body.t3.parlak .kbbox{border:1px solid var(--kenar2)!important;border-radius:16px;box-shadow:0 18px 40px -28px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.05)}
body.t3.parlak.acik .card,body.t3.parlak.acik .kbbox{box-shadow:0 14px 34px -26px rgba(19,32,58,.45)}
body.t3.parlak .kbhero{border:1px solid var(--kenar2)!important;border-radius:22px;position:relative;overflow:hidden;box-shadow:0 30px 60px -40px rgba(0,0,0,.9)}
body.t3.parlak .kbhero::before{display:block!important;content:'';position:absolute;inset:auto -10% -60% 40%;height:120%;background:radial-gradient(closest-side,var(--parlak-a),transparent);pointer-events:none}
body.t3.parlak .kbhero h2 em{display:inline-block;padding:0 .08em .06em 0;margin-right:-.08em;background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 50%,#ff7a59))!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important}
body.t3.parlak .hero h2{display:inline-block;padding:0 .06em .08em 0;background:linear-gradient(90deg,var(--text) 30%,color-mix(in srgb,var(--accent) 70%,var(--text)));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}

/* ---------- düğmeler ---------- */
body.t3.parlak .btn:not(.sec):not(.danger):not(.wa){background:linear-gradient(180deg,color-mix(in srgb,var(--etiket) 82%,#fff),var(--etiket));box-shadow:0 8px 20px -10px color-mix(in srgb,var(--etiket) 70%,transparent),inset 0 -2px 0 rgba(0,0,0,.12);border-radius:10px;transition:transform .12s,box-shadow .12s}
body.t3.parlak .btn:not(.sec):not(.danger):not(.wa):hover:not(:disabled){transform:translateY(-1px);box-shadow:0 12px 24px -10px color-mix(in srgb,var(--etiket) 80%,transparent),inset 0 -2px 0 rgba(0,0,0,.12)}
body.t3.parlak .btn.sec{border-radius:10px;border:1px solid var(--kenar2);background:color-mix(in srgb,var(--panel2) 55%,transparent)}
body.t3.parlak .btn.sec:hover:not(:disabled){border-color:var(--accent);background:var(--panel2)}
body.t3.parlak input,body.t3.parlak select,body.t3.parlak textarea{border-width:1px;border-color:var(--kenar2);border-radius:10px}
body.t3.parlak #v-katalog>.card:first-of-type{box-shadow:0 22px 50px -34px rgba(0,0,0,.9),0 0 0 1px color-mix(in srgb,var(--accent) 14%,transparent)}
body.t3.parlak #cq:focus{box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 22%,transparent)!important}

/* ---------- menü ---------- */
body.t3.parlak header nav button.on{background:color-mix(in srgb,var(--accent) 14%,var(--panel2))!important;box-shadow:inset 0 -3px 0 var(--accent),0 6px 16px -12px var(--accent)}
body.t3.parlak .kbtema{border-width:1px;border-color:var(--kenar2);border-radius:10px}

/* ---------- kart kutuları (albüm cebi) ---------- */
body.t3.parlak .cgrid{background:linear-gradient(180deg,var(--yuzey),var(--panel));border:1px solid var(--kenar2);border-radius:8px 18px 18px 8px;box-shadow:0 24px 50px -36px rgba(0,0,0,.9)}
body.t3.parlak .ctile{transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s,border-color .18s;border-radius:6px}
@media (hover:hover){body.t3.parlak .ctile:hover{transform:translateY(-4px)!important;box-shadow:0 16px 30px -16px rgba(0,0,0,.8),0 0 0 1px color-mix(in srgb,var(--accent) 40%,transparent);border-color:color-mix(in srgb,var(--accent) 45%,var(--cep-p))}}
body.t3.parlak .kbfan .ctile:hover{transform:none!important;box-shadow:none}
body.t3.parlak .ctile .cimg{box-shadow:0 6px 14px -6px rgba(0,0,0,.6)}
body.t3.parlak .cval>span:first-child{box-shadow:0 3px 0 rgba(0,0,0,.3),0 8px 16px -8px color-mix(in srgb,var(--etiket) 70%,transparent)}

/* ---------- set kutuları ---------- */
body.t3.parlak .settile{border:1px solid var(--kenar2)!important;transition:transform .18s,box-shadow .18s,border-color .18s}
body.t3.parlak .settile::before{border:1px solid var(--kenar2)!important;border-bottom:0!important}
@media (hover:hover){body.t3.parlak .settile:hover{transform:translateY(-3px);box-shadow:0 18px 34px -20px rgba(0,0,0,.85);border-color:var(--accent)!important}
  body.t3.parlak .settile:hover .setlogo img{transform:scale(1.05)!important}}
body.t3.parlak .setlogo{background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--sc,var(--accent)) 22%,var(--panel2)),var(--panel2))!important;border-radius:10px}
body.t3.parlak .setlogo img{transition:transform .25s}
body.t3.parlak .kbseri{border-radius:12px!important}
@media (max-width:760px){body.t3.parlak #catArea>.sets{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;padding:4px 2px 12px;scrollbar-width:none}
  body.t3.parlak #catArea>.sets::-webkit-scrollbar{display:none}
  body.t3.parlak #catArea>.sets>.settile{flex:0 0 72%;scroll-snap-align:start}}

/* ---------- ana sayfa: keşfet + vitrin ---------- */
.pkKesfet{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin:16px 0 6px}
.pkKesfet button{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;padding:16px 16px 15px;border-radius:16px;border:1px solid var(--kenar2);color:var(--text);cursor:pointer;
  background:linear-gradient(150deg,color-mix(in srgb,var(--k) 30%,var(--panel)) 0%,var(--panel) 70%);transition:transform .16s,box-shadow .16s,border-color .16s;font:inherit}
.pkKesfet button::after{content:'';position:absolute;right:-26px;top:-26px;width:90px;height:90px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--k) 45%,transparent),transparent);pointer-events:none}
.pkKesfet .ik2{font-size:24px;line-height:1}
.pkKesfet b{font:800 16px/1.2 "Bricolage Grotesque",Figtree,sans-serif}
.pkKesfet small{color:var(--muted);font-size:12.5px;line-height:1.3}
@media (hover:hover){.pkKesfet button:hover{transform:translateY(-3px);border-color:var(--k);box-shadow:0 16px 30px -18px color-mix(in srgb,var(--k) 80%,transparent)}}
@media (max-width:900px){.pkKesfet{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:560px){.pkKesfet{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-left:-2px;padding:2px 2px 8px}.pkKesfet::-webkit-scrollbar{display:none}
  .pkKesfet button{flex:0 0 46%;scroll-snap-align:start;padding:13px}}
.pkVitrin{margin:22px 0 8px;border-radius:22px;padding:20px 0 16px 20px;border:1px solid var(--kenar2);position:relative;overflow:hidden;
  background:radial-gradient(700px 300px at 0% 0%,color-mix(in srgb,var(--accent) 16%,transparent),transparent 70%),linear-gradient(180deg,var(--yuzey),var(--panel))}
.pkVitrin .pvBas{display:flex;align-items:center;gap:14px;padding-right:20px;margin-bottom:14px;flex-wrap:wrap}
.pkVitrin .pvBas .pvLogo{height:42px;display:flex;align-items:center}
.pkVitrin .pvBas .pvLogo img{max-height:42px;width:auto}
.pkVitrin .pvBas h3{margin:0;font:800 22px/1.15 "Bricolage Grotesque",Figtree,sans-serif}
.pkVitrin .pvBas .muted{font-size:13px}
.pkVitrin .pvBas .pvGit{margin-left:auto}
.pkSerit{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;padding:4px 20px 14px 2px;scrollbar-width:thin}
.pkSerit::-webkit-scrollbar{height:8px}.pkSerit::-webkit-scrollbar-thumb{background:var(--line);border-radius:8px}
.pkKart{flex:0 0 168px;min-width:0;box-sizing:border-box;scroll-snap-align:start;cursor:pointer;position:relative;border-radius:12px;padding:8px 8px 10px;background:color-mix(in srgb,var(--panel2) 60%,transparent);border:1px solid var(--kenar2);transition:transform .16s,border-color .16s,box-shadow .16s}
@media (hover:hover){.pkKart:hover{transform:translateY(-4px) rotate(-.6deg);border-color:var(--accent);box-shadow:0 18px 30px -18px rgba(0,0,0,.85)}}
.pkKart .pkImg{aspect-ratio:63/88;border-radius:7px;overflow:hidden;background:var(--panel2);box-shadow:0 8px 18px -10px rgba(0,0,0,.8)}
.pkKart .pkImg img{width:100%;height:100%;object-fit:cover;display:block}
.pkKart .pkSira{position:absolute;left:2px;top:2px;z-index:2;min-width:26px;height:26px;border-radius:9px;display:grid;place-items:center;font:800 13px "Bricolage Grotesque",sans-serif;background:var(--text);color:var(--bg);box-shadow:0 4px 10px -4px rgba(0,0,0,.7)}
.pkKart .pkGorsel{position:relative}
.pkKart .pkFiyat{position:absolute;right:-6px;bottom:-9px;z-index:2;background:var(--etiket);color:var(--murekkep);font:800 15px/1 "Bricolage Grotesque",sans-serif;padding:5px 8px 6px;border-radius:3px;transform:rotate(-3deg);box-shadow:0 3px 0 rgba(0,0,0,.28)}
.pkKart .pkAd{margin-top:14px;font:700 13.5px/1.25 Figtree,sans-serif;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.pkKart .pkNad{font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:560px){.pkVitrin{padding:16px 0 12px 14px;border-radius:18px}.pkKart{flex-basis:142px}.pkVitrin .pvBas{flex-wrap:nowrap;gap:10px;padding-right:14px}.pkVitrin .pvBas>div:nth-child(2){flex:1;min-width:0}.pkVitrin .pvBas h3{font-size:17px}.pkVitrin .pvBas .pvLogo{height:30px}.pkVitrin .pvBas .pvLogo img{max-height:30px;max-width:70px}.pkVitrin .pvGit{padding:7px 10px;font-size:13px;white-space:nowrap}}

/* ---------- kart detayı ---------- */
body.t3.parlak .modal>.card{border:1px solid var(--kenar2)!important;border-radius:22px;box-shadow:0 40px 90px -40px rgba(0,0,0,.95)!important;
  background:radial-gradient(800px 400px at 0% 0%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 70%),linear-gradient(180deg,var(--yuzey),var(--panel))!important}
body.t3.parlak .modal{background:color-mix(in srgb,var(--bg) 80%,rgba(0,0,0,.5))}
@media (min-width:900px){body.t3.parlak .modal{backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}}
.pkCipler{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}
.pkCip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;border:1px solid var(--kenar2);background:color-mix(in srgb,var(--panel2) 65%,transparent);font:600 12.5px Figtree,sans-serif;color:var(--text);white-space:nowrap;cursor:default}
.pkCip img{height:16px;width:auto}
.pkCip.tik{cursor:pointer}.pkCip.tik:hover{border-color:var(--accent)}
body.t3.parlak .detail>div:first-child .cimg{border-radius:14px;box-shadow:0 30px 60px -30px rgba(0,0,0,.95),0 0 0 1px rgba(255,255,255,.1),0 0 80px -30px var(--accent)}
body.t3.parlak .kdsek{display:flex;gap:4px;padding:4px;border-radius:14px;background:color-mix(in srgb,var(--bg) 60%,transparent);border:1px solid var(--kenar2)}
body.t3.parlak .kdsek button{flex:1;border:0!important;border-radius:10px!important;background:none!important;box-shadow:none!important;padding:9px 10px!important;font:700 14px Figtree,sans-serif;color:var(--muted);transition:background .15s,color .15s}
body.t3.parlak .kdsek button.on,body.t3.parlak .kdsek button[aria-selected=true]{background:var(--etiket)!important;color:var(--murekkep)!important;box-shadow:0 6px 16px -10px var(--etiket)!important}
body.t3.parlak .mtile,body.t3.parlak .buybox,body.t3.parlak .spark{border:1px solid var(--kenar2)!important;border-radius:14px!important;background:color-mix(in srgb,var(--bg) 55%,transparent)!important}
body.t3.parlak .kbKars{border-color:var(--kenar2);border-radius:14px;background:color-mix(in srgb,var(--bg) 55%,transparent)}
body.t3.parlak .kdbar{border-top:1px solid var(--kenar2);background:color-mix(in srgb,var(--panel) 92%,transparent)}

/* ---------- küçük cilalar ---------- */
body.t3.parlak ::selection{background:color-mix(in srgb,var(--accent) 45%,transparent);color:var(--text)}
body.t3.parlak{scrollbar-color:var(--line) transparent}
body.t3.parlak .series{letter-spacing:-.02em}
body.t3.parlak .toast{border-radius:12px;box-shadow:0 18px 40px -16px rgba(0,0,0,.7)}
body.t3.parlak footer{border-top:1px solid var(--kenar2)}
@media (prefers-reduced-motion:reduce){body.t3.parlak .ctile,body.t3.parlak .settile,.pkKesfet button,.pkKart{transition:none!important;transform:none!important}}
`;
const st=document.createElement('style');st.id='tasarim-parlak';st.textContent=css;document.head.appendChild(st);

/* ---------- ana sayfa: Keşfet + vitrin ---------- */
const oyunAc=k=>{try{if(window.kbOyunlar&&window.kbOyunlar.ac)window.kbOyunlar.ac(k);else go('oyun');}catch(e){}};
function kesfet(){
  const t=[
    ['📷','Kartını tara','Kamerayı tut, kart ve fiyatı çıksın','#5BC8F5',()=>{const b=document.getElementById('taraBtn');if(b)b.click();}],
    ['📦','Booster aç','Sanal paket aç, şansını dene','#FFB547',()=>oyunAc('booster')],
    ['❓','Bu kart hangisi?','Her gün yeni bir bilmece','#B48CFF',()=>oyunAc('gunun')],
    ['📈','Piyasa','Yükselenler, düşenler, grafikler','#5BE49B',()=>go('piyasa')],
    ['📍','Harita','Dükkanlar ve turnuvalar','#FF7A85',()=>go('harita')]];
  return el('div',{class:'pkKesfet',role:'navigation','aria-label':'Keşfet'},...t.map(([e,b,s,k,f])=>el('button',{type:'button',style:'--k:'+k,onclick:f},el('span',{class:'ik2',text:e}),el('b',{text:b}),el('small',{text:s}))));
}
const VIT=new Map();
function sonSet(){
  /* aktif dildeki en yeni normal set (özel koleksiyon/promo/McDonald's değil), en az 30 kart */
  let en=null;
  CAT.sets.forEach((s,i)=>{try{if(setDil(s)!==DIL)return;if(typeof ozMu==='function'&&ozMu(s))return;if(/promo|mcdonald|trainer kit|jumbo|futsal/i.test(s[1]+' '+(s[2]||'')))return;
    const n=CAT.setKartlari&&CAT.setKartlari[i]?CAT.setKartlari[i].kartlar.length:0;if(n<30)return;if(!en||String(s[3]||'')>String(CAT.sets[en][3]||''))en=i;}catch(e){}});
  return en;}
function vitrinVerisi(){
  const k=DIL+'|'+CAT.cards.length+'|'+(typeof OZET!=='undefined'&&OZET?1:0);if(VIT.has(k))return VIT.get(k);
  const si=sonSet();if(si==null){VIT.set(k,null);return null;}
  const ids=(CAT.setKartlari[si]&&CAT.setKartlari[si].kartlar)||[];const l=[];
  ids.forEach(i=>{const c=CAT.cards[i];if(!c||!c[13])return;let v=null;try{const mv=OZET?mainValue(OZET.c[c[14]]):null;v=mv?mv.tl:null;}catch(e){}l.push({i,v,r:typeof rarSeviye==='function'?rarSeviye(c[3]):0});});
  l.sort((a,b)=>(b.v||0)-(a.v||0)||b.r-a.r);
  const r={si,kartlar:l.slice(0,12)};VIT.set(k,r);return r;}
function vitrinKutusu(){
  const d=vitrinVerisi();if(!d||!d.kartlar.length)return null;const s=CAT.sets[d.si];
  const logo=s[5]?pxImg(s[5],200,85,{alt:s[1]+' logosu'}):null;
  const serit=el('div',{class:'pkSerit'});
  d.kartlar.forEach((x,n)=>{const c=CAT.cards[x.i];let im;try{im=pxImg(imgLarge(c),320,82,{alt:c[0],loading:'lazy'});}catch(e){im=el('div');}
    serit.append(el('div',{class:'pkKart',role:'button',tabindex:'0',onclick:()=>openCard(x.i),onkeydown:e=>{if(e.key==='Enter')openCard(x.i);}},
      el('span',{class:'pkSira',text:String(n+1)}),el('div',{class:'pkGorsel'},el('div',{class:'pkImg'},im),x.v!=null?el('span',{class:'pkFiyat',text:tlx(x.v)}):null),
      el('div',{class:'pkAd',text:c[0]}),el('div',{class:'pkNad',text:'#'+c[2]+(c[3]?' · '+c[3]:'')})));});
  return el('section',{class:'pkVitrin'},
    el('div',{class:'pvBas'},logo?el('div',{class:'pvLogo'},logo):null,
      el('div',{},el('h3',{text:`${s[1]}: en değerli kartlar`}),el('div',{class:'muted',text:(s[3]?fmtDate(s[3])+' · ':'')+'en yeni set'})),
      el('button',{class:'btn sec pvGit',type:'button',onclick:()=>openSet(d.si)},'Seti aç →')),serit);
}
function anaSayfaSus(){
  const area=document.getElementById('catArea');if(!area)return;
  const dene=()=>{const h=area.querySelector('.kbhero');if(!h||area.querySelector('.pkKesfet'))return;
    try{h.after(kesfet());const v=vitrinKutusu();if(v){const sonra=area.querySelector('.hizliekle')||h.nextSibling;(sonra&&sonra.parentNode?sonra:h).after(v);}}catch(e){console.warn('vitrin',e);}};
  let bek=0;new MutationObserver(()=>{if(bek)return;bek=1;requestAnimationFrame(()=>{bek=0;dene();});}).observe(area,{childList:true,subtree:true});dene();
}

/* ---------- kart detayı: çipler ---------- */
const _ocn=window.openCardNow;
if(typeof _ocn==='function')window.openCardNow=function(i){const r=_ocn.apply(this,arguments);
  try{const c=CAT.cards[i],b=document.getElementById('modalBody'),h=b&&b.querySelector('h2');
    if(c&&h&&!b.querySelector('.pkCipler')){const s=CAT.sets[c[1]]||[];const cip=el('div',{class:'pkCipler'});
      cip.append(el('span',{class:'pkCip tik',title:'Seti aç',onclick:()=>{try{closeModal();openSet(c[1]);}catch(e){}}},s[6]?pxImg(s[6],32,85,{alt:''}):null,el('span',{text:s[1]||''})));
      if(c[2])cip.append(el('span',{class:'pkCip',text:'#'+c[2]+(s[4]?' / '+s[4]:'')}));
      if(c[3])cip.append(el('span',{class:'pkCip'},typeof RAR_G!=='undefined'&&typeof rarSeviye==='function'?el('span',{style:'color:var(--accent)',text:RAR_G[rarSeviye(c[3])]||''}):null,el('span',{text:c[3]})));
      if(c[7]&&typeof tipPill==='function'){const t=tipPill(c[7]);if(t)cip.append(t);}
      if(s[3])cip.append(el('span',{class:'pkCip',text:String(s[3]).slice(0,4)}));
      const fy=b.querySelector('.kbbasfiyat');(fy||h).after(cip);}}catch(e){console.warn('pkCip',e);}
  return r;};

anaSayfaSus();
window.kbParlak={kapat:()=>{try{localStorage.setItem('kb_parlak','0');}catch(e){}location.reload();}};
})();
