/* ===== 20 Aralık 2026: Dükkan ve etkinlik haritası (menüde "Harita", data-v="harita") =====
   index.html sonunda <script src="/harita.js" defer> ile yüklenir. Harita kütüphanesi (kb-leaflet.js, Leaflet 1.9.4) yalnız
   Harita açılınca yüklenir; harita döşemeleri OpenStreetMap'ten gelir (atıf haritanın köşesinde).
   Veri: Supabase etkinlikler tablosu + magazalar.lat/lng (supabase-harita.sql). Tablo yoksa sayfa "yakında" der, site bozulmaz.
   - Herkes yayındaki etkinlikleri ve aktif dükkanları görür. Giriş yapan etkinlik önerir (yönetici onaylar; yöneticininki doğrudan yayında).
   - Mağaza sahibi dükkanının yerini haritaya tıklayarak işaretler. Adresten bulma: OpenStreetMap Nominatim (yalnız düğmeye basınca, tek istek). */
(function(){
'use strict';
if(typeof el!=='function')return;
const css=`
#hrHarita{height:min(56vh,460px);border-radius:12px;overflow:hidden;border:1px solid var(--line);background:#dfe6ee;z-index:0}
.hrFil{display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin:0 0 12px}
.hrFil>div{flex:1 1 140px;max-width:220px}
.hrListe{display:grid;gap:10px;margin-top:14px}
.hrOge{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);cursor:pointer}
.hrOge:hover{border-color:var(--accent)}
.hrTarih{flex:0 0 56px;text-align:center;border-radius:10px;background:var(--panel);border:1px solid var(--line);padding:6px 2px;line-height:1.1}
.hrTarih b{display:block;font-size:22px}
.hrTarih span{font-size:11px;text-transform:uppercase;opacity:.8}
.hrPin{width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:grid;place-items:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)}
.hrPin i{transform:rotate(45deg);font-style:normal;font-size:15px;line-height:1}
.hrPin.e{background:#e2463b}.hrPin.d{background:#2f6fe0}.hrPin.y{background:#f0a53a}
.leaflet-popup-content{margin:10px 12px;font:14px/1.4 Figtree,Inter,sans-serif;color:#111}
.leaflet-popup-content b{display:block;margin-bottom:2px}
.leaflet-popup-content button{margin-top:6px;border:0;border-radius:8px;padding:6px 10px;background:#1c2550;color:#fff;font-weight:700;cursor:pointer}
.hrEtiket{display:inline-block;font-size:11px;font-weight:700;border-radius:6px;padding:1px 7px;margin-right:4px;background:var(--panel);border:1px solid var(--line)}
.hrSec{height:260px;border-radius:10px;overflow:hidden;border:1px solid var(--line);margin-top:6px}
`;
const ikonCss='body.t3 header nav button[data-v=harita]::before{-webkit-mask-image:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>')+'");mask-image:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>')+'")}';
const st=document.createElement('style');st.id='harita-css';st.textContent=css+ikonCss;document.head.appendChild(st);

const ILLER='Adana Adıyaman Afyonkarahisar Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir Bartın Batman Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Iğdır Isparta İstanbul İzmir Kahramanmaraş Karabük Karaman Kars Kastamonu Kayseri Kilis Kırıkkale Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu Osmaniye Rize Sakarya Samsun Şanlıurfa Siirt Sinop Sivas Şırnak Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak'.split(' ');
const TUR={turnuva:'🏆 Turnuva',bulusma:'🤝 Buluşma',takas:'🔁 Takas günü',lansman:'🚀 Set lansmanı',diger:'📌 Diğer'};
const OYUN={pokemon:'Pokémon',cyberpunk:'Cyberpunk TCG',magic:'Magic: The Gathering',hepsi:'Tüm oyunlar'};
const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const tarihYaz=d=>{try{return new Date(d).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return String(d);}};
const yonetici=()=>typeof YONETICI!=='undefined'&&YONETICI===true;
const tYok=e=>typeof tabloYok==='function'?tabloYok(e):!!e&&(e.code==='42P01'||e.code==='PGRST205'||/does not exist|schema cache|Could not find/i.test(e.message||''));

