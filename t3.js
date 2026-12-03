/* KartBorsa tasarım 3 önizlemesi: sadece ?tasarim=yeni ile açan tarayıcıda görünür (?tasarim=eski kapatır).
   Site verisine ve işleyişine dokunmaz; yalnızca stil bloklarını açıp kapatır ve fiyat etiketinin yazısını düzenler. */
(function(){
  var acik=false;
  try{var q=new URLSearchParams(location.search).get('tasarim');
    if(q==='yeni')localStorage.setItem('kb_t3','1');
    if(q==='eski')localStorage.removeItem('kb_t3');
    acik=localStorage.getItem('kb_t3')==='1';}catch(e){acik=false;}
  if(!acik)return;
  var st=document.getElementById('tasarim-3');if(!st)return;
  st.media='all';
  ['tasarim-2026','tasarim-2026b'].forEach(function(i){var x=document.getElementById(i);if(x)x.media='not all';});
  document.body.classList.add('t3');
  var l=document.createElement('link');l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600..800&family=Figtree:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(l);
  /* fiyat etiketi: "Piyasa ≈ 6,61 ₺" → küçük "Piyasa" + büyük "≈ 6,61 ₺" */
  function etiket(kok){
    var ls=(kok||document).querySelectorAll('.ctile .cval>span:first-child:not([data-t3])');
    for(var i=0;i<ls.length;i++){var s=ls[i];s.setAttribute('data-t3','1');var t=s.textContent||'';var k=t.indexOf(' ≈ ');
      if(k<1)continue;var a=t.slice(0,k).trim(),b='≈ '+t.slice(k+3).trim();
      var e=document.createElement('span');e.className='kbetk';e.textContent=a;
      s.textContent='';s.appendChild(e);s.appendChild(document.createTextNode(b));s.title=a+' değeri';}
  }
  function serit(){if(document.getElementById('t3serit'))return;
    var d=document.createElement('div');d.id='t3serit';
    var y=document.createElement('span');y.textContent='Yeni tasarım önizlemesi';
    var b=document.createElement('button');b.type='button';b.textContent='Eski tasarıma dön';
    b.addEventListener('click',function(){try{localStorage.removeItem('kb_t3');}catch(e){}location.href=location.pathname+location.hash;});
    var x=document.createElement('button');x.type='button';x.textContent='✕';x.title='Şeridi gizle';x.style.background='transparent';x.style.color='inherit';
    x.addEventListener('click',function(){d.remove();});
    d.appendChild(y);d.appendChild(b);d.appendChild(x);document.body.appendChild(d);}
  serit();etiket();
  var bekle=0;new MutationObserver(function(){if(bekle)return;bekle=1;requestAnimationFrame(function(){bekle=0;try{etiket();}catch(e){}});})
    .observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
})();
