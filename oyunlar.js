/* ===== 20 Aralık 2026: Oyunlar (sanal booster açma, Günün kartı, Hangisi daha pahalı?) + kart detayında "Nerede kaç para?" kutusu =====
   index.html sonunda <script src="/oyunlar.js" defer> ile yüklenir. Menüde "Oyunlar" (data-v="oyun").
   - Booster açma: yalnız Pokémon (İngilizce ve Japonca setler). Oranlar YAKLAŞIK: gerçek paket oranları sete göre değişir, arayüz bunu söyler.
     Kart değeri = sitedeki piyasa değeri (OZET, TCGplayer/Cardmarket). Sanal paket koleksiyona eklenmez.
   - Günün kartı: herkes için aynı kart (İstanbul tarihi + katalogdan sabit havuz). Bulanık resim, 4 seçenek, 3 hak. Seri cihazda saklanır.
   - Hangisi daha pahalı?: fiyatı olan iki kart, pahalı olanı seç; en iyi seri cihazda.
   - Rozetler: window.kbOyunRozet() → Koleksiyonum › Rozetlerim'e eklenir (cihazdaki oyun kayıtlarından).
   Kayıtlar: localStorage kb_oyun (booster/hangisi istatistikleri), kb_gunkart (Günün kartı). Sunucuya hiçbir şey gönderilmez. */
(function(){
'use strict';
if(typeof CAT==='undefined'||typeof el!=='function')return;

/* ---------- stil ---------- */
const css=`
.oyTab{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.oyTab button{border:1px solid var(--line);background:var(--panel2);color:inherit;border-radius:999px;padding:8px 14px;font-weight:600;font-size:14px;line-height:1.2;cursor:pointer}
.oyTab button.on{background:var(--accent);color:#111;border-color:var(--accent)}
.oyIzgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;margin:14px 0}
@media(max-width:600px){.oyIzgara{grid-template-columns:repeat(3,1fr);gap:8px}}
.oyKart{position:relative;aspect-ratio:63/88;perspective:900px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.oyKart .ic{position:absolute;inset:0;transition:transform .45s cubic-bezier(.2,.7,.2,1);transform-style:preserve-3d}
.oyKart.acik .ic{transform:rotateY(180deg)}
.oyKart .on,.oyKart .arka{position:absolute;inset:0;border-radius:9px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.oyKart .arka{display:grid;place-items:center;background:radial-gradient(circle at 50% 42%,#ffd54a 0 15%,#1c2550 16% 100%);border:3px solid #ffcb3d}
.oyKart .arka img{width:46%;opacity:.95}
.oyKart .on{transform:rotateY(180deg);background:var(--panel2)}
.oyKart .on img{width:100%;height:100%;object-fit:cover;display:block}
.oyKart .fiy{position:absolute;left:4px;right:4px;bottom:4px;background:rgba(10,12,24,.82);color:#fff;border-radius:6px;padding:2px 4px;font-weight:700;font-size:12px;line-height:1.3;text-align:center}
.oyKart.t3.acik,.oyKart.t4.acik,.oyKart.t5.acik{animation:oyParla 1.6s ease-out 1}
.oyKart.t3 .on{box-shadow:0 0 0 2px #7ad3ff}.oyKart.t4 .on{box-shadow:0 0 0 3px #c38bff}.oyKart.t5 .on{box-shadow:0 0 0 3px #ffcb3d}
@keyframes oyParla{0%{filter:brightness(1.6) drop-shadow(0 0 16px #ffcb3d)}100%{filter:none}}
.oyKart .rz{position:absolute;top:4px;left:4px;background:rgba(10,12,24,.82);color:#fff;border-radius:6px;padding:1px 6px;font-weight:700;font-size:10px;line-height:1.4;max-width:calc(100% - 8px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oyOzet{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}
.oyOzet>div{flex:1 1 140px;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.oyOzet b{display:block;font-size:20px;margin-top:2px}
.oyBul{width:min(300px,78vw);aspect-ratio:63/88;margin:10px auto;border-radius:12px;overflow:hidden;background:var(--panel2);position:relative}
.oyBul img{width:100%;height:100%;object-fit:cover;transition:filter .5s}
.oySec{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:520px;margin:12px auto}
.oySec button{padding:12px 10px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:inherit;font-weight:600;font-size:15px;line-height:1.25;cursor:pointer}
.oySec button:disabled{opacity:.4;cursor:default;text-decoration:line-through}
.oySec button.dogru{background:#1d6b3c;border-color:#3fb950;color:#fff;text-decoration:none;opacity:1}
.oyIki{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:560px;margin:12px auto}
.oyIki .sec{cursor:pointer;border:2px solid var(--line);border-radius:12px;padding:8px;background:var(--panel2);text-align:center;transition:border-color .2s,transform .15s}
.oyIki .sec:hover{border-color:var(--accent)}
.oyIki .sec:active{transform:scale(.98)}
.oyIki .sec img{width:100%;aspect-ratio:63/88;object-fit:cover;border-radius:8px;display:block}
.oyIki .sec.kazandi{border-color:#3fb950}.oyIki .sec.kaybetti{border-color:#f85149}
.oyIki .ad{font-weight:700;margin-top:6px;font-size:14px;line-height:1.25}
.oyIki .fy{font-weight:700;font-size:18px;line-height:1.3;margin-top:4px;min-height:24px}
.oyRoz{display:flex;gap:8px;flex-wrap:wrap}
.oyRoz span{display:inline-flex;align-items:center;gap:6px;background:var(--panel2);border:1px solid var(--line);border-radius:999px;padding:5px 12px;font-size:13px}
.oyRoz span.yok{opacity:.45}
.kbKars{margin-top:12px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--panel2)}
.kbKars h4{margin:0 0 8px;font-size:15px}
.kbKars .sat{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)}
.kbKars .sat:first-of-type{border-top:0}
.kbKars .sat .ad{flex:1;min-width:0}
.kbKars .sat b{white-space:nowrap}
.kbKars .ucuz{background:#1d6b3c;color:#fff;border-radius:6px;padding:1px 7px;font-size:11px;font-weight:700;white-space:nowrap}
.kbKars a{white-space:nowrap;font-size:13px}
@media (prefers-reduced-motion:reduce){.oyKart .ic,.oyBul img{transition:none}.oyKart.acik{animation:none!important}}
`;
const ikonCss='body.t3 header nav button[data-v=oyun]::before{-webkit-mask-image:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>')+'");mask-image:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>')+'")}';
const st=document.createElement('style');st.id='oyunlar-css';st.textContent=css+ikonCss;document.head.appendChild(st);

