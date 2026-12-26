/* ===== 27 Aralık 2026: "Rahat kullanım" katmanı (yalnız görünüm ve kısayollar; veriye dokunmaz) =====
   - Telefon: üst çubuk iki kısa satır, süzgeçler tek düğmenin arkasında, alt menünün ortasında Tara düğmesi, Oyunlar alt menüde.
     Renk paleti, açık/koyu tema ve kar "Daha fazla" içine taşındı.
   - Ana sayfa: gerçek paketlerle "Paket aç" rafı (paket-ac.js / paket-resim.json).
   Kaldırmak için index.html'deki <script src="/tasarim-rahat.js"> satırını silmek yeterli (IK listesi: index.html sade-2026-js). */
(function(){
'use strict';
if(!document.body.classList.contains('t3')||typeof el!=='function')return;
document.body.classList.add('rahat');
const T='body.t3.rahat';
const css=`
#navTara,#kbSuzBtn,#kbGorunum{display:none}#kbSuzBtn b[hidden]{display:none!important}
@media (max-width:760px){
  ${T} header .bar{padding:8px 12px 0;row-gap:6px}
  ${T} header .kbtemalar .kbtema:not(#kbDilBtn){display:none!important}
  ${T} header .kbtemalar .kbtema{height:38px;width:auto;min-width:40px;padding:0 8px}
  ${T} #oyunSec{flex:1 1 0!important;width:auto!important;min-width:0;overflow-x:auto;scrollbar-width:none}
  ${T} #oyunSec::-webkit-scrollbar{display:none}
  ${T} #oyunSec button{padding:9px 10px 8px!important;white-space:nowrap}
  ${T} #dilSec{margin:0 0 4px auto!important;flex:0 0 auto;align-self:center}
  ${T} #dilSec button{min-width:40px!important;padding:6px 8px!important}
  ${T} main{padding-top:14px}
  ${T} .hero h2{font-size:26px}
  /* arama kutusu: yazı alanı geniş, tarama düğmesi yalnız simge */
  ${T} #taraBtn{font-size:0!important;padding:0 14px!important;min-width:52px}
  ${T} #taraBtn svg{width:24px;height:24px;margin:0!important}
  ${T} #v-katalog>.card:first-of-type{padding:12px}
  ${T} #kbSuzBtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:42px;margin-top:8px;border:1px solid var(--kenar2,var(--line));border-radius:10px;background:none;color:var(--text);font:700 14px Figtree,Inter,sans-serif;cursor:pointer}
  ${T} #kbSuzBtn::after{content:'';width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:translateY(-2px) rotate(45deg);transition:transform .18s}
  ${T} #kbSuzBtn[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}
  ${T} #kbSuzBtn b{background:var(--accent);color:#111;border-radius:999px;min-width:20px;height:20px;display:grid;place-items:center;font-size:12px}
  ${T} .kbSuz:not(.acik){display:none!important}
  /* alt menü: Kartlar · Piyasa · Tara · Oyunlar · Daha fazla */
  ${T}:not(.pazarGenel) header nav button:is(#_,[data-v=al],[data-v=ver]):not(.y){display:none!important}
  ${T}:not(.pazarGenel) header nav button:is(#_,[data-v=oyun]):not(.y){display:flex!important;order:4}
  ${T}:not(.pazarGenel) header nav button[data-v=katalog]{order:1}
  ${T}:not(.pazarGenel) header nav button[data-v=piyasa]{order:2}
  ${T}:not(.pazarGenel) header nav #navTara{display:flex;order:3;position:relative;color:var(--text);overflow:visible;padding-top:30px!important;justify-content:flex-end!important}
  ${T} header nav{overflow:visible!important}
  ${T} header nav #navTara::before{content:none!important}
  ${T} #navTara i{position:absolute;left:50%;top:-23px;width:50px;height:50px;margin-left:-25px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,color-mix(in srgb,var(--etiket,#ffcf4d) 82%,#fff),var(--etiket,#ffcf4d));color:#141a33;box-shadow:0 0 0 5px var(--bg),0 10px 20px -6px rgba(0,0,0,.7)}
  ${T} #navTara i svg{width:26px;height:26px}
  ${T} #navTara:active i{transform:scale(.94)}
  ${T} #kbDaha .ic{max-height:calc(100dvh - 120px);overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:1fr 1fr;gap:4px}
  ${T} #kbDaha .ic button{min-height:54px;padding:8px 10px;font-size:15px;gap:10px;background:var(--panel2)}
  ${T} #kbDaha #kbGorunum{display:flex;grid-column:1/-1;gap:4px}
  ${T} #kbDaha #kbGorunum button{flex:1;justify-content:center;font-size:13.5px;gap:6px;padding:8px 4px;white-space:nowrap}
}
@media (max-width:430px){${T} #oyunSec button svg,${T} #oyunSec button .ik{display:none}}
/* başlıklardaki simgeler, renk geçişli yazı yüzünden görünmüyordu */
${T} h2 svg.ik,${T} h3 svg.ik{color:var(--accent)}
/* ---------- ana sayfa: paket rafı ---------- */
.rfRaf{margin:22px 0 8px;border-radius:22px;padding:18px 0 14px 18px;border:1px solid var(--kenar2,var(--line));overflow:hidden;position:relative;background:radial-gradient(600px 260px at 100% 0%,color-mix(in srgb,#ffb547 18%,transparent),transparent 70%),linear-gradient(180deg,var(--yuzey,var(--panel)),var(--panel))}
.rfBas{display:flex;align-items:center;gap:12px;padding-right:18px;margin-bottom:6px}
.rfBas h3{margin:0;font:800 22px/1.15 "Bricolage Grotesque",Figtree,sans-serif}
.rfBas .btn{margin-left:auto;white-space:nowrap}
.rfSira{display:flex;gap:16px;overflow-x:auto;padding:14px 18px 10px 4px;scroll-snap-type:x proximity;scrollbar-width:none;overscroll-behavior-x:contain}
.rfSira::-webkit-scrollbar{display:none}
.rfPak{flex:0 0 128px;scroll-snap-align:start;border:0;background:none;padding:0;color:var(--text);font:700 13px/1.25 Figtree,sans-serif;cursor:pointer;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-start}
.rfPak .pkPak{width:128px;margin-bottom:9px;transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.rfPak span.a{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
@media (hover:hover){.rfPak:hover .pkPak{transform:translateY(-6px) rotate(-1.5deg)}}
@media (max-width:560px){.rfRaf{border-radius:18px;padding:14px 0 10px 14px}.rfBas h3{font-size:18px}.rfPak{flex-basis:104px}.rfPak .pkPak{width:104px}.rfSira{gap:12px}}
@media (prefers-reduced-motion:reduce){.rfPak .pkPak{transition:none}}
`;
const st=document.createElement('style');st.id='tasarim-rahat';st.textContent=css;document.head.appendChild(st);
if(window.KB_PAZAR_GENEL)document.body.classList.add('pazarGenel');

/* ---------- alt menü: Tara ---------- */
const KAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="8" y="6.5" width="8" height="11" rx="1.2"/></svg>';
const nav=document.querySelector('header nav');
if(nav&&!document.getElementById('navTara')){const i=el('i');i.innerHTML=KAM;const b=el('button',{type:'button',id:'navTara','aria-label':'Kart tara'},i,'Tara');b.addEventListener('click',()=>{try{openTara();}catch(e){console.warn(e);}});nav.append(b);}

/* ---------- süzgeçler ---------- */
(function(){const s=document.getElementById('cSet'),satir=s&&s.closest('.row');if(!satir||document.getElementById('kbSuzBtn'))return;satir.classList.add('kbSuz');
  const say=el('b',{hidden:''}),b=el('button',{type:'button',id:'kbSuzBtn','aria-expanded':'false'},'Süz: set, nadirlik, tür',say);satir.before(b);
  const guncel=()=>{const n=[...satir.querySelectorAll('select')].filter(x=>x.value&&x.selectedIndex>0).length+[...satir.querySelectorAll('input[type=checkbox]')].filter(x=>x.checked).length;say.textContent=String(n);say.hidden=!n;};
  b.addEventListener('click',()=>{const a=satir.classList.toggle('acik');b.setAttribute('aria-expanded',String(a));});satir.addEventListener('change',guncel);
  const _os=window.openSet;if(typeof _os==='function')window.openSet=function(){const r=_os.apply(this,arguments);setTimeout(guncel,50);return r;};guncel();})();

/* ---------- Daha fazla: görünüm düğmeleri ---------- */
(function(){const kat=document.getElementById('kbDaha');if(!kat)return;const ic=kat.querySelector('.ic');
  new MutationObserver(()=>{if(!kat.classList.contains('on')||ic.querySelector('#kbGorunum'))return;
    const k=document.querySelector('.kbtemalar');if(!k)return;const s=el('div',{id:'kbGorunum'});
    [...k.querySelectorAll('.kbtema:not(#kbDilBtn)')].forEach(o=>{const ad=o.id==='kbPaletBtn'?'Renkler':o.id==='kbTemaBtn'?(document.body.classList.contains('acik')?'Koyu tema':'Açık tema'):'Kar';
      const b=el('button',{type:'button',role:'menuitem'});b.innerHTML=o.innerHTML;b.append(' '+ad);b.addEventListener('click',e=>{e.stopPropagation();kat.classList.remove('on');document.getElementById('navDaha')?.setAttribute('aria-expanded','false');scrollTo({top:0});setTimeout(()=>o.click(),30);});s.append(b);});
    if(s.children.length)ic.append(s);}).observe(kat,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});})();

/* ---------- ana sayfa: paket rafı ---------- */
let RAF=null,RAF_DIL=null;
function rafYap(){const P=window.kbPaket,O=window.kbOyunlar;if(!P||!P.kucukPaket||!O||(typeof DIL!=='undefined'&&!['en','ja'].includes(DIL)))return null;
  const l=O.paketSetleri().filter(i=>(CAT.sets[i][7]==='ja')===(DIL==='ja')&&P.fotoVar(i)).slice(0,14);if(l.length<4)return null;
  const sira=el('div',{class:'rfSira'});
  l.forEach(i=>{const b=el('button',{type:'button',class:'rfPak','aria-label':CAT.sets[i][1]+' paketi aç'},P.kucukPaket(i),el('span',{class:'a',text:CAT.sets[i][1]}));b.addEventListener('click',()=>P.sahneAc(i,'normal'));sira.append(b);});
  return el('section',{class:'rfRaf'},el('div',{class:'rfBas'},el('div',{},el('h3',{text:'Paket aç'}),el('div',{class:'muted small',text:'Gerçek paketler, sanal kartlar. Dokun ve yırt.'})),el('button',{type:'button',class:'btn sec',onclick:()=>O.ac('booster')},'Tüm paketler')),sira);}
(function(){const area=document.getElementById('catArea');if(!area)return;let bek=0,hazir=false;
  const dene=()=>{const h=area.querySelector('.pkKesfet');if(!h||!hazir||area.querySelector('.rfRaf'))return;try{if(!RAF||RAF_DIL!==DIL){RAF=rafYap();RAF_DIL=DIL;}if(RAF)h.after(RAF);}catch(e){console.warn('raf',e);}};
  new MutationObserver(()=>{if(bek)return;bek=1;requestAnimationFrame(()=>{bek=0;dene();});}).observe(area,{childList:true});
  const kur=async()=>{try{await window.__katalog;await window.kbPaket?.resimHazir?.();}catch(e){}hazir=true;dene();};
  (window.requestIdleCallback||(f=>setTimeout(f,600)))(kur,{timeout:2500});})();
})();