let LF=null;
function leafletYukle(){if(window.L&&window.L.map)return Promise.resolve(window.L);if(LF)return LF;
  LF=new Promise((ok,no)=>{const s=document.createElement('script');s.src='/kb-leaflet.js?v=1';s.onload=()=>window.L?ok(window.L):no(new Error('harita yüklenemedi'));s.onerror=()=>{LF=null;no(new Error('harita yüklenemedi'));};document.head.appendChild(s);});return LF;}
const pin=(L,tur,ik)=>L.divIcon({className:'',html:'<div class="hrPin '+tur+'"><i>'+ik+'</i></div>',iconSize:[30,30],iconAnchor:[15,30],popupAnchor:[0,-28]});
const zemin=L=>L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> katkıcıları'});

/* ---------- veri ---------- */
let ETK=null,DUK=null,DURUM='';
async function veriYukle(){
  ETK=[];DUK=[];DURUM='';
  if(typeof SB==='undefined'||!SB){for(let i=0;i<40&&(typeof SB==='undefined'||!SB);i++)await new Promise(r=>setTimeout(r,250));}
  if(typeof SB==='undefined'||!SB){DURUM='baglanti';return;}
  const dun=new Date(Date.now()-36*3600e3).toISOString();
  try{const r=await SB.from('etkinlikler').select('*').or('baslangic.gte."'+dun+'",bitis.gte."'+dun+'"').order('baslangic',{ascending:true}).limit(300);
    if(r.error){if(tYok(r.error))DURUM='tablo-yok';else console.warn('etkinlikler',r.error);}else ETK=r.data||[];}catch(e){console.warn(e);}
  try{let r=await SB.from('magazalar').select('id,owner,ad,slug,sehir,adres,logo_url,durum,bitis,lat,lng');
    if(r.error&&/lat|column/i.test(r.error.message||''))r=await SB.from('magazalar').select('id,owner,ad,slug,sehir,adres,logo_url,durum,bitis');
    if(!r.error){const simdi=new Date();DUK=(r.data||[]).filter(m=>(m.durum==='aktif'&&m.bitis&&new Date(m.bitis)>simdi)||(typeof USER!=='undefined'&&USER&&m.owner===USER.id));}}catch(e){}
}