/* ---------- yardımcılar ---------- */
const kayit={get(){try{return JSON.parse(localStorage.getItem('kb_oyun')||'{}')||{};}catch(e){return {};}},set(v){try{localStorage.setItem('kb_oyun',JSON.stringify(v));}catch(e){}}};
const gunKayit={get(){try{return JSON.parse(localStorage.getItem('kb_gunkart')||'{}')||{};}catch(e){return {};}},set(v){try{localStorage.setItem('kb_gunkart',JSON.stringify(v));}catch(e){}}};
const fiyatOf=c=>{try{const mv=mainValue(OZET&&OZET.c&&OZET.c[c[14]]);return mv&&mv.tl!=null?mv.tl:null;}catch(e){return null;}};
const bugun=()=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}catch(e){return new Date().toISOString().slice(0,10);}};
const dun=g=>{const d=new Date(g+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);};
const gunYaz=g=>g.split('-').reverse().join('.');
function tohum(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rastgele(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const resim=(c,w)=>{try{if(typeof pxImg==='function'&&typeof imgLarge==='function'){const u=w>300?imgLarge(c):imgSmall(c);if(u&&u!=='data:,')return pxImg(u,w,80,{alt:c[0]});}}catch(e){}return el('div',{class:'muted small',style:'padding:8px',text:c[0]});};
const kartAcGit=c=>{try{const i=BYID[c[14]];if(i==null)return;if(typeof dilOf==='function'&&dilOf(c)!==DIL&&typeof dilDegistir==='function')dilDegistir(dilOf(c));openCard(i);}catch(e){console.warn(e);}};
const enAna=s=>s&&!s[7];                       /* İngilizce ana setler (oz/cp/mg/ja değil) */
const jaSet=s=>s&&s[7]==='ja';
const pokemonSet=s=>s&&(!s[7]||s[7]==='ja');
const fiyatHazir=async()=>{for(let i=0;i<80&&!(typeof OZET!=='undefined'&&OZET&&KUR);i++)await new Promise(r=>setTimeout(r,250));return !!(typeof OZET!=='undefined'&&OZET&&KUR);};
const katalogHazir=async()=>{for(let i=0;i<80&&!(CAT&&CAT.cards&&CAT.cards.length);i++)await new Promise(r=>setTimeout(r,250));return !!(CAT&&CAT.cards.length);};

/* ---------- nadirlik seviyeleri (paketin "nadir" hanesi için) ---------- */
function seviye(r){r=String(r||'');
  if(/^pikachu rare$/i.test(r))return 'pika';
  if(/^classic collection$/i.test(r))return 'klasik';
  if(/ace spec/i.test(r))return 'ace';
  if(/^shiny ultra rare$/i.test(r))return 'pu';
  if(/^shiny rare$/i.test(r))return 'ps';
  if(/mega.attack/i.test(r))return 'mar';
  if(/futuristic|rgb rare|black white rare/i.test(r))return 'hyper';
  if(/^common$/i.test(r))return 'c';
  if(/^uncommon$/i.test(r))return 'u';
  if(/hyper|secret|gold|super secret|mega hyper|rare rainbow|ur$/i.test(r))return 'hyper';
  if(/special (illustration|art)|rare shiny gx|shiny ultra/i.test(r))return 'sir';
  if(/illustration|art rare|character (super )?rare|trainer gallery|shiny rare|rare shiny$|^shiny$|amazing|radiant|classic collection/i.test(r))return 'ir';
  if(/ultra|super rare|rare ultra|full art/i.test(r))return 'ultra';
  if(/double|triple|holo (v|gx|ex|vmax|vstar)|rare holo (v|gx|ex|vmax|vstar|lv\.x)|holo rare v|prime|break|ace|prism|legend|star/i.test(r))return 'rr';
  if(/holo/i.test(r))return 'holo';
  if(/rare/i.test(r))return 'r';
  return null;}
/* nadir hanesi için yaklaşık ağırlıklar (Scarlet & Violet dönemi gözlemlerine yakın; eski setlerde yalnız var olan seviyeler kalır) */
const AGIRLIK={r:62,holo:20,rr:16,ultra:6.5,ir:8,sir:1.3,hyper:.6};
const SEV_AD={c:'Yaygın',u:'Az yaygın',r:'Nadir',holo:'Holo nadir',rr:'Çift nadir',ultra:'Ultra nadir',ir:'İllüstrasyon',sir:'Özel illüstrasyon',hyper:'Hiper / gizli',pika:'Pikachu nadir',klasik:'Klasik koleksiyon',ace:'ACE SPEC',ps:'Parlak nadir',pu:'Parlak ultra nadir',mar:'Mega saldırı nadir'};
const SEV_T={c:0,u:0,r:1,holo:2,rr:2,ultra:3,ir:3,sir:4,hyper:5,pika:1,klasik:3,ace:2,ps:3,pu:4,mar:4};

function setHavuzu(si){
  const sk=CAT.setKartlari&&CAT.setKartlari[si];const ids=sk&&sk.kartlar&&sk.kartlar.length?sk.kartlar:null;
  const list=[];if(ids)ids.forEach(i=>{const c=CAT.cards[i];if(c&&c[1]===si)list.push(i);});else CAT.cards.forEach((c,i)=>{if(c[1]===si)list.push(i);});
  const g={};list.forEach(i=>{const c=CAT.cards[i];if(c[4]==='Energy')return;let s=seviye(c[3]);
    /* Japonca 30th Celebration: kaynakta nadirliği boş kartlar yaygın sayılır; 30 özel Pikachu ayrı hane */
    if(!s&&!c[3]&&CAT.sets[si][0]==='ja-M6a')s=/ピカチュウ|pikachu/i.test(c[0]+' '+(c[15]||''))&&!/ex/i.test(c[0])?'pika':'c';
    if(!s)return;(g[s]||=[]).push(i);});
  /* 30th Celebration: Klasik koleksiyon kartları ayrı set olarak kayıtlı ama aynı paketten çıkar */
  if(CAT.sets[si][0]==='me55'){const k=CAT.sets.findIndex(x=>x[0]==='me55c'),l=k>=0&&CAT.setKartlari&&CAT.setKartlari[k];if(l&&l.kartlar)l.kartlar.forEach(i=>{const c=CAT.cards[i];if(c&&c[1]===k)(g.klasik||=[]).push(i);});}
  return g;}
/* setin paket türü: kart sayısı ve haneler buna göre */
const KUTLAMA=/^(me55|ja-M6a)$/;
const yuksekSinif=(s,g)=>jaSet(s)&&!KUTLAMA.test(s[0])&&!(g.u&&g.u.length>=5)&&g.c&&g.c.length>=60;
function paketlenir(si){const s=CAT.sets[si];if(!pokemonSet(s))return false;if(/promo|mcdonald|trainer kit|black star|energ|futsal|jumbo|\bdecks?\b|\bbox\b|premium|\btins?\b|celebrations: classic/i.test(s[1]+' '+s[2])||!jaSet(s)&&/(?<!legendary )collection/i.test(s[1]))return false;
  if(/^(mcd|tk|ru|si|bp|fut|svp|swshp|smp|xyp|bwp|dpp|hsp|np|pop|basep|sve|mee|mep)/i.test(s[0])&&!jaSet(s))return false;
  const g=setHavuzu(si);const nadir=['r','holo','rr','ultra','ir','sir','hyper'].some(k=>g[k]&&g[k].length);
  return !!(g.c&&g.c.length>=8&&(g.u&&g.u.length>=5||KUTLAMA.test(s[0])||yuksekSinif(s,g))&&nadir);}
let PAKET_SETLER=null;
function paketSetleri(){if(PAKET_SETLER&&PAKET_SETLER.n===CAT.sets.length)return PAKET_SETLER.l;
  const l=[];CAT.sets.forEach((s,i)=>{try{if(paketlenir(i))l.push(i);}catch(e){}});
  l.sort((a,b)=>String(CAT.sets[b][3]||'').localeCompare(String(CAT.sets[a][3]||'')));
  PAKET_SETLER={n:CAT.sets.length,l};return l;}
/* ---------- gerçek paket düzeni ve oranlar (26 Aralık 2026) ----------
   Resmî oran yayınlanmaz; aşağıdakiler topluluğun paket sayımlarıdır (Mega Evolution setleri ve 30th Celebration: TCGplayer sayımları;
   Scarlet & Violet: yaklaşık; Japonca: kutu başına çıkan ortalama adet). Sayı = "kaç pakette bir". */
const ORAN={ /* rr, ultra, ir, sir, hyper, ek */
  sv1:[7,15,13,32,54],sv2:[7,15,13,32,57],sv3:[7,15,13,32,52],sv3pt5:[8,16,12,32,51],sv4:[6,15,13,47,82],sv4pt5:[6,15,14,58,62,{ps:4,pu:13}],
  sv5:[6,15,13,86,139,{ace:20}],sv6:[6,15,13,86,146,{ace:20}],sv6pt5:[6,15,12,67,144,{ace:20}],sv7:[6,15,13,90,137,{ace:20}],sv8:[6,15,13,87,188,{ace:20}],
  sv8pt5:[6,13,0,45,180,{ace:21}],sv9:[5,15,12,86,137],sv10:[5,16,12,94,149],zsv10pt5:[5,17,6,80,496],rsv10pt5:[5,17,6,80,496],
  me1:[4.8,12,9.2,101,1260],me2:[4.8,12,9.1,80,1260],me2pt5:[4.9,21,8.9,70,540,{mar:29}],me3:[4.8,12,9.1,81,1700],me4:[4.8,12,9.1,83,1000],me5:[4.8,12,9.1,80,1081],me6:[4.8,12,9.1,83,1100]};
const b_=n=>n?1/n:0;
/* → [{p:{seviye:olasılık}, dolgu:[seviyeler], ters}] ; toplam 1'e dolgudan tamamlanır */
function haneler(si){const s=CAT.sets[si],id=s[0],g=setHavuzu(si),ja=jaSet(s),h=[],ekle=(n,x)=>{for(let k=0;k<n;k++)h.push(x);};
  if(KUTLAMA.test(id)){ekle(1,{p:{pika:1},dolgu:['c']});ekle(2,{p:{},dolgu:['c']});ekle(1,{p:{rr:b_(5),hyper:b_(120)},dolgu:['r','c']});ekle(1,{p:{ir:b_(5.2),klasik:b_(9.9),sir:b_(20.5)},dolgu:['c']});return h;}
  if(ja){
    if(yuksekSinif(s,g)){ekle(7,{p:{},dolgu:['c']});ekle(1,{p:{},dolgu:['c'],ters:true});ekle(1,{p:{ace:.1,ir:.3,ultra:.2,sir:.04,hyper:.002},dolgu:['c']});ekle(1,{p:{rr:1},dolgu:['rr','ultra','r']});return h;}
    ekle(3,{p:{},dolgu:['c']});ekle(1,{p:{},dolgu:['u','c']});
    ekle(1,{p:{r:7/30,holo:g.rr?1.5/30:4/30,rr:4/30,ir:3/30,ps:3/30,ace:1/30,ultra:1/30,sir:.2/30,pu:.2/30,klasik:1/30,hyper:.1/30},dolgu:['u','c']});return h;}
  const o=ORAN[id]||(/^me\d/.test(id)?ORAN.me5:null);
  if(o||/^(sv|zsv|rsv)/.test(id)){const q=o||ORAN.sv9,e=q[5]||{};
    ekle(4,{p:{},dolgu:['c']});ekle(3,{p:{},dolgu:['u']});ekle(1,{p:{ace:b_(e.ace),ps:b_(e.ps)},dolgu:['c','u','r'],ters:true});
    ekle(1,{p:{ir:b_(q[2]),sir:b_(q[3]),hyper:b_(q[4])},dolgu:['c','u','r'],ters:true});ekle(1,{p:{rr:b_(q[0]),ultra:b_(q[1]),pu:b_(e.pu),mar:b_(e.mar)},dolgu:['r']});return h;}
  const t=String(s[3]||'').replace(/\D/g,''),ilk=t&&t<'20020501';
  if(ilk){ekle(7,{p:{},dolgu:['c']});ekle(3,{p:{},dolgu:['u']});ekle(1,{p:{holo:1/3,rr:1/36,ultra:1/72,hyper:1/80},dolgu:['r','holo']});return h;}
  const V=['holo','rr','ultra','ir','sir','hyper','ps','pu'].filter(k=>g[k]&&g[k].length),W=Object.assign({ps:5,pu:1},AGIRLIK),top=V.reduce((a,k)=>a+W[k],W.r),pp={};V.forEach(k=>pp[k]=W[k]/top);
  ekle(5,{p:{},dolgu:['c']});ekle(3,{p:{},dolgu:['u']});ekle(1,{p:{},dolgu:['c','u','r'],ters:true});ekle(1,{p:pp,dolgu:['r','holo']});return h;}
const paketBoy=si=>haneler(si).length;
/* bir pakette her seviyeden en az bir tane çıkma beklentisi (arayüzdeki tablo) */
function oranTablo(si){const g=setHavuzu(si),t={};haneler(si).forEach(h=>Object.keys(h.p).forEach(k=>{if(h.p[k]&&g[k]&&g[k].length)t[k]=(t[k]||0)+h.p[k];}));
  return Object.keys(t).map(k=>({k,ad:SEV_AD[k],p:Math.min(1,t[k])})).sort((a,b)=>b.p-a.p);}
function paketAc(si,rnd){rnd=rnd||Math.random;const g=setHavuzu(si),kul=new Set(),out=[];
  const sec=arr=>{if(!arr||!arr.length)return null;for(let k=0;k<8;k++){const x=arr[Math.floor(rnd()*arr.length)];if(!kul.has(x))return x;}return arr[Math.floor(rnd()*arr.length)];};
  haneler(si).forEach(h=>{let x=rnd(),sv=null;for(const k of Object.keys(h.p)){if(!h.p[k]||!(g[k]&&g[k].length))continue;x-=h.p[k];if(x<0){sv=k;break;}}
    let i=null,ters=false;if(sv)i=sec(g[sv]);
    else if(h.ters){i=sec([].concat(...h.dolgu.map(k=>g[k]||[])));ters=true;}
    else{const k=h.dolgu.find(k=>g[k]&&g[k].length);if(k){sv=k;i=sec(g[k]);}}
    if(i==null)i=sec(g.c);if(i==null)return;kul.add(i);out.push({i,s:sv||Object.keys(g).find(k=>g[k].includes(i))||'c',etk:ters?'Ters holo':undefined});});
  return out;}

/* ---------- görünüm ---------- */
let SEKME=(()=>{try{return localStorage.getItem('kb_oyun_sekme')||'booster';}catch(e){return 'booster';}})();
function gorunumKur(){
  if(document.getElementById('v-oyun'))return;
  const main=document.querySelector('main');if(!main)return;
  main.append(el('section',{class:'view',id:'v-oyun'}));
  const pb=document.getElementById('navProfil');if(!pb)return;
  const nb=el('button',{'data-v':'oyun',id:'navOyun'},'Oyunlar');nb.addEventListener('click',()=>go('oyun'));pb.parentNode.insertBefore(nb,pb);
  const _g=window.go;window.go=function(v){const r=_g.apply(this,arguments);try{if(v==='oyun')ciz();}catch(e){console.warn('oyun',e);}return r;};
}
function ciz(){const v=document.getElementById('v-oyun');if(!v)return;v.innerHTML='';
  const tabs=el('div',{class:'oyTab',role:'tablist'});
  [['booster','📦 Booster aç'],['album','📚 Albüm'],['gunun','❓ Bu kart hangisi?'],['hangisi','💰 Hangisi daha pahalı?'],['rozet','🏅 Oyun rozetleri']].forEach(([k,t])=>{
    const b=el('button',{type:'button',role:'tab',class:SEKME===k?'on':'','aria-selected':String(SEKME===k)},t);b.addEventListener('click',()=>{SEKME=k;try{localStorage.setItem('kb_oyun_sekme',k);}catch(e){}ciz();});tabs.append(b);});
  v.append(el('h2',{style:'margin-top:0',text:'Oyunlar'}),tabs);
  const alan=el('div');v.append(alan);
  const albumCiz=async a=>{for(let i=0;i<60&&!window.kbPaket;i++)await new Promise(r=>setTimeout(r,50));return window.kbPaket?window.kbPaket.albumCiz(a):boosterCiz(a);};
  ({booster:boosterCiz,album:albumCiz,gunun:gununCiz,hangisi:hangisiCiz,rozet:rozetCiz}[SEKME]||boosterCiz)(alan);}

/* ---------- 1) Booster açma ---------- */
let SON_PAKET=null;
async function boosterCiz(alan){
  for(let i=0;i<60&&!window.kbPaket;i++)await new Promise(r=>setTimeout(r,50)); /* paket-ac.js oyunlar.js'ten sonra yüklenir */
  if(window.kbPaket&&window.kbPaket.ciz)return window.kbPaket.ciz(alan);
  alan.append(el('div',{class:'muted small',text:'Yükleniyor…'}));
  await katalogHazir();await fiyatHazir();alan.innerHTML='';
  const setler=paketSetleri();
  if(!setler.length){alan.append(el('div',{class:'card',text:'Paket açılabilecek set bulunamadı.'}));return;}
  const k=kayit.get();
  let secili=k.set&&setler.some(i=>CAT.sets[i][0]===k.set)?setler.find(i=>CAT.sets[i][0]===k.set):setler.find(i=>enAna(CAT.sets[i])&&(DIL!=='ja'))??setler[0];
  if(DIL==='ja'&&!k.set){const j=setler.find(i=>jaSet(CAT.sets[i]));if(j!=null)secili=j;}
  const sel=el('select',{'aria-label':'Set seç',style:'max-width:100%'});
  const grp=(ad,f)=>{const og=el('optgroup',{label:ad});setler.filter(i=>f(CAT.sets[i])).forEach(i=>{const s=CAT.sets[i];og.append(el('option',{value:String(i)},s[1]+(s[3]?' ('+String(s[3]).slice(0,4)+')':'')));});if(og.children.length)sel.append(og);};
  grp('İngilizce setler',enAna);grp('Japonca setler',jaSet);sel.value=String(secili);
  const izgara=el('div',{class:'oyIzgara'}),ozet=el('div'),dugmeler=el('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'});
  const ac=el('button',{class:'btn',type:'button'},'📦 Paketi aç');
  const hepsi=el('button',{class:'btn sec',type:'button',style:'display:none'},'Hepsini çevir');
  dugmeler.append(ac,hepsi);
  const ist=el('div',{class:'oyOzet'});
  const istCiz=()=>{const k=kayit.get();const b=k.b||{};ist.replaceChildren(
    el('div',{},el('span',{class:'muted small',text:'Açılan paket'}),el('b',{text:String(b.paket||0)})),
    el('div',{},el('span',{class:'muted small',text:'Toplam değer'}),el('b',{text:tl(b.deger||0)})),
    el('div',{},el('span',{class:'muted small',text:'En değerli çekiliş'}),el('b',{text:b.enIyi?tlx(b.enIyi.v):'—'}),b.enIyi?el('span',{class:'muted small',text:b.enIyi.ad}):null));};
  istCiz();
  alan.append(el('div',{class:'card'},
    el('p',{style:'margin-top:0'},'Bir set seç ve sanal bir booster paketi aç. Kartları tek tek çevir, paketin piyasa değerini gör.'),
    el('label',{},'Set'),sel,dugmeler,izgara,ozet,
    el('div',{class:'muted small',style:'margin-top:10px',text:'Oranlar yaklaşıktır, gerçek paket oranları sete göre değişir. Değerler sitedeki piyasa fiyatıdır (TCGplayer / Cardmarket); ters holo kartlarda normal baskının fiyatı gösterilir. Sanal paket koleksiyonuna eklenmez.'})),
    el('div',{class:'card',style:'margin-top:14px'},el('h3',{style:'margin-top:0;font-size:16px',text:'📊 Paket istatistiklerin'}),ist,el('div',{class:'muted small',text:'İstatistikler bu cihazda saklanır.'})));
  sel.addEventListener('change',()=>{const k=kayit.get();k.set=CAT.sets[+sel.value][0];kayit.set(k);});
  const goster=(paket,si)=>{izgara.innerHTML='';ozet.innerHTML='';let acilan=0;const top=paket.reduce((a,o)=>a+(fiyatOf(CAT.cards[o.i])||0),0);
    const bitti=()=>{hepsi.style.display='none';
      const eniyi=paket.reduce((a,o)=>{const v=fiyatOf(CAT.cards[o.i])||0;return v>a.v?{v,o}:a;},{v:-1,o:null});
      ozet.append(el('div',{class:'oyOzet'},
        el('div',{},el('span',{class:'muted small',text:'Paketin değeri'}),el('b',{text:tlx(top)})),
        eniyi.o?el('div',{},el('span',{class:'muted small',text:'Paketin yıldızı'}),el('b',{text:tlx(eniyi.v)}),el('span',{class:'muted small',text:CAT.cards[eniyi.o.i][0]})):null));
      ac.textContent='📦 Bir paket daha aç';ac.disabled=false;};
    paket.forEach((o,n)=>{const c=CAT.cards[o.i],v=fiyatOf(c),t=SEV_T[o.s]||0;
      const kart=el('div',{class:'oyKart t'+t,role:'button',tabindex:'0','aria-label':`${n+1}. kartı çevir`},
        el('div',{class:'ic'},el('div',{class:'arka'},el('img',{src:'/img/logo-128.webp',alt:''})),
          el('div',{class:'on'},resim(c,240),(o.etk||t>=1)?el('div',{class:'rz',text:o.etk||SEV_AD[o.s]||c[3]||''}):null,el('div',{class:'fiy',text:v!=null?tlx(v):'fiyat yok'}))));
      const cevir=()=>{if(kart.classList.contains('acik')){kartAcGit(c);return;}kart.classList.add('acik');kart.setAttribute('aria-label',c[0]+' — '+(v!=null?tlx(v):'fiyat yok')+'. Detay için tekrar dokun');acilan++;if(acilan===paket.length)bitti();};
      kart.addEventListener('click',cevir);kart.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cevir();}});
      izgara.append(kart);});
    hepsi.style.display='';hepsi.onclick=()=>{izgara.querySelectorAll('.oyKart:not(.acik)').forEach((k,n)=>setTimeout(()=>k.click(),n*90));};
    /* istatistik */
    const k=kayit.get();const b=k.b||(k.b={});b.paket=(b.paket||0)+1;b.deger=Math.round((b.deger||0)+top);
    paket.forEach(o=>{const c=CAT.cards[o.i],v=fiyatOf(c);if(v!=null&&(!b.enIyi||v>b.enIyi.v))b.enIyi={v:Math.round(v*100)/100,ad:c[0]+' · '+(setOf(c)||[])[1],id:c[14]};
      if(o.s==='sir'||o.s==='hyper')b.ozel=(b.ozel||0)+1;});
    if(top>=1000)b.bin=(b.bin||0)+1;
    k.set=CAT.sets[si][0];kayit.set(k);istCiz();};
  ac.addEventListener('click',()=>{const si=+sel.value;const p=paketAc(si);if(!p.length){toast('Bu setten paket açılamadı');return;}ac.disabled=true;SON_PAKET={si,p};goster(p,si);ac.disabled=false;ac.textContent='📦 Yeni paket aç';});
}

