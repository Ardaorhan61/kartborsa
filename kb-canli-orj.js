/* ===== 27 Aralık 2026: canlı orijinallik kontrolü (Kart tara → Tek kart) =====
   Kart tanınınca kendiliğinden başlar: 1) ön yüz birkaç karede incelenir, 2) "kartı çevir" der, arka yüzü kendisi fark eder, 3) sonucu yazar.
   Tek fotoğraf yerine kareler BİRLEŞTİRİLİR: her küçük bölgenin (yazı, sembol, çizgi) uyumu karelerin en iyilerinden alınır; bir karedeki yansıma,
   titreme ya da bulanıklık sonucu bozmaz, gerçekten farklı baskı ise her karede farklı kalır.
   Ölçüm index.html'deki khKur / orj* işlevleridir; donma olmasın diye ayrı iş parçacığında (Worker) çalışır, fotoğraf cihazdan çıkmaz.
   SINIR: hizası doğru, taranmış resimden basılmış iyi bir kopya ve kâğıt kalitesi kameradan kesin ayırt edilemez. "Kesin orijinal" yazma. */
(function(){
'use strict';
if(typeof khKur!=='function'||typeof orjDetay!=='function')return;
const bekle=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- ölçüm (işçide ya da gerekirse sayfada çalışır; dışarıya bağımlı değildir) ---------- */
/* kartın yeri: önceki kareden takip → verilen kutu + bulunan çerçeveler → olmadı ayrıntılı arama */
function canliPoz(src,T,q){const gen=M=>{const k=KH.koseler(M);return (Math.hypot(k[1][0]-k[0][0],k[1][1]-k[0][1])+Math.hypot(k[2][0]-k[3][0],k[2][1]-k[3][1]))/2;};
  const son=(s,M,skor,d)=>{let en=gen(M);if(!(en>60))return null;const y=KH.hizala(KH.foto(s,en),T,M,[192,384]);if(y.skor>skor-.15){M=y.M;en=gen(M);}return {M,skor:Math.max(skor,y.skor),s,d,en};};
  if(q.M){const s=orjDon(src,q.d||0),e=gen(q.M);if(e>60){const y=KH.hizala(KH.foto(s,e),T,q.M,[48,96],10);if(y.skor>.55)return son(s,y.M,y.skor,q.d||0);}}
  let en=null;for(const d of q.donus||[0,2]){const s=orjDon(src,d),W=s.width,H=s.height,b=q.ek&&!d?[q.ek]:[];try{for(const k of taraKartBul(s,W,H).slice(0,3))b.push(k.r);}catch(e){}
    const o=63/88,bw=Math.min(W,H*o),bh=bw/o;for(const k of [.92,.78,.62])b.push([(W-bw*k)/2,(H-bh*k)/2,bw*k,bh*k,0]);
    for(const r of b){const y=KH.hizala(KH.foto(s,r[2]),T,KH.kesimden(r),[48],9);if(!en||y.skor>en.skor)en={M:y.M,skor:y.skor,s,d,w:r[2]};if(en.skor>.75)break;}
    if(en&&en.skor>.6)break;}
  if(!en||en.skor<.3)return en;
  const y=KH.bul(KH.foto(en.s,en.w),T,en.M,[96]);if(y.skor<.45)return {...en,skor:Math.min(en.skor,y.skor)};
  return son(en.s,y.M,y.skor,en.d)||en;}
function canliOlc(src,T,q){let p=canliPoz(src,T,q);if(q.derin&&(!p||!(p.en>60)||p.skor<.5))p=orjPoz(src,T,q.ek);
  if(!p||!(p.en>60)||p.skor<.45)return {yok:1,skor:p?p.skor:0};
  let d=orjDetay(p,T),m=orjOlc(p,T);
  if((d.oran>.02||m.kayma>.1)&&d.med>.45&&p.en>150){[m,d]=orjIki(p,T);}
  const r={M:Array.from(p.M),d:p.d,en:p.en,skor:p.skor,med:d.med,oran:d.oran,C:d.C,V:d.G2,nx:d.nx,ny:d.ny,uyum:m.uyum,kotu:m.kotu,kayma:m.kayma,parlak:m.parlak};
  if(q.renk){const c=orjRenk(m.R,T);r.ton=c.ton;r.doy=c.doy;}
  return r;}

/* ---------- işçi ---------- */
let ISCI=null;const YEREL={};
function isciAc(){if(ISCI)return ISCI;
  const yerel={is:async m=>{if(m.tur==='sablon'){YEREL[m.ad]=KH.sablon(m.bmp);return true;}await bekle(0);return canliOlc(m.bmp,YEREL[m.ad],m.q);},yerel:true};
  if(typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined')return ISCI=yerel;
  try{const c=new OffscreenCanvas(2,2).getContext('2d');if(!c)return ISCI=yerel;
    const kod="self.document={createElement:()=>new OffscreenCanvas(1,1)};\n"+[khKur,taraKartBul,orjDon,orjPoz,orjOlc,orjRenk,orjDetay,orjKume,orjIki,canliPoz,canliOlc].map(f=>f.toString()).join('\n')+
      "\nconst KH=khKur(),S={};const cz=b=>{const c=new OffscreenCanvas(b.width,b.height);c.getContext('2d',{willReadFrequently:true}).drawImage(b,0,0);b.close&&b.close();return c;};"+
      "\nonmessage=e=>{const m=e.data;try{let r=true;if(m.tur==='sablon')S[m.ad]=KH.sablon(cz(m.bmp));else r=canliOlc(cz(m.bmp),S[m.ad],m.q);postMessage({no:m.no,r});}catch(h){postMessage({no:m.no,hata:String(h&&h.message||h)});}};";
    const w=new Worker(URL.createObjectURL(new Blob([kod],{type:'text/javascript'}))),B=new Map();let no=0;
    w.onmessage=e=>{const b=B.get(e.data.no);if(!b)return;B.delete(e.data.no);e.data.hata?b[1](new Error(e.data.hata)):b[0](e.data.r);};
    w.onerror=()=>{for(const b of B.values())b[1](new Error('işçi'));B.clear();ISCI=yerel;};
    ISCI={is:async m=>{const bmp=await createImageBitmap(m.bmp);return new Promise((ok,no2)=>{const n=++no;B.set(n,[ok,no2]);w.postMessage({...m,bmp,no:n},[bmp]);setTimeout(()=>{if(B.delete(n))no2(new Error('süre doldu'));},20000);});}};
  }catch(e){ISCI=yerel;}
  return ISCI;}
const SAB={};
async function sablonHazir(ad,al){const is=isciAc();if(SAB[ad]===is)return true;const b=await al();if(!b)return false;await is.is({tur:'sablon',ad,bmp:b});SAB[ad]=is;
  const k=Object.keys(SAB).filter(x=>x!==ad&&!x.startsWith('arka-'));if(k.length>12)delete SAB[k[0]];return true;}
const onSablon=c=>sablonHazir(c[14],()=>KH.resim(c,true));
const arkaSablon=k=>sablonHazir('arka-'+k,async()=>(await orjArkaSablon(k)).src);

/* ---------- karelerin birleştirilmesi ve karar ---------- */
const med=v=>{const z=v.slice().sort((a,b)=>a-b);return z.length?z[z.length>>1]:0;};
function birlestir(K){const {nx,ny}=K[0],n=nx*ny,F=new Float32Array(n).fill(NaN);let var_=0,gor=0;
  for(let i=0;i<n;i++){const v=[];let y=0;for(const k of K){if(k.V[i])y=1;const c=k.C[i];if(c===c)v.push(c);}if(y)var_++;if(!v.length)continue;gor++;v.sort((a,b)=>b-a);F[i]=v.length>=3?(v[0]+v[1])/2:v[0];}
  const r=orjKume(F,nx,ny);return {...r,kapsam:var_?gor/var_:0,uyum:med(K.map(k=>k.uyum)),kotu:Math.min(...K.map(k=>k.kotu)),kayma:med(K.map(k=>k.kayma)),ton:K[0].ton!=null?med(K.map(k=>k.ton)):null,doy:K[0].doy!=null?med(K.map(k=>k.doy)):null,say:K.length};}
/* iki eşik: "geç" sınırının altı orijinal görünüyor, "fark" sınırının üstü sahte olabilir, arası emin olamadım. Fark sınırları orjOn / orjArkaBak ile aynı.
   Geçme sınırı kareler birleştiği için daha sıkı (27 Aralık 2026 ölçümü: gerçeklerde oran 0–.003, kayma 0–.1; bozuk baskılarda oran ≥ .013 ve kayma ≥ .147). */
const ESIK={on:{gec:.02,gecKay:.12,oran:.045,kotu:.1,kayma:.2,med:.78,kare:3},arka:{gec:.035,gecKay:.12,oran:.08,kotu:.15,kayma:.2,med:.78,kare:3}};
const EN_COK=8;
function karar(tur,K,arkaTur){const iyi=K.filter(k=>k.med>=.55&&k.uyum>=.45&&k.en>=240&&k.parlak<=.35).sort((a,b)=>b.med-a.med).slice(0,6),E=ESIK[tur];if(iyi.length<E.kare)return {hazir:false,say:iyi.length};
  const r=birlestir(iyi),renk=tur==='on'||r.ton==null||!(Math.abs(r.ton)>18||r.doy<(arkaTur==='en'?.78:.6));
  const gecti=r.med>=E.med&&r.oran<=E.gec&&r.kotu<=E.kotu&&r.kayma<=E.gecKay&&r.kapsam>=.8&&renk;
  if(gecti)return {hazir:true,sonuc:'iyi',r,say:iyi.length};
  if(K.length<EN_COK)return {hazir:false,say:iyi.length,r};
  const net=r.med>=.7&&r.kapsam>=.7,fark=r.oran>E.oran*1.25||r.kotu>E.kotu||r.kayma>E.kayma+.05;
  if(net&&fark)return {hazir:true,sonuc:'fark',neden:r.oran>E.oran*1.25||r.kotu>E.kotu?'baski':'kayma',r,say:iyi.length};
  /* renk ışığa bağlıdır: baskı uyuyor ama renk hafif farklıysa "sahte" demez, gün ışığında tekrar ister */
  if(net&&!renk)return {hazir:true,sonuc:Math.abs(r.ton)>22||r.doy<.62?'fark':'belirsiz',neden:'renk',r,say:iyi.length};
  return {hazir:true,sonuc:'belirsiz',neden:net&&(r.oran>E.gec||r.kayma>E.gecKay)?'ufak':null,r,say:iyi.length};}

/* ---------- ekran ---------- */
const st=document.createElement('style');st.textContent=`
.kboUst{position:absolute;left:0;right:0;top:0;z-index:1;padding:9px 56px 22px 10px;background:linear-gradient(#000c,#0008 60%,#0000);color:#fff;pointer-events:none;text-align:left}
.kboUst b{display:block;font-size:15px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kboUst span{font-size:12px;opacity:.9}
.kboAlt{position:absolute;left:8px;right:8px;bottom:8px;z-index:2;border-radius:12px;padding:9px 11px;background:rgba(8,12,24,.88);color:#fff;font-size:13px;line-height:1.35;text-align:center;pointer-events:none}
.kboAlt strong{display:block;font-size:16px;line-height:1.25}
.kboAlt.iyi{background:#12833f}.kboAlt.fark{background:#b3261e}.kboAlt.belirsiz{background:#8a5a00}
.kboAdim{display:flex;gap:6px;margin-top:7px}
.kboAdim i{flex:1;height:5px;border-radius:5px;background:#fff3;overflow:hidden;display:block}.kboAdim i::after{content:"";display:block;height:100%;width:100%;transform:scaleX(var(--p,0));transform-origin:0 50%;background:#4ade80;transition:transform .3s}
.kboCevir{display:inline-block;animation:kboCevir 1.6s ease-in-out infinite}
@keyframes kboCevir{0%,30%{transform:rotateY(0)}70%,100%{transform:rotateY(180deg)}}
.kboSonuc{margin-top:12px;border-radius:14px;padding:14px;border:2px solid var(--line);text-align:left}
.kboSonuc.iyi{border-color:#22c55e;background:color-mix(in srgb,#22c55e 12%,var(--panel))}.kboSonuc.fark{border-color:#ef4444;background:color-mix(in srgb,#ef4444 12%,var(--panel))}.kboSonuc.belirsiz{border-color:#f0a53a;background:color-mix(in srgb,#f0a53a 12%,var(--panel))}
.kboSonuc h3{margin:0 0 4px;font-size:20px;line-height:1.2}
.kboSonuc ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px;font-size:14px}
.kboSonuc img{max-width:150px;border-radius:8px;display:block}
@media (prefers-reduced-motion:reduce){.kboCevir{animation:none}}`;document.head.append(st);
const yz=v=>'%'+Math.max(0,Math.min(100,Math.round(v*100)));
const BASLIK={iyi:'✅ Orijinal görünüyor',fark:'⛔ Sahte olabilir',belirsiz:'❔ Emin olamadım'};
const NEDEN={baski:'yazı, sembol ya da çizim gerçek karttan farklı',kayma:'yazıların ya da resmin yeri kaymış',renk:'arka yüzün mavisi gerçek karttan farklı'};
function sonucKutu(o,on,arka,arkaTur,yeniden){let g='belirsiz',alt='';
  if(on.sonuc==='fark'||arka&&arka.sonuc==='fark'){g='fark';alt=[el('span',{text:on.sonuc==='fark'?'Ön yüz uymuyor:':'Arka yüz uymuyor:'}),' ',el('span',{text:NEDEN[(on.sonuc==='fark'?on:arka).neden]})];}
  else if(on.sonuc==='iyi'&&arka&&arka.sonuc==='iyi'){g='iyi';alt='Ön ve arka yüzün baskısı gerçek kartla uyuşuyor.';}
  else if(on.neden==='ufak'||arka&&arka.neden==='ufak'){alt='Küçük farklar gördüm ama kesin bir şey söyleyemem. Kılıfından çıkar, düzleştir ve yeniden dene.';}
  else if(on.sonuc==='iyi'){alt=arka&&arka.neden==='renk'?'Baskı uyuşuyor ama arka yüzün mavisi farklı görünüyor. Bu, sarı ışıktan da olabilir; gün ışığında yeniden dene.':arkaTur?'Ön yüz uyuşuyor ama arka yüz tam incelenemedi.':'Ön yüz uyuşuyor. Bu kartın arka yüzü için karşılaştırma örneği yok, arkasını kendin kontrol et.';}
  else alt='Görüntü ince ayrıntıları incelemeye yetmedi. Işığı yandan al, kartı düz tut ve yeniden dene.';
  const sat=(ad,x)=>el('li',{},(x?x.sonuc==='iyi'?'✓':x.sonuc==='fark'?'✗':'•':'•')+' ',el('b',{text:ad}),': ',el('span',{text:!x?'bakılmadı':x.sonuc==='iyi'?'uyuşuyor':x.sonuc==='fark'?NEDEN[x.neden]:x.neden==='ufak'?'küçük farklar var':x.neden==='renk'?'renk farklı görünüyor':'net görülemedi'}),x&&x.r&&x.sonuc==='iyi'?' '+yz(x.r.med):null);
  const k=el('div',{class:'kboSonuc '+g,role:'status'},el('h3',{text:BASLIK[g]}),el('div',{},...[].concat(alt)),el('ul',{},sat('Ön yüz',on),arkaTur?sat('Arka yüz',arka):null));
  for(const [x,ad] of [[on,'Ön yüzde farklı yerler turuncu çerçeveli:'],[arka,'Arka yüzde farklı yerler turuncu çerçeveli:']])if(x&&x.sonuc==='fark'&&x.resim&&x.r.kume.length){k.append(el('div',{class:'small',style:'margin:10px 0 6px',text:ad}),el('img',{src:x.resim,alt:ad}));}
  k.append(el('div',{class:'muted small',style:'margin-top:10px',text:g==='fark'?'Kir, çizik, kılıf ya da parmak da fark gibi görünebilir. Kılıfından çıkarıp bir kez daha dene; sonuç aynıysa satın alma.'+orjNot2003(CAT.cards[o.i]):'Kamera kâğıdın kalitesini ve çok iyi bir kopyayı ayırt edemez. Pahalı kartta PSA ya da CGC onayı iste.'}),
    el('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'},yeniden?el('button',{class:'btn sec',type:'button',onclick:yeniden},'Yeniden kontrol et'):null,el('button',{class:'btn sec',type:'button',onclick:()=>{taraKamDurdur();orjKontrol(o.i);}},'Fotoğrafla ayrıntılı kontrol')));
  o.sonucEl.querySelectorAll('.kboSonuc').forEach(x=>x.remove());o.sonucEl.append(k);return g;}
const isaretli=(kare,r)=>{try{if(!kare)return null;const R=KH.duzelt(orjDon(kare.src,kare.d),kare.M,640);return orjIsaret(R,r.kume).toDataURL('image/jpeg',.8);}catch(e){return null;}};

/* ---------- canlı akış ---------- */
function basla(o){let durdu=false;const c=CAT.cards[o.i],arkaTur=orjArkaTuru(c),v=taraDeger(c[14]);
  o.kutu.querySelectorAll('.kboUst,.kboAlt').forEach(x=>x.remove());
  const ust=el('div',{class:'kboUst'},el('b',{text:c[0]}),el('span',{text:[setOf(c)[1],'#'+c[2],v?tlx(v):''].filter(Boolean).join(' · ')}));
  const yazi=el('div'),a1=el('i'),a2=el('i'),alt=el('div',{class:'kboAlt'},yazi,el('div',{class:'kboAdim'},a1,arkaTur?a2:null));o.kutu.append(ust,alt);
  const de=(b,t,s)=>{yazi.replaceChildren(el('strong',{},b),t?document.createTextNode(t):'');alt.className='kboAlt'+(s?' '+s:'');};
  const canli=()=>!durdu&&document.body.contains(o.video)&&TARA.stream;
  const yakala=()=>{const q=o.olcu(),k=Math.min(1,1500/Math.max(q.sw,q.sh)),cv=document.createElement('canvas');cv.width=Math.round(q.sw*k);cv.height=Math.round(q.sh*k);cv.getContext('2d').drawImage(o.video,q.sx,q.sy,q.sw,q.sh,0,0,cv.width,cv.height);cv.q=q;cv.k=k;return cv;};
  const netlik=cv=>{const c2=document.createElement('canvas');c2.width=200;c2.height=280;const g=c2.getContext('2d',{willReadFrequently:true});const w=cv.width*.5,h=w*1.4;g.drawImage(cv,(cv.width-w)/2,(cv.height-h)/2,w,h,0,0,200,280);const d=g.getImageData(0,0,200,280).data;let s=0;for(let y=1;y<279;y+=2)for(let x=1;x<199;x++){const i=(y*200+x)*4+1,z=2*d[i]-d[i-4]-d[i+4];s+=z*z;}return s;};
  async function yuz(tur,ad,ek,cubuk){const K=[];let M=null,d=0,enNet=0,atla=0,kayip=0,enIyi=null,baska=0,bas=performance.now();
    while(canli()){
      if(document.hidden){await bekle(400);continue;}
      const src=yakala(),n=netlik(src);enNet=Math.max(enNet*.97,n);if(n<enNet*.4&&atla<3){atla++;await bekle(70);continue;}atla=0;
      let r;try{r=await isciAc().is({tur:'kare',ad,bmp:src,q:{M,d,ek:M?null:ek,renk:tur==='arka',derin:tur==='on'&&kayip===2,donus:[0,2]}});}catch(e){r={yok:1,skor:0};SAB[ad]=null;try{tur==='on'?await onSablon(c):await arkaSablon(arkaTur);}catch(_){}}
      if(!canli())return null;
      if(r.yok){M=null;ek=null;kayip++;
        if(kayip%2===0){const b=o.bak();if(b&&b.d<=24&&!o.benzer(b.i)){if(++baska>=2)return {degisti:true};}else baska=0;}
        if(tur==='on'){if(kayip>=5&&performance.now()-bas>12000)return {sonuc:'belirsiz'};if(kayip>=3)de('Kartı çerçeveye al','Düz ve sabit tut, tamamı görünsün.');}
        await bekle(tur==='arka'?200:90);continue;}
      kayip=0;baska=0;M=r.M;d=r.d;K.push(r);if(!enIyi||r.med>enIyi.med)enIyi={med:r.med,M:r.M,d:r.d,src};if(K.length>14)K.shift();
      const z=karar(tur,K,arkaTur);cubuk.style.setProperty('--p',String(Math.min(1,z.hazir?1:Math.max(z.say/ESIK[tur].kare*.75,K.length/EN_COK))));
      const ybas=tur==='on'?'Ön yüz inceleniyor…':'Arka yüz inceleniyor…';
      de(ybas,r.en<300?'Biraz yaklaştır.':r.parlak>.12?'Işık yansıyor, kartı hafifçe eğ.':r.med<.6?(o.fener()?'Görüntü bulanık, sabit tut ya da feneri aç.':'Görüntü bulanık, sabit tut.'):'Sabit tut.');
      if(z.hazir&&(z.sonuc!=='belirsiz'||K.length>=12||performance.now()-bas>25000)){if(z.sonuc==='fark')z.resim=isaretli(enIyi,z.r);return z;}
      await bekle(30);}
    return null;}
  const temiz=()=>{ust.remove();alt.remove();};
  (async()=>{try{
    de('Orijinallik kontrolü','Hazırlanıyor…');
    if(!await onSablon(c)){de('Orijinallik kontrol edilemedi','Bu kartın karşılaştırma resmi açılamadı.','belirsiz');await bekle(2500);temiz();return;}
    if(arkaTur)arkaSablon(arkaTur).catch(()=>{});
    let ek=null;if(o.ek){const q=o.olcu(),k=Math.min(1,1500/Math.max(q.sw,q.sh)),f=.96,[x,y,w,h,a]=o.ek;ek=[(q.sw*.02+x/630*q.sw*f)*k,(q.sh*.02+y/880*q.sh*f)*k,w/630*q.sw*f*k,h/880*q.sh*f*k,a||0];}
    const on=await yuz('on',c[14],ek,a1);if(!on)return;if(on.degisti){temiz();return;}
    let arka=null;const yeniden=()=>{if(!document.body.contains(o.video)||!TARA.stream)return;durdu=true;o.sonucEl.querySelectorAll('.kboSonuc').forEach(x=>x.remove());o.yeniden?o.yeniden():0;};
    if(on.sonuc==='iyi'&&arkaTur){a1.style.setProperty('--p','1');try{taraBip();}catch(e){}
      yazi.replaceChildren(el('strong',{},el('span',{class:'kboCevir',text:'🔄'}),' Ön yüz tamam, kartı çevir'),document.createTextNode('Arka yüzü görünce kendiliğinden bakacağım.'));o.durum('Ön yüz uyuşuyor. Şimdi kartın arkasını göster.');
      let hz=false;try{hz=await arkaSablon(arkaTur);}catch(e){}
      if(hz){arka=await yuz('arka','arka-'+arkaTur,null,a2);if(!arka){if(durdu)temiz();return;}if(arka.degisti){sonucKutu(o,on,null,arkaTur,yeniden);temiz();return;}}}
    const g=sonucKutu(o,on,arka,arkaTur,yeniden);de(BASLIK[g],g==='iyi'?'Ön ve arka yüz gerçek kartla uyuşuyor.':g==='fark'?'Ayrıntılar aşağıda.':'Nedeni aşağıda yazıyor.',g);o.durum('Başka kart için kartı değiştir.');
    try{taraBip(g==='iyi');}catch(e){}setTimeout(temiz,6000);
  }catch(e){console.warn('canlı orijinallik',e);temiz();}finally{if(!durdu)o.bitti();}})();
  return {dur(){durdu=true;temiz();}};}

/* ---------- fotoğraftan tara: ön yüz tek kareyle ---------- */
async function foto(o){const c=CAT.cards[o.i],b=el('div',{class:'kboSonuc belirsiz'},'🛡 Orijinallik kontrol ediliyor…');o.sonucEl.append(b);
  try{const r=await orjOn(o.src,o.i);if(!b.isConnected)return;b.remove();
    const s=r.ok?'iyi':r.fark?'fark':'belirsiz',k=el('div',{class:'kboSonuc '+(s==='iyi'?'belirsiz':s),role:'status'},el('h3',{text:s==='iyi'?'✓ Ön yüz uyuşuyor':BASLIK[s]}),el('div',{text:r.mesaj}));
    if(s==='fark'&&r.R)k.append(el('img',{src:r.R.toDataURL('image/jpeg',.8),alt:'Farklı yerler',style:'margin-top:10px'}));
    k.append(el('div',{style:'margin-top:10px'},el('button',{class:'btn sec',type:'button',onclick:()=>{taraKamDurdur();orjKontrol(o.i,{},{on:o.src});}},'Arka yüzü de kontrol et')));o.sonucEl.append(k);
  }catch(e){b.remove();}}

window.kbCanliOrj={basla,foto,_olc:async(tur,ad,src,q)=>isciAc().is({tur:'kare',ad,bmp:src,q}),_on:onSablon,_arka:arkaSablon,_karar:karar,_birlestir:birlestir};
})();
