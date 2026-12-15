/* KartBorsa İngilizce arayüz motoru (16 Aralık 2026).
   Bu dosya yalnız arayüz dili İngilizce seçiliyse yüklenir (index.html başındaki "arayuz-dili" betiği); Türkçe kullanıcılarda hiçbir şey değişmez.
   Sayfadaki Türkçe metinler KB_EN.d sözlüğünden, KB_EN.t şablonlarından ve birkaç genel kuraldan çevrilir; yeni eklenen her öğe
   MutationObserver ile anında çevrilir. Kullanıcı yazıları (ilan notu, kullanıcı adı) sözlükte olmadığı için olduğu gibi kalır.
   Fiyatlar: tl()/tlx() window.kbPara varsa onu kullanır → seçilen para birimi ($ / € / ₺), günlük kurla. */
(function(){
'use strict';
var V=window.KB_EN;if(!V)return;
var D=new Map(),TI=new Map(),TL=[];
var BAS=/^[\s\u2190-\u21FF\u2300-\u23FF\u2460-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u2022\u00B7✓✔✕✖✗★☆⚠⚡⛔]+|^(?:\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]|[\s\uFE0F\u200D])+/;
var SON=/(?:[\s\u2190-\u21FF\u2600-\u27BF\uFE0F\u200D✓✔★☆]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF])+$/;
var HARF=/[A-Za-zÇĞİÖŞÜçğıöşü]/;
function norm(s){return String(s).replace(/\s+/g,' ').trim();}
function bas(s){var m=s.match(BAS),x=m?m[0]:'';m=s.slice(x.length).match(BAS);return m?x+m[0]:x;}
function ekle(k,v){k=norm(k);if(k&&!D.has(k))D.set(k,v);}
var anah=Object.keys(V.d);
anah.forEach(function(k){ekle(k,V.d[k]);});
anah.forEach(function(k){var v=V.d[k],kb=bas(k),vb=bas(v),k2=k.slice(kb.length).replace(SON,''),v2=v.slice(vb.length).replace(SON,'');
  if(k2&&k2!==k)ekle(k2,v2);
  var k3=k2.replace(/[\s:.…,;(]+$/,''),v3=v2.replace(/[\s:.…,;(]+$/,'');if(k3&&k3!==k2&&v3)ekle(k3,v3);
  var k4=k3.replace(/^[\s:.,;·—–-]+/,''),v4=v3.replace(/^[\s:.,;·—–-]+/,'');if(k4&&k4!==k3&&v4)ekle(k4,v4);});
(V.t||[]).forEach(function(p){var tr=norm(p[0]),en=p[1],parca=tr.split(/\{(\d+)\}/),re='^',sira=[],uzun='';
  for(var i=0;i<parca.length;i++){if(i%2===0){re+=parca[i].replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s*');if(parca[i].length>uzun.length)uzun=parca[i];}
    else{re+='([\\s\\S]*?)';sira.push(+parca[i]);}}
  var t={re:new RegExp(re+'$'),sira:sira,en:en,lit:parca.filter(function(_,i){return i%2===0;}).join('').replace(/\s/g,'').length};
  var w=(uzun.toLocaleLowerCase('tr').match(/[a-zçğıöşü]{2,}/g)||[]).sort(function(a,b){return b.length-a.length;});
  if(!w.length){TL.push(t);return;}
  var a=w[0];if(!TI.has(a))TI.set(a,[]);TI.get(a).push(t);});
function sablon(t,derin){
  var ws=t.toLocaleLowerCase('tr').match(/[a-zçğıöşü]{2,}/g)||[],gor={},aday=TL.slice();
  for(var i=0;i<ws.length;i++){var w=ws[i];if(gor[w])continue;gor[w]=1;var l=TI.get(w);if(l)aday=aday.concat(l);}
  aday.sort(function(a,b){return b.lit-a.lit;});
  for(var j=0;j<aday.length;j++){var s=aday[j],m=t.match(s.re);if(!m)continue;
    var g=[];for(var x=0;x<s.sira.length;x++){var deg=m[x+1]||'';if(HARF.test(deg)){var r=cevir(deg,derin+1);if(r!=null)deg=r;}g[s.sira[x]]=deg;}
    return s.en.replace(/\{(\d+)\}/g,function(_,n){return g[+n]!=null?g[+n]:'';});}
  return null;}
var BIRIM={kart:['card','cards'],kartı:['card','cards'],set:['set','sets'],seti:['set','sets'],ilan:['listing','listings'],adet:['pc','pcs'],'gün':['day','days'],hafta:['week','weeks'],ay:['month','months'],'yıl':['year','years'],saat:['hour','hours'],dakika:['minute','minutes'],dk:['min','min'],'kişi':['person','people'],teklif:['offer','offers'],'ürün':['item','items'],'takipçi':['follower','followers'],'değerlendirme':['review','reviews'],'satış':['sale','sales'],'şikayet':['report','reports'],davet:['invite','invites'],bildirim:['notification','notifications'],kopya:['copy','copies'],paket:['pack','packs'],'baskı':['print','prints'],'üye':['member','members'],'sayfa':['page','pages']};
var BIRIM_RE=new RegExp('(\\d[\\d.,]*)\\s+('+Object.keys(BIRIM).join('|')+')(\\s+önce)?(?=[\\s.,:;!?)·]|$)','g');
var AY={Ocak:'January','Şubat':'February',Mart:'March',Nisan:'April','Mayıs':'May',Haziran:'June',Temmuz:'July','Ağustos':'August','Eylül':'September',Ekim:'October','Kasım':'November','Aralık':'December','Pazartesi':'Monday','Salı':'Tuesday','Çarşamba':'Wednesday','Perşembe':'Thursday',Cuma:'Friday',Cumartesi:'Saturday',Pazar:'Sunday'};
var AY_RE=new RegExp('(^|[^A-Za-zÇĞİÖŞÜçğıöşü])('+Object.keys(AY).join('|')+')(?![A-Za-zçğıöşü])','g');
function kural(t){
  var r=t.replace(BIRIM_RE,function(_,n,b,once){var e=BIRIM[b];return n+' '+(n==='1'?e[0]:e[1])+(once?' ago':'');});
  r=r.replace(AY_RE,function(_,o,a){return o+AY[a];});
  return r;}
var AYRAC=[' · ',' — ',' – ',' | ',': ',' / ',', '];
function cevir(s,derin){
  derin=derin||0;if(derin>4)return null;
  var t=norm(s);if(!t||!HARF.test(t))return null;
  var v=D.get(t);if(v!=null)return v;
  var on=bas(t),g=t.slice(on.length),sm=g.match(/[\s:.…,;!?)(]*$/),son=sm?sm[0]:'',ic=g.slice(0,g.length-son.length);
  if((on||son)&&ic&&ic!==t){v=D.get(ic);if(v!=null)return on+v+son;}
  v=sablon(t,derin);if(v!=null)return v;
  var p=t.match(/^(.*?)\s*\(([^()]*)\)$/);
  if(p&&p[1]){var a=cevir(p[1],derin+1),b=HARF.test(p[2])?cevir(p[2],derin+1):null;if(a!=null||b!=null)return (a!=null?a:p[1])+' ('+(b!=null?b:p[2])+')';}
  for(var i=0;i<AYRAC.length;i++){var ay=AYRAC[i];if(t.indexOf(ay)<0)continue;
    var degisti=false,out=t.split(ay).map(function(x){var r=cevir(x,derin+1);if(r!=null){degisti=true;return r;}return x;});
    if(degisti)return out.join(ay);}
  var k=kural(t);if(k!==t)return k;
  return null;}
var TEKIL={cards:'card',listings:'listing',sets:'set',offers:'offer',reviews:'review',days:'day',weeks:'week',months:'month',years:'year',hours:'hour',minutes:'minute',items:'item',followers:'follower',sales:'sale',reports:'report',invites:'invite',notifications:'notification',pcs:'pc',copies:'copy',packs:'pack',prints:'print',members:'member',pages:'page',people:'person'};
var TEKIL_RE=new RegExp('(^|[^\\d.,])1 ('+Object.keys(TEKIL).join('|')+')(?![a-z])','g');
function son(r){return r.indexOf('1 ')<0?r:r.replace(TEKIL_RE,function(_,o,w){return o+'1 '+TEKIL[w];});}
var YZ=/%\s?(\d[\d.,]*)/g;
var cevir0=cevir;cevir=function(s,derin){var r=cevir0(s,derin);if(derin)return r;
  var t=r==null?norm(s):r;if(/%\s?\d/.test(t)){t=t.replace(YZ,'$1%');if(r==null){var r2=cevir0(t,0);if(r2!=null)t=r2;}return son(t);}
  return r==null?null:son(r);};
window.kbCevir=function(s){var r=cevir(s,0);return r==null?s:r;};
/* ---- sayfadaki metin ve öznitelikler ---- */
var SONDEGER=new WeakMap(),ATLA={SCRIPT:1,STYLE:1,TEXTAREA:1,CODE:1,PRE:1,NOSCRIPT:1},ATLA_OZ={SCRIPT:1,STYLE:1,NOSCRIPT:1},OZ=['placeholder','title','aria-label','alt'];
function korunur(e){return e.closest&&e.closest('[data-notr],[contenteditable="true"],[contenteditable=""]');}
function dugum(n){var v=n.nodeValue;if(!v||v.length>4000||SONDEGER.get(n)===v)return;var e=n.parentNode;
  if(!e||ATLA[e.nodeName]||(e.nodeType===1&&korunur(e))){SONDEGER.set(n,v);return;}
  var r=cevir(v,0);if(r!=null){var y=v.match(/^\s*/)[0]+r+v.match(/\s*$/)[0];SONDEGER.set(n,y);if(y!==v)n.nodeValue=y;}else SONDEGER.set(n,v);}
function oznitelik(e){if(ATLA_OZ[e.nodeName])return;for(var i=0;i<OZ.length;i++){var v=e.getAttribute(OZ[i]);if(v&&HARF.test(v)){var r=cevir(v,0);if(r!=null&&r!==v)e.setAttribute(OZ[i],r);}}
  if(e.nodeName==='INPUT'&&(e.type==='button'||e.type==='submit')&&e.value){var r2=cevir(e.value,0);if(r2!=null&&r2!==e.value)e.value=r2;}}
function agac(k){if(!k)return;if(k.nodeType===3){dugum(k);return;}if(k.nodeType!==1&&k.nodeType!==9&&k.nodeType!==11)return;
  if(k.nodeType===1){if(korunur(k))return;oznitelik(k);if(ATLA[k.nodeName])return;}
  var w=document.createTreeWalker(k,5),n;while((n=w.nextNode())){if(n.nodeType===3)dugum(n);else oznitelik(n);}}
window.kbCeviriUygula=agac;
var mo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
  if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)agac(m.addedNodes[j]);}
  else if(m.type==='characterData')dugum(m.target);
  else if(m.type==='attributes'&&m.target.nodeType===1)oznitelik(m.target);}});
mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:OZ.concat(['value'])});
agac(document.documentElement);
document.addEventListener('DOMContentLoaded',function(){agac(document.documentElement);});
/* ---- uyarı pencereleri ---- */
function metin(m){return String(m).split('\n').map(function(l){var r=cevir(l,0);return r!=null?l.match(/^\s*/)[0]+r:l;}).join('\n');}
['alert','confirm','prompt'].forEach(function(f){var o=window[f];if(typeof o!=='function')return;
  window[f]=function(m){var a=[].slice.call(arguments);if(a.length&&a[0]!=null)a[0]=metin(a[0]);if(f==='prompt'&&typeof a[1]==='string'){var r=cevir(a[1],0);if(r!=null)a[1]=r;}return o.apply(window,a);};});
/* ---- sayı ve tarih biçimi: tr-TR → İngilizce ---- */
var nt=Number.prototype.toLocaleString;
Number.prototype.toLocaleString=function(l,o){if(l==='tr-TR'||l==='tr')l='en-US';return nt.call(this,l,o);};
['toLocaleString','toLocaleDateString','toLocaleTimeString'].forEach(function(f){var o=Date.prototype[f];
  Date.prototype[f]=function(l,op){if(l==='tr-TR'||l==='tr')l='en-GB';return o.call(this,l,op);};});
/* ---- para birimi ---- */
var PARA=window.KB_PARA||'USD';
window.kbPara=function(n,ondalik){n=Number(n);var k=null;try{k=KUR;}catch(e){}
  if(PARA==='TRY'||!k||!k[PARA]){var d=ondalik?2:0;return n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})+' ₺';}
  var v=n/k[PARA],d2=v<100?2:0;return (PARA==='EUR'?'€':'$')+v.toLocaleString('en-US',{minimumFractionDigits:d2,maximumFractionDigits:d2});};
})();