/* ---------- 2) Günün kartı ---------- */
let GUN_HAVUZ=null;
function gunHavuzu(){if(GUN_HAVUZ&&GUN_HAVUZ.n===CAT.cards.length)return GUN_HAVUZ.l;
  const l=[];CAT.cards.forEach((c,i)=>{const s=CAT.sets[c[1]];if(!enAna(s)||c[4]!=='Pokémon')return;const sv=seviye(c[3]);if(!sv||sv==='c'||sv==='u')return;if(!c[0])return;l.push(i);});
  l.sort((a,b)=>String(CAT.cards[a][14]).localeCompare(String(CAT.cards[b][14])));
  GUN_HAVUZ={n:CAT.cards.length,l};return l;}
const tur=ad=>String(ad||'').replace(/\s+(ex|EX|GX|V|VMAX|VSTAR|V-UNION|BREAK|LV\.X|Prime|☆|◇|δ|Star|Lv\.\s*\d+)$/,'').replace(/^(Mega|M|Dark|Light|Shining|Radiant|Alolan|Galarian|Hisuian|Paldean)\s+/,'').trim();
function gununSorusu(g){const l=gunHavuzu();if(l.length<20)return null;const r=rastgele(tohum('kb-gunun-'+g));
  const i=l[Math.floor(r()*l.length)],c=CAT.cards[i],dogru=c[0];
  const sec=new Set([dogru]),turler=new Set([tur(dogru)]);let k=0;
  while(sec.size<4&&k++<400){const x=CAT.cards[l[Math.floor(r()*l.length)]][0];if(!x||sec.has(x)||turler.has(tur(x)))continue;sec.add(x);turler.add(tur(x));}
  const secenek=[...sec];for(let j=secenek.length-1;j>0;j--){const m=Math.floor(r()*(j+1));[secenek[j],secenek[m]]=[secenek[m],secenek[j]];}
  return {i,c,dogru,secenek};}