/* ---------- görünüm ---------- */
let FIL={tur:'hepsi',oyun:'',sehir:''},MAP=null,KATMAN=null;
function gorunumKur(){
  if(document.getElementById('v-harita'))return;const main=document.querySelector('main');if(!main)return;
  main.append(el('section',{class:'view',id:'v-harita'}));
  const pb=document.getElementById('navProfil');if(!pb)return;
  const nb=el('button',{'data-v':'harita',id:'navHarita'},'Harita');nb.addEventListener('click',()=>go('harita'));pb.parentNode.insertBefore(nb,pb);
  const _g=window.go;window.go=function(v){const r=_g.apply(this,arguments);try{if(v==='harita')ciz();}catch(e){console.warn('harita',e);}return r;};
}
async function ciz(){
  const v=document.getElementById('v-harita');if(!v)return;
  if(MAP){try{MAP.remove();}catch(e){}MAP=null;}
  v.innerHTML='';v.append(el('h2',{style:'margin-top:0',text:'Dükkanlar ve etkinlikler'}),el('div',{class:'muted small',text:'Yükleniyor…'}));
  await veriYukle();
  v.innerHTML='';
  v.append(el('h2',{style:'margin-top:0',text:'Dükkanlar ve etkinlikler'}),
    el('p',{class:'muted',style:'margin-top:-4px',text:'Türkiye\'deki kart dükkanları, turnuvalar, buluşmalar ve takas günleri.'}));
  if(DURUM==='tablo-yok'){v.append(el('div',{class:'card'},el('b',{text:'Harita çok yakında açılıyor.'}),el('div',{class:'muted small',style:'margin-top:4px',text:'Etkinlik ve dükkan bilgileri hazırlanıyor.'})));}
  const selTur=el('select',{'aria-label':'Ne gösterilsin'},...[['hepsi','Hepsi'],['etkinlik','Etkinlikler'],['dukkan','Dükkanlar']].map(([k,t])=>el('option',{value:k},t)));
  const selOyun=el('select',{'aria-label':'Oyun'},el('option',{value:''},'Tüm oyunlar'),...['pokemon','cyberpunk','magic'].map(k=>el('option',{value:k},OYUN[k])));
  const sehirler=[...new Set([...ETK.map(e=>e.sehir),...DUK.map(d=>d.sehir)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
  const selSehir=el('select',{'aria-label':'Şehir'},el('option',{value:''},'Tüm şehirler'),...sehirler.map(s=>el('option',{value:s},s)));
  selTur.value=FIL.tur;selOyun.value=FIL.oyun;selSehir.value=sehirler.includes(FIL.sehir)?FIL.sehir:'';
  const yenile=()=>{FIL={tur:selTur.value,oyun:selOyun.value,sehir:selSehir.value};isaretle();listeCiz();};
  [selTur,selOyun,selSehir].forEach(s=>s.addEventListener('change',yenile));
  const dugmeler=el('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px'});
  if(DURUM!=='tablo-yok'){
    dugmeler.append(el('button',{class:'btn',type:'button',onclick:()=>etkinlikFormu()},yonetici()?'➕ Etkinlik ekle':'➕ Etkinlik öner'));
    const benim=DUK.find(d=>typeof USER!=='undefined'&&USER&&d.owner===USER.id);
    if(benim&&'lat' in benim)dugmeler.append(el('button',{class:'btn sec',type:'button',onclick:()=>dukkanKonum(benim)},benim.lat!=null?'📍 Dükkanımın yerini değiştir':'📍 Dükkanımın yerini işaretle'));
  }
  const harita=el('div',{id:'hrHarita',role:'region','aria-label':'Harita'});
  const liste=el('div',{class:'hrListe'});
  v.append(el('div',{class:'hrFil'},el('div',{},el('label',{},'Göster'),selTur),el('div',{},el('label',{},'Oyun'),selOyun),el('div',{},el('label',{},'Şehir'),selSehir)),dugmeler,harita,liste);
  if(yonetici()&&DURUM!=='tablo-yok')v.append(yoneticiKutusu());
  v.append(el('div',{class:'muted small',style:'margin-top:12px',text:'Etkinlik bilgileri düzenleyenlerden gelir; gitmeden önce düzenleyiciyle teyit et. Mağaza vitrini olan fiziksel dükkanlar haritada görünür.'}));
  function filtre(){const e=FIL.tur==='dukkan'?[]:ETK.filter(x=>x.durum==='yayinda'&&(!FIL.oyun||x.oyun===FIL.oyun||x.oyun==='hepsi')&&(!FIL.sehir||x.sehir===FIL.sehir));
    const d=FIL.tur==='etkinlik'?[]:DUK.filter(x=>(!FIL.sehir||x.sehir===FIL.sehir));return {e,d};}
  function isaretle(){if(!MAP||!window.L)return;const L=window.L;if(KATMAN)KATMAN.remove();KATMAN=L.layerGroup().addTo(MAP);const {e,d}=filtre();const nok=[];
    e.forEach(x=>{if(x.lat==null||x.lng==null)return;const m=L.marker([x.lat,x.lng],{icon:pin(L,'e',(TUR[x.tur]||'📌').split(' ')[0]),title:x.baslik}).addTo(KATMAN);
      const p=document.createElement('div');p.append(el('b',{text:x.baslik}),el('div',{text:tarihYaz(x.baslangic)}),el('div',{text:x.sehir}),el('button',{type:'button',onclick:()=>etkinlikDetay(x)},'Detay'));m.bindPopup(p);nok.push([x.lat,x.lng]);});
    d.forEach(x=>{if(x.lat==null||x.lng==null)return;const m=L.marker([x.lat,x.lng],{icon:pin(L,'d','🏪'),title:x.ad}).addTo(KATMAN);
      const p=document.createElement('div');p.append(el('b',{text:x.ad}),el('div',{text:[x.sehir,x.adres].filter(Boolean).join(' · ')}),el('button',{type:'button',onclick:()=>{try{mgzAc(x.slug);}catch(e){}}},'Mağazayı aç'));m.bindPopup(p);nok.push([x.lat,x.lng]);});
    if(nok.length===1)MAP.setView(nok[0],12);else if(nok.length>1)MAP.fitBounds(nok,{padding:[30,30],maxZoom:12});else MAP.setView([39.1,35.2],5);}
  function listeCiz(){const {e,d}=filtre();liste.innerHTML='';
    if(!e.length&&!d.length){liste.append(el('div',{class:'card muted',text:DURUM==='tablo-yok'?'Henüz gösterilecek bir şey yok.':'Bu seçimde yaklaşan etkinlik ya da dükkan yok. Bildiğin bir etkinlik varsa öner!'}));return;}
    if(e.length)liste.append(el('h3',{style:'margin:6px 0 0;font-size:16px',text:'Yaklaşan etkinlikler'}));
    e.forEach(x=>{const d0=new Date(x.baslangic);const tg=el('div',{class:'hrTarih'},el('b',{text:d0.toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric'})}),el('span',{text:AY[+d0.toLocaleString('en-US',{timeZone:'Europe/Istanbul',month:'numeric'})-1]}));
      liste.append(el('div',{class:'hrOge',role:'button',tabindex:'0',onclick:()=>etkinlikDetay(x),onkeydown:ev=>{if(ev.key==='Enter')etkinlikDetay(x);}},tg,
        el('div',{style:'min-width:0'},el('b',{text:x.baslik}),el('div',{class:'small',style:'margin-top:2px'},el('span',{class:'hrEtiket',text:TUR[x.tur]||x.tur}),el('span',{class:'hrEtiket',text:OYUN[x.oyun]||x.oyun})),
          el('div',{class:'muted small',style:'margin-top:4px',text:tarihYaz(x.baslangic)+' · '+x.sehir+(x.ucret?' · '+x.ucret:'')}))));});
    if(d.length)liste.append(el('h3',{style:'margin:10px 0 0;font-size:16px',text:'Kart dükkanları'}));
    d.forEach(x=>liste.append(el('div',{class:'hrOge',role:'button',tabindex:'0',onclick:()=>{try{mgzAc(x.slug);}catch(e){}},onkeydown:ev=>{if(ev.key==='Enter'){try{mgzAc(x.slug);}catch(e){}}}},
      el('div',{class:'hrTarih'},el('b',{text:'🏪'})),el('div',{style:'min-width:0'},el('b',{text:x.ad}),el('div',{class:'muted small',text:[x.sehir,x.adres].filter(Boolean).join(' · ')||'Adres yok'}),
        x.lat==null?el('div',{class:'muted small',text:'Haritada yeri işaretlenmemiş'}):null))));}
  listeCiz();document.dispatchEvent(new Event('kbHaritaVeri'));
  try{const L=await leafletYukle();if(!document.body.contains(harita))return;
    MAP=L.map(harita,{scrollWheelZoom:false,zoomControl:true}).setView([39.1,35.2],5);zemin(L).addTo(MAP);
    harita.addEventListener('click',()=>MAP&&MAP.scrollWheelZoom.enable(),{once:true});
    isaretle();setTimeout(()=>MAP&&MAP.invalidateSize(),200);}
  catch(e){harita.replaceChildren(el('div',{class:'muted small',style:'padding:14px',text:'Harita yüklenemedi; aşağıdaki listeyi kullanabilirsin.'}));}
}

/* ---------- etkinlik detayı ---------- */
function icsIndir(x){const f=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const bit=x.bitis||new Date(new Date(x.baslangic).getTime()+3*3600e3).toISOString();
  const kac=s=>String(s||'').replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');
  const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KartBorsa//Etkinlik//TR','BEGIN:VEVENT','UID:'+x.id+'@kartborsa.com','DTSTAMP:'+f(new Date()),'DTSTART:'+f(x.baslangic),'DTEND:'+f(bit),
    'SUMMARY:'+kac(x.baslik),'LOCATION:'+kac([x.adres,x.sehir].filter(Boolean).join(', ')),'DESCRIPTION:'+kac((x.aciklama||'')+(x.link?'\n'+x.link:'')),'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=el('a',{href:URL.createObjectURL(new Blob([t],{type:'text/calendar'})),download:'kartborsa-etkinlik.ics'});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);}
function etkinlikDetay(x){const b=document.getElementById('modalBody');b.innerHTML='';
  const yol=x.lat!=null?'https://www.google.com/maps/dir/?api=1&destination='+x.lat+','+x.lng:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([x.adres,x.sehir].filter(Boolean).join(', '));
  b.append(el('div',{style:'display:flex;justify-content:space-between;gap:10px;margin-bottom:10px'},el('h2',{style:'margin:0',text:x.baslik}),el('button',{class:'btn sec',type:'button',onclick:closeModal},'Kapat')),
    el('div',{},el('span',{class:'hrEtiket',text:TUR[x.tur]||x.tur}),el('span',{class:'hrEtiket',text:OYUN[x.oyun]||x.oyun}),x.durum!=='yayinda'?el('span',{class:'hrEtiket',style:'background:#f0a53a;color:#111',text:x.durum==='reddedildi'?'Reddedildi':'Onay bekliyor'}):null),
    el('dl',{style:'margin:12px 0'},el('dt',{},'Ne zaman'),el('dd',{text:tarihYaz(x.baslangic)+(x.bitis?' – '+tarihYaz(x.bitis):'')}),
      el('dt',{},'Nerede'),el('dd',{text:[x.adres,x.sehir].filter(Boolean).join(', ')}),
      x.ucret?el('dt',{},'Katılım'):null,x.ucret?el('dd',{text:x.ucret}):null),
    x.aciklama?el('p',{style:'white-space:pre-wrap',text:x.aciklama}):null,
    el('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},
      el('a',{class:'btn',href:yol,target:'_blank',rel:'noopener'},'📍 Yol tarifi'),
      el('button',{class:'btn sec',type:'button',onclick:()=>icsIndir(x)},'📅 Takvime ekle'),
      x.link?el('a',{class:'btn sec',href:guvenliUrl(x.link),target:'_blank',rel:'noopener nofollow'},'🔗 Etkinlik sayfası'):null,
      (yonetici()||(typeof USER!=='undefined'&&USER&&x.ekleyen===USER.id))?el('button',{class:'btn sec',type:'button',onclick:async()=>{if(!confirm('Bu etkinlik silinsin mi?'))return;const r=await SB.from('etkinlikler').delete().eq('id',x.id);if(r.error)return toast('Olmadı: '+r.error.message);closeModal();toast('Etkinlik silindi');ciz();}},'🗑 Sil'):null));
  document.getElementById('modal').classList.add('on');}

/* ---------- konum seçici (mini harita) ---------- */
async function konumSecici(baslangic,degisti){
  const kutu=el('div',{class:'hrSec'});const bilgi=el('div',{class:'muted small',style:'margin-top:4px',text:'Haritada yere dokun; iğneyi sürükleyerek düzeltebilirsin.'});
  (async()=>{try{const L=await leafletYukle();const m=L.map(kutu).setView(baslangic||[39.1,35.2],baslangic?15:5);zemin(L).addTo(m);let mk=null;
    const koy=ll=>{if(mk)mk.setLatLng(ll);else{mk=L.marker(ll,{draggable:true,icon:pin(L,'y','📍')}).addTo(m);mk.on('dragend',()=>degisti(mk.getLatLng()));}degisti(ll);};
    if(baslangic)koy(L.latLng(baslangic[0],baslangic[1]));m.on('click',e=>koy(e.latlng));setTimeout(()=>m.invalidateSize(),250);
    kutu._git=(ll,z)=>{m.setView(ll,z||16);koy(L.latLng(ll[0],ll[1]));};}catch(e){kutu.replaceChildren(el('div',{class:'muted small',style:'padding:10px',text:'Harita yüklenemedi; konumsuz da kaydedebilirsin (yalnız listede görünür).'}));}})();
  return {kutu,bilgi};}
async function adrestenBul(adres,sehir){const q=[adres,sehir,'Türkiye'].filter(Boolean).join(', ');
  const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=tr&accept-language=tr&q='+encodeURIComponent(q),{headers:{'Accept':'application/json'}});
  if(!r.ok)throw new Error('Adres servisi yanıt vermedi');const j=await r.json();if(!j.length)return null;return [+j[0].lat,+j[0].lon];}

/* ---------- etkinlik formu ---------- */
async function etkinlikFormu(){
  if(typeof USER==='undefined'||!USER){if(typeof needLogin==='function')needLogin('Etkinlik önermek için giriş yap');return;}
  const b=document.getElementById('modalBody');b.innerHTML='';
  const ad=el('input',{maxlength:'90',placeholder:'Örn. Pokémon Kadıköy Cumartesi Turnuvası'});
  const tur=el('select',{},...Object.entries(TUR).map(([k,t])=>el('option',{value:k},t)));
  const oyun=el('select',{},...Object.entries(OYUN).map(([k,t])=>el('option',{value:k},t)));
  const bas=el('input',{type:'datetime-local'}),bit=el('input',{type:'datetime-local'});
  const sehir=el('select',{},el('option',{value:''},'Şehir seç'),...ILLER.map(s=>el('option',{value:s},s)));
  const adres=el('input',{maxlength:'200',placeholder:'Mekân adı, mahalle, cadde'});
  const ucret=el('input',{maxlength:'40',placeholder:'Örn. Ücretsiz ya da 150 ₺'});
  const link=el('input',{type:'url',maxlength:'300',placeholder:'https://…'});
  const acik=el('textarea',{maxlength:'600',placeholder:'Format, kayıt, ödüller, getirilmesi gerekenler…'});
  let konum=null;const kb=el('div',{class:'muted small'});
  const sec=await konumSecici(null,ll=>{konum=[Math.round(ll.lat*1e6)/1e6,Math.round(ll.lng*1e6)/1e6];kb.textContent='Konum seçildi ✓';});
  const bul=el('button',{class:'btn sec',type:'button',onclick:async()=>{if(!adres.value.trim()&&!sehir.value)return toast('Önce adres ya da şehir yaz');bul.disabled=true;
    try{const ll=await adrestenBul(adres.value.trim(),sehir.value);if(!ll)toast('Adres bulunamadı, haritada elle işaretle');else if(sec.kutu._git)sec.kutu._git(ll,adres.value.trim()?16:11);}catch(e){toast(e.message);}finally{bul.disabled=false;}}},'🔎 Adresten bul');
  const msg=el('div',{class:'small',style:'min-height:18px;margin-top:6px'});
  const gonder=el('button',{class:'btn',type:'button'},yonetici()?'Yayınla':'Öneriyi gönder');
  gonder.addEventListener('click',async()=>{
    const hata=!ad.value.trim()||ad.value.trim().length<3?'Etkinliğin adını yaz.':!bas.value?'Başlangıç tarihini seç.':!sehir.value?'Şehri seç.':(bit.value&&bit.value<bas.value)?'Bitiş başlangıçtan önce olamaz.':(link.value&&!/^https:\/\//i.test(link.value))?'Bağlantı https:// ile başlamalı.':null;
    if(hata){msg.textContent=hata;return;}
    if(new Date(bas.value)<new Date(Date.now()-3600e3)){msg.textContent='Geçmiş bir tarih seçtin.';return;}
    gonder.disabled=true;msg.textContent='Kaydediliyor…';
    const kay={baslik:ad.value.trim(),tur:tur.value,oyun:oyun.value,baslangic:new Date(bas.value).toISOString(),bitis:bit.value?new Date(bit.value).toISOString():null,sehir:sehir.value,adres:adres.value.trim()||null,
      ucret:ucret.value.trim()||null,link:link.value.trim()||null,aciklama:acik.value.trim()||null,lat:konum?konum[0]:null,lng:konum?konum[1]:null};
    if(yonetici())kay.durum='yayinda';
    const r=await SB.from('etkinlikler').insert(kay);
    if(r.error){gonder.disabled=false;msg.textContent='Olmadı: '+r.error.message;return;}
    closeModal();toast(yonetici()?'Etkinlik yayında':'Teşekkürler! Önerin onaylanınca haritada görünecek');ciz();});
  b.append(el('div',{style:'display:flex;justify-content:space-between;gap:10px;margin-bottom:10px'},el('h2',{style:'margin:0',text:yonetici()?'Etkinlik ekle':'Etkinlik öner'}),el('button',{class:'btn sec',type:'button',onclick:closeModal},'Kapat')),
    yonetici()?null:el('p',{class:'muted small',style:'margin-top:0',text:'Önerin yönetici onayından sonra herkese görünür.'}),
    el('label',{},'Etkinlik adı'),ad,
    el('div',{class:'row'},el('div',{},el('label',{},'Tür'),tur),el('div',{},el('label',{},'Oyun'),oyun)),
    el('div',{class:'row'},el('div',{},el('label',{},'Başlangıç'),bas),el('div',{},el('label',{},'Bitiş (isteğe bağlı)'),bit)),
    el('div',{class:'row'},el('div',{},el('label',{},'Şehir'),sehir),el('div',{},el('label',{},'Katılım ücreti'),ucret)),
    el('label',{},'Adres'),adres,el('div',{style:'display:flex;gap:8px;align-items:center;margin-top:6px'},bul,kb),sec.kutu,sec.bilgi,
    el('label',{},'Bağlantı (isteğe bağlı)'),link,el('label',{},'Açıklama'),acik,msg,
    el('div',{style:'display:flex;gap:8px;margin-top:8px'},gonder,el('button',{class:'btn sec',type:'button',onclick:closeModal},'Vazgeç')));
  document.getElementById('modal').classList.add('on');}

/* ---------- mağaza konumu ---------- */
async function dukkanKonum(m){const b=document.getElementById('modalBody');b.innerHTML='';let konum=m.lat!=null?[m.lat,m.lng]:null;
  const sec=await konumSecici(konum,ll=>{konum=[Math.round(ll.lat*1e6)/1e6,Math.round(ll.lng*1e6)/1e6];});
  const bul=el('button',{class:'btn sec',type:'button',onclick:async()=>{bul.disabled=true;try{const ll=await adrestenBul(m.adres||'',m.sehir||'');if(!ll)toast('Adres bulunamadı, haritada elle işaretle');else if(sec.kutu._git)sec.kutu._git(ll,16);}catch(e){toast(e.message);}finally{bul.disabled=false;}}},'🔎 Mağaza adresinden bul');
  const kaydet=el('button',{class:'btn',type:'button',onclick:async()=>{if(!konum)return toast('Önce haritada yerini işaretle');kaydet.disabled=true;
    const r=await SB.from('magazalar').update({lat:konum[0],lng:konum[1]}).eq('id',m.id);kaydet.disabled=false;if(r.error)return toast('Olmadı: '+r.error.message);closeModal();toast('Dükkanının yeri kaydedildi');ciz();}},'Kaydet');
  const kaldir=m.lat!=null?el('button',{class:'btn sec',type:'button',onclick:async()=>{const r=await SB.from('magazalar').update({lat:null,lng:null}).eq('id',m.id);if(r.error)return toast('Olmadı: '+r.error.message);closeModal();toast('Konum kaldırıldı');ciz();}},'Haritadan kaldır'):null;
  b.append(el('div',{style:'display:flex;justify-content:space-between;gap:10px;margin-bottom:10px'},el('h2',{style:'margin:0',text:`${m.ad} haritada`}),el('button',{class:'btn sec',type:'button',onclick:closeModal},'Kapat')),
    el('p',{class:'muted small',style:'margin-top:0',text:'Dükkanının kapısının olduğu yere dokun. Mağazan aktifken haritada herkese görünür.'}),
    m.adres||m.sehir?el('div',{style:'margin-bottom:6px'},bul):null,sec.kutu,sec.bilgi,el('div',{style:'display:flex;gap:8px;margin-top:10px'},kaydet,kaldir));
  document.getElementById('modal').classList.add('on');}

/* ---------- yönetici: onay bekleyen öneriler ---------- */
function yoneticiKutusu(){const bek=ETK.filter(x=>x.durum==='onay_bekliyor');
  const box=el('div',{class:'card',style:'margin-top:14px'},el('h3',{style:'margin-top:0;font-size:16px',text:`🛡 Onay bekleyen etkinlik önerileri (${bek.length})`}));
  if(!bek.length){box.append(el('div',{class:'muted small',text:'Bekleyen öneri yok.'}));return box;}
  bek.forEach(x=>{const durum=async d=>{const r=await SB.from('etkinlikler').update({durum:d}).eq('id',x.id);if(r.error)return toast('Olmadı: '+r.error.message);toast(d==='yayinda'?'Yayına alındı':'Reddedildi');ciz();};
    box.append(el('div',{class:'hrOge',style:'cursor:default'},el('div',{style:'flex:1;min-width:0'},el('b',{text:x.baslik}),el('div',{class:'muted small',text:tarihYaz(x.baslangic)+' · '+x.sehir+(x.lat==null?' · konum yok':'')}),
      x.aciklama?el('div',{class:'small',style:'margin-top:4px;white-space:pre-wrap',text:x.aciklama}):null,x.link?el('a',{class:'small',href:guvenliUrl(x.link),target:'_blank',rel:'noopener nofollow',text:x.link}):null),
      el('div',{style:'display:flex;flex-direction:column;gap:6px'},el('button',{class:'btn',type:'button',onclick:()=>durum('yayinda')},'Onayla'),el('button',{class:'btn sec',type:'button',onclick:()=>durum('reddedildi')},'Reddet'),el('button',{class:'btn sec',type:'button',onclick:()=>etkinlikDetay(x)},'Gör'))));});
  return box;}

/* ---------- başlat ---------- */
gorunumKur();
try{if(new URLSearchParams(location.search).get('harita')){try{const u=new URL(location.href);u.searchParams.delete('harita');history.replaceState(history.state,'',u.pathname+(u.search||''));}catch(e){}
  (async()=>{for(let i=0;i<80&&!(typeof CAT!=='undefined'&&CAT);i++)await new Promise(r=>setTimeout(r,250));go('harita');})();}}catch(e){}
window.kbHarita={ciz,veri:()=>({e:(ETK||[]).filter(x=>x.durum==='yayinda'),d:DUK||[]})};
})();
