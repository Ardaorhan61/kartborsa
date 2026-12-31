import json,sys
exec(open('/home/claude/dene3.py').read().split('with sync_playwright')[0])if 0 else None
from playwright.sync_api import sync_playwright
T=[l.rstrip('\n').split('|') for l in open('/home/claude/sorular.txt') if l.strip()]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(locale='tr-TR')
    pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    pg.goto('http://localhost:8802/?ada=0');pg.wait_for_timeout(9000);y=0
    R=pg.evaluate("qs=>{const o=[];for(const q of qs){const t=performance.now();const r=kbBorsi.cevap(q);o.push([r.tur,r.p||0,r.s||'',String(r.m).replace(/\\n/g,' / ').slice(0,130),(r.k||[]).map(k=>CAT.cards[k.i][0]+' '+Math.round((mainValue(OZET.c[CAT.cards[k.i][14]])||{tl:0}).tl)).slice(0,3).join('; '),Math.round(performance.now()-t),(r.oner||[]).join('; ')]);}return o}",[t[0] for t in T])
    for t,r in zip(T,R):
        bek=t[1];ok=(r[0]==bek if bek in('veri','sohbet','git','yok','zor','rehber') else (r[0]=='bilgi' and bek in r[2]) );ok=ok or (bek=='yok' and r[0]=='belirsiz')
        if len(t)>2 and t[2] not in r[3]+r[4]:ok=False
        if not ok or '-v' in sys.argv:y+=not ok;print('OK ' if ok else 'XX ',t,'=>',r)
    print('hata',y,'/',len(T),'en yavas ms',max(r[5] for r in R),'ort',sum(r[5] for r in R)/len(R));b.close()