async function gununCiz(alan){
  alan.append(el('div',{class:'muted small',text:'Yükleniyor…'}));await katalogHazir();alan.innerHTML='';
  const g=bugun(),s=gununSorusu(g);if(!s){alan.append(el('div',{class:'card',text:'Bugünün bilmecesi hazırlanamadı. Biraz sonra yeniden dene.'}));return;}
  const gk=gunKayit.get();const bugunku=gk.gun===g?gk:null;
  const BLUR=[22,12,5,0];let yanlis=bugunku?bugunku.yanlis.slice():[];let bitti=!!(bugunku&&bugunku.bitti);
  const img=resim(s.c,600);img.style.filter='blur('+BLUR[Math.min(yanlis.length,3)]+'px)';if(bitti)img.style.filter='none';img.setAttribute('alt','Bugünün bilmece kartı');img.draggable=false;
  const kutu=el('div',{class:'oyBul'},img);
  const secAlan=el('div',{class:'oySec'}),mesaj=el('div',{style:'text-align:center;min-height:24px;margin-top:6px'}),sonuc=el('div');
  const seriYaz=()=>{const k=gunKayit.get();return el('div',{class:'oyOzet',style:'max-width:520px;margin:12px auto 0'},
    el('div',{},el('span',{class:'muted small',text:'Günlük seri'}),el('b',{text:`${k.seri||0} gün`})),
    el('div',{},el('span',{class:'muted small',text:'En uzun seri'}),el('b',{text:`${k.enSeri||0} gün`})),
    el('div',{},el('span',{class:'muted small',text:'Toplam puan'}),el('b',{text:String(k.puan||0)})));};
  const kaydet=(dogruMu)=>{const k=gunKayit.get();const once=k.gun;const puan=dogruMu?[3,2,1][yanlis.length]||0:0;
    if(dogruMu){k.seri=(once===dun(g)&&k.sonDogru)?(k.seri||0)+1:1;}else k.seri=0;
    k.enSeri=Math.max(k.enSeri||0,k.seri||0);k.puan=(k.puan||0)+puan;k.oynanan=(k.oynanan||0)+1;if(dogruMu)k.bilinen=(k.bilinen||0)+1;
    Object.assign(k,{gun:g,bitti:true,yanlis:yanlis.slice(),sonDogru:dogruMu,sonPuan:puan});gunKayit.set(k);};
  const bitir=(dogruMu,yeni)=>{bitti=true;img.style.filter='none';
    secAlan.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.dataset.ad===s.dogru)b.classList.add('dogru');});
    if(yeni)kaydet(dogruMu);const k=gunKayit.get();
    mesaj.replaceChildren(el('b',{text:k.sonDogru?`🎉 Bildin! +${k.sonPuan} puan`:'Bu sefer olmadı.'}));
    const v=fiyatOf(s.c);const kareler=yanlis.map(()=>'🟥').join('')+(k.sonDogru?'🟩':'')+'⬛⬛⬛⬛'.slice(0,2*Math.max(0,3-yanlis.length-(k.sonDogru?1:0)));
    const paylas='KartBorsa Bu kart hangisi? '+gunYaz(g)+'\n'+kareler+'\nhttps://www.kartborsa.com/?oyun=gunun';
    sonuc.replaceChildren(el('div',{class:'card',style:'max-width:520px;margin:12px auto 0;text-align:center'},
      el('div',{style:'font-weight:700;font-size:17px',text:s.c[0]}),
      el('div',{class:'muted small',text:(setOf(s.c)||[])[1]+' · #'+s.c[2]+(s.c[3]?' · '+s.c[3]:'')}),
      el('div',{style:'margin-top:6px'},el('span',{class:'muted small',text:'Piyasa değeri: '}),el('b',{text:v!=null?tlx(v):'henüz fiyat yok'})),
      el('div',{style:'display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px'},
        el('button',{class:'btn',type:'button',onclick:()=>kartAcGit(s.c)},'Kartı aç'),
        el('button',{class:'btn sec',type:'button',onclick:async()=>{try{if(navigator.share){await navigator.share({text:paylas});return;}}catch(e){if(e&&e.name==='AbortError')return;}
          try{await navigator.clipboard.writeText(paylas);toast('Sonuç kopyalandı');}catch(e){prompt('Kopyala:',paylas);}}},'Sonucu paylaş')),
      el('div',{class:'muted small',style:'margin-top:10px',text:'Yeni kart yarın 00:00\'da (Türkiye saati).'})),seriYaz());};
  s.secenek.forEach(ad=>{const b=el('button',{type:'button'},ad);b.dataset.ad=ad;
    if(yanlis.includes(ad))b.disabled=true;
    b.addEventListener('click',()=>{if(bitti)return;
      if(ad===s.dogru){bitir(true,true);return;}
      yanlis.push(ad);b.disabled=true;
      if(yanlis.length>=3){bitir(false,true);return;}
      img.style.filter='blur('+BLUR[yanlis.length]+'px)';
      mesaj.replaceChildren(el('span',{class:'muted',text:`Olmadı. Resim biraz netleşti, ${3-yanlis.length} hakkın kaldı.`}));
      const k=gunKayit.get();Object.assign(k,{gun:g,bitti:false,yanlis:yanlis.slice()});if(k.gun!==g)k.bitti=false;gunKayit.set(k);});
    secAlan.append(b);});
  alan.append(el('div',{class:'card'},
    el('h3',{style:'margin-top:0;text-align:center',text:`❓ Bu kart hangisi? · ${gunYaz(g)}`}),
    el('p',{class:'muted small',style:'text-align:center;margin:0',text:'Bulanık resimdeki Pokémon kartını bil. 3 hakkın var; her yanlışta resim netleşir. Bugün herkes aynı kartı görüyor.'}),
    kutu,mesaj,secAlan,sonuc));
  if(bitti)bitir(!!bugunku.sonDogru,false);else alan.querySelector('.card').append(seriYaz());
}

