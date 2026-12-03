/* 3 Aralık 2026: yeni tasarım yardımcısı (sadece görünüm). Kart detayında piyasa değerini başlığın altında da gösterir;
   tıklanınca aşağıdaki "Piyasa değeri" bölümüne kaydırır. Site verisine ve işleyişine dokunmaz. */
(function(){
  function fiyatCipi(){
    var m=document.getElementById('modalBody');if(!m)return;
    var mk=m.querySelector('.market .mtile');if(!mk)return;
    var baslik=m.querySelector(':scope>div:first-child h2');if(!baslik)return;
    var kap=baslik.parentElement;if(kap.querySelector('.kbbasfiyat'))return;
    var big=mk.querySelector('.big');if(!big||!big.textContent.trim())return;
    var et=mk.querySelector('.muted.small');var ch=mk.querySelector('.chg');
    var c=document.createElement('div');c.className='kbbasfiyat';c.title='Fiyat geçmişine git';
    var s=document.createElement('span');s.textContent='Piyasa değeri';
    var b=document.createElement('b');b.textContent=big.textContent.trim();
    c.appendChild(s);c.appendChild(b);
    if(ch){var k=ch.cloneNode(true);c.appendChild(k);}
    if(et){var e=document.createElement('span');e.textContent=et.textContent.split('·')[0].trim();e.style.fontSize='12px';c.appendChild(e);}
    c.addEventListener('click',function(){var t=m.querySelector('.market');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});});
    kap.appendChild(c);
  }
  function kur(){
    var m=document.getElementById('modalBody');if(!m)return;
    var bekle=0;new MutationObserver(function(){if(bekle)return;bekle=1;requestAnimationFrame(function(){bekle=0;try{fiyatCipi();}catch(e){}});}).observe(m,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kur);else kur();
})();