/* ---------- 3) Hangisi daha pahalı? ---------- */
let HAV2=null,TUR2=null,SKOR2=0;
function havuz2(){if(HAV2&&HAV2.n===CAT.cards.length&&HAV2.o===OZET)return HAV2.l;const l=[];
  CAT.cards.forEach((c,i)=>{const s=CAT.sets[c[1]];if(!pokemonSet(s))return;const v=fiyatOf(c);if(v!=null&&v>=15&&v<2000000)l.push(i);});HAV2={n:CAT.cards.length,o:OZET,l};return l;}
function yeniTur(){const l=havuz2();if(l.length<10)return null;for(let k=0;k<200;k++){const a=l[Math.floor(Math.random()*l.length)],b=l[Math.floor(Math.random()*l.length)];if(a===b)continue;
  const va=fiyatOf(CAT.cards[a]),vb=fiyatOf(CAT.cards[b]);const oran=Math.max(va,vb)/Math.min(va,vb);if(oran<1.25)continue;return {a,b,va,vb};}return null;}
async function hangisiCiz(alan){
  alan.append(el('div',{class:'muted small',text:'Yükleniyor…'}));await katalogHazir();const ok=await fiyatHazir();alan.innerHTML='';
  if(!ok){alan.append(el('div',{class:'card',text:'Fiyatlar henüz yüklenmedi. Biraz sonra yeniden dene.'}));return;}
  if(!TUR2)TUR2=yeniTur();if(!TUR2){alan.append(el('div',{class:'card',text:'Yeterli fiyatlı kart yok.'}));return;}
  const t=TUR2;const k=kayit.get();const h=k.h||{};
  const skor=el('div',{class:'oyOzet',style:'max-width:560px;margin:0 auto'},
    el('div',{},el('span',{class:'muted small',text:'Şu anki seri'}),el('b',{text:String(SKOR2)})),
    el('div',{},el('span',{class:'muted small',text:'En iyi seri'}),el('b',{text:String(h.enIyi||0)})));
  const mesaj=el('div',{style:'text-align:center;min-height:26px;margin-top:6px'});
  let bitti=false;
  const kutu=(i,v,taraf)=>{const c=CAT.cards[i];const fy=el('div',{class:'fy',text:'?'});
    const d=el('div',{class:'sec',role:'button',tabindex:'0','aria-label':c[0]+' daha pahalı'},resim(c,300),el('div',{class:'ad',text:c[0]}),el('div',{class:'muted small',text:(setOf(c)||[])[1]+' · #'+c[2]}),fy);
    const sec=()=>{if(bitti)return;bitti=true;const dogru=(taraf==='a'?t.va>t.vb:t.vb>t.va);
      alan.querySelectorAll('.oyIki .fy').forEach((f,n)=>{f.textContent=tlx(n===0?t.va:t.vb);});
      const [A,B]=alan.querySelectorAll('.oyIki .sec');(t.va>t.vb?A:B).classList.add('kazandi');(t.va>t.vb?B:A).classList.add('kaybetti');
      const k=kayit.get();const h=k.h||(k.h={});h.oynanan=(h.oynanan||0)+1;
      if(dogru){SKOR2++;h.dogru=(h.dogru||0)+1;h.enIyi=Math.max(h.enIyi||0,SKOR2);mesaj.replaceChildren(el('b',{text:`✅ Doğru! Seri: ${SKOR2}`}));}
      else{mesaj.replaceChildren(el('b',{text:`❌ Yanlış. Serin ${SKOR2} ile bitti.`}));SKOR2=0;}
      kayit.set(k);const sb=skor.querySelectorAll('b');if(sb[0])sb[0].textContent=String(SKOR2);if(sb[1])sb[1].textContent=String(h.enIyi||0);
      devam.style.display='';devam.focus();};
    d.addEventListener('click',sec);d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sec();}});return d;};
  const devam=el('button',{class:'btn',type:'button',style:'display:none',onclick:()=>{TUR2=yeniTur();hangisiCiz((alan.innerHTML='',alan));}},'Sonraki tur →');
  alan.append(el('div',{class:'card'},
    el('h3',{style:'margin-top:0;text-align:center',text:'💰 Hangisi daha pahalı?'}),
    el('p',{class:'muted small',style:'text-align:center;margin:0 0 10px',text:'Piyasa değeri daha yüksek olan kartı seç. Bildikçe serin uzar.'}),
    skor,el('div',{class:'oyIki'},kutu(t.a,t.va,'a'),kutu(t.b,t.vb,'b')),mesaj,
    el('div',{style:'text-align:center;margin-top:8px'},devam),
    el('div',{class:'muted small',style:'margin-top:10px;text-align:center',text:'Fiyatlar sitedeki günlük piyasa değeridir (TCGplayer / Cardmarket).'})));
}

/* ---------- 4) Rozetler ---------- */
function rozetler(){const k=kayit.get(),b=k.b||{},h=k.h||{},g=gunKayit.get();
  let pr={tekil:0,tanri:0,tam:0};try{if(window.kbPaketRozet)pr=window.kbPaketRozet();}catch(e){}
  return [
    ['📦','İlk paket',(b.paket||0)>=1],['📦','10 paket',(b.paket||0)>=10],['🎁','100 paket',(b.paket||0)>=100],
    ['🌟','Özel nadir çektin',(b.ozel||0)>=1],['💰','1.000 ₺+ paket',(b.bin||0)>=1],
    ['📚','Albümde 100 kart',pr.tekil>=100],['📚','Albümde 500 kart',pr.tekil>=500],['✨','Tanrı paketi',pr.tanri>=1],['🏁','Bir seti tamamla',pr.tam>=1],
    ['❓','Bilmeceyi bildin',(g.bilinen||0)>=1],['🔥','3 gün seri',(g.enSeri||0)>=3],['🔥','7 gün seri',(g.enSeri||0)>=7],['🏆','30 gün seri',(g.enSeri||0)>=30],
    ['💰','Fiyat gözü (5 seri)',(h.enIyi||0)>=5],['💎','Piyasa uzmanı (15 seri)',(h.enIyi||0)>=15]];}
window.kbOyunRozet=()=>rozetler().filter(r=>r[2]).map(r=>[r[0],r[1]]);
function rozetCiz(alan){const r=rozetler();const kaz=r.filter(x=>x[2]).length;
  alan.append(el('div',{class:'card'},el('h3',{style:'margin-top:0;font-size:16px',text:`🏅 Oyun rozetleri (${kaz} / ${r.length})`}),
    el('div',{class:'oyRoz'},...r.map(([e,ad,ok])=>el('span',{class:ok?'':'yok',title:ok?'Kazanıldı':'Henüz kazanılmadı'},el('span',{style:'font-size:16px',text:ok?e:'🔒'}),el('b',{text:ad})))),
    el('div',{class:'muted small',style:'margin-top:10px',text:'Kazandığın oyun rozetleri Profil › Koleksiyonum › Rozetlerim bölümünde de görünür. Oyun kayıtları bu cihazda saklanır.'})));}

/* ---------- 5) Kart detayında "Nerede kaç para?" ---------- */
function karsilastirmaKutusu(c){
  if(!c||!KUR)return null;const id=c[14],o=OZET&&OZET.c&&OZET.c[id];
  const mg=String(id).startsWith('mg-'),cp=String(id).startsWith('cp-'),ja=String(id).startsWith('ja-');
  const ad=String(ja&&c[15]?c[15]:c[0]).replace(/\s*\(.*?\)\s*/g,' ').trim();
  const satir=[];
  if(o&&Number.isFinite(o[0])&&o[0]>0){const oyun=mg?'magic':cp?'cyberpunk-tcg':'pokemon'+(ja?'-japan':'');
    satir.push({ad:'TCGplayer (ABD)',v:o[0]*KUR.USD,alt:'$'+o[0].toLocaleString('tr-TR'),url:'https://www.tcgplayer.com/search/'+oyun+'/product?q='+encodeURIComponent(ad)+'&view=grid'});}
  const eur=o?[o[1],o[2],o[3],o[7]].find(x=>Number.isFinite(x)&&x>0):null;
  if(eur!=null&&!cp){const oyun=mg?'Magic':'Pokemon';
    satir.push({ad:'Cardmarket (Avrupa)',v:eur*KUR.EUR,alt:'€'+eur.toLocaleString('tr-TR'),url:'https://www.cardmarket.com/tr/'+oyun+'/Products/Search?searchString='+encodeURIComponent(ad)});}
  let st=null;try{st=typeof stockOf==='function'?stockOf(id):null;}catch(e){}
  if(st&&st.min!=null)satir.push({ad:'KartBorsa ilanı',v:st.min,alt:st.list.length+' ilan',kb:true});
  if(!satir.length)return null;
  const enUcuz=satir.reduce((a,x)=>x.v<a.v?x:a,satir[0]);
  const box=el('div',{class:'kbKars'},el('h4',{text:'🏷️ Nerede kaç para?'}));
  satir.forEach(x=>box.append(el('div',{class:'sat'},
    el('div',{class:'ad'},el('div',{text:x.ad}),el('div',{class:'muted small',text:x.alt})),
    satir.length>1&&x===enUcuz?el('span',{class:'ucuz',text:x.kb?'KartBorsa\'da daha ucuz':'En ucuz'}):null,
    el('b',{text:tlx(x.v)}),
    x.url?el('a',{href:x.url,target:'_blank',rel:'noopener nofollow'},'Bak ↗'):el('a',{href:'#',onclick:e=>{e.preventDefault();const t=document.querySelector('#modalBody .kdsek button[data-k="ilan"]');if(t)t.click();else{const l=document.querySelector('#modalBody .listings,#modalBody table');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});}}},'İlanlar'))));
  if((!st||st.min==null)&&(typeof pazarAcik!=='function'||pazarAcik()))box.append(el('div',{class:'muted small',style:'margin-top:6px',text:'KartBorsa\'da bu kartın şu an ilanı yok.'}));
  box.append(el('div',{class:'muted small',style:'margin-top:6px',text:'Pazarlar farklı baskı ve durumları farklı ölçebilir. Yurt dışı fiyatlarına kargo, gümrük ve vergi dahil değildir; günün kuruyla TL\'ye çevrilmiştir.'}));
  return box;}
const _ocn=window.openCardNow;
if(typeof _ocn==='function')window.openCardNow=function(i){const r=_ocn.apply(this,arguments);
  try{const c=CAT.cards[i],b=document.getElementById('modalBody');if(c&&b&&!b.querySelector('.kbKars')){const k=karsilastirmaKutusu(c);if(k){const m=b.querySelector('#kdpan-fiyat .market');if(m)m.after(k);else{const yer=b.querySelector('.buybox');if(yer)yer.after(k);}}}}catch(e){console.warn('kbKars',e);}return r;};

/* ---------- başlat ---------- */
gorunumKur();
/* ?oyun=booster|gunun|hangisi bağlantısı */
try{const p=new URLSearchParams(location.search).get('oyun');if(p){if(['booster','album','gunun','hangisi','rozet'].includes(p))SEKME=p;
  try{const u=new URL(location.href);u.searchParams.delete('oyun');history.replaceState(history.state,'',u.pathname+(u.search||''));}catch(e){}
  (async()=>{await katalogHazir();go('oyun');})();}}catch(e){}
/* ?gorunum=piyasa|al|ver|rehber|takas… (uygulama kısayolları için genel açılış) */
try{const gv=new URLSearchParams(location.search).get('gorunum');if(gv&&/^[a-z]{2,12}$/.test(gv)){try{const u=new URL(location.href);u.searchParams.delete('gorunum');history.replaceState(history.state,'',u.pathname+(u.search||''));}catch(e){}
  (async()=>{await katalogHazir();if(document.getElementById('v-'+gv))go(gv);})();}}catch(e){}
window.kbOyunlar={paketAc,paketBoy,oranTablo,paketSetleri,setHavuzu,seviye,gununSorusu,bugun,ciz,fiyatOf,kartAcGit,kayit,katalogHazir,fiyatHazir,SEV_T,SEV_AD,ac:k=>{if(['booster','album','gunun','hangisi','rozet'].includes(k)){SEKME=k;try{localStorage.setItem('kb_oyun_sekme',k);}catch(e){}}go('oyun');}};
})();
