"""KartBorsa arayüz metinlerini index.html, kb-tara.js, magic-deste.js, oyunlar.js ve harita.js'ten çıkarır (Türkçe dize sabitleri, HTML metinleri,
${...} şablonları {0} biçiminde). uret.py ve eksik.py kullanır."""
import re,json,html as H
import os
KB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')+'/'
TRCH=re.compile(r"[çğıöşüÇĞİÖŞÜ]")
TRW=set("""kart kartı kartlar kartları kartın fiyat fiyatı fiyatlar set seti setler setten ilan ilanı ilanlar ilanın giriş yap ekle sil kaydet iptal tamam ara yok var adet satıcı alıcı takas koleksiyon koleksiyonum seri dil kapat göster daha fazla tüm hepsi yeni eski en gün günlük hafta ay yıl saat dakika hesap şifre kullanıcı profil mağaza vitrin ve ile bir bu için de da mi mı ya veya olarak gibi kadar sonra önce henüz bulunamadı yükleniyor deste destem arama sonuç oyun nadir nadirlik tip tür durum not notu bilgi seç onay onayla reddet gönder bekle hata kayıt ol çıkış takip liste listesi detay tarih kur piyasa al sat satış teklif yorum puan rehber yardım resim fotoğraf yükle indir paylaş tara kamera ilanlarım arkadaş bildirim bildirimler ayarlar tema açık koyu""".split())
def trmi(s):
    if TRCH.search(s): return True
    w=re.findall(r"[a-zçğıöşü]+",s.lower())
    return any(x in TRW for x in w)
def kimlik(s):
    t=s.strip()
    if not t: return True
    if re.search(r"\bfunction\s*\(|\breturn\s|\bconst\s+\w|\blet\s+\w|\bvar\s+\w+\s*[=;,]|\bnew\s+[A-Z]|\btypeof\s|=>|document\.|\$\(|\.style|addEventListener|\(\)|&&|\|\|",t): return True
    if re.search(r"\{[^}]*:[^}]*;",t) or re.search(r"^[.#@\[][\w-]",t): return True
    if ' ' not in t and not TRCH.search(t) and not t[:1].isupper(): return True
    if re.fullmatch(r"[a-z0-9_\-]+(\s+[a-z0-9_\-]+)*",t) and not any(w in TRW for w in t.split()): return True
    if re.match(r"^(https?:|/|\w+\.(json|png|svg|js|html))",t): return True
    if 'var(--' in t or re.search(r'(^|;)\s*[a-z-]+:[^;]+;',t): return True
    return False
items={}
def ekle(s,tur,kaynak):
    s=s.replace('\\n','\n').replace("\\'","'").replace('\\"','"').replace('\\`','`')
    # html içeren metni etiketlerden böl
    parcalar=re.split(r"<[^>]+>",s) if re.search(r"<\/?[a-zA-Z][^>]*>",s) else [s]
    for p in parcalar:
        p=H.unescape(p)
        for q in p.split('\n'):
            q=q.strip()
            if len(q)<2 or not trmi(q) or kimlik(q): continue
            if not re.search(r"[A-Za-zÇĞİÖŞÜçğıöşü]{2}",q): continue
            k=items.setdefault(q,{'t':tur,'k':kaynak})
def sablon(body,kaynak):
    # ${...} ifadelerini {} yap, içlerini ayrıca tara
    out='';i=0;n=0
    while i<len(body):
        if body.startswith('${',i):
            d=1;j=i+2
            while j<len(body) and d:
                if body[j]=='{': d+=1
                elif body[j]=='}': d-=1
                j+=1
            expr=body[i+2:j-1]; tara(expr,kaynak)
            out+='{%d}'%n;n+=1;i=j
        elif body[i]=='\\' and i+1<len(body): out+=body[i:i+2];i+=2
        else: out+=body[i];i+=1
    return out,n
def _regex_mi(src,i):
    j=i-1
    while j>=0 and src[j] in ' \t\r\n': j-=1
    if j<0: return True
    if src[j] in '(,=:[!&|?{};+-*%<>~^': return True
    k=j
    while k>=0 and (src[k].isalnum() or src[k]=='_'): k-=1
    return src[k+1:j+1] in ('return','typeof','case','in','of','void','delete')
def tara(src,kaynak):
    i=0;L=len(src)
    while i<L:
        c=src[i]
        if c in '\'"':
            j=i+1
            while j<L and src[j]!=c and src[j]!='\n':
                j+= 2 if src[j]=='\\' else 1
            if j<L and src[j]==c: ekle(src[i+1:j],'s',kaynak)
            i=j+1
        elif c=='`':
            j=i+1;d=0
            while j<L:
                if src[j]=='\\': j+=2;continue
                if src.startswith('${',j):
                    dd=1;j+=2
                    while j<L and dd:
                        if src[j]=='`':  # iç içe şablon
                            k=j+1
                            while k<L and src[k]!='`': k+= 2 if src[k]=='\\' else 1
                            j=k+1;continue
                        if src[j]=='{': dd+=1
                        elif src[j]=='}': dd-=1
                        j+=1
                    continue
                if src[j]=='`': break
                j+=1
            body=src[i+1:j]; t,n=sablon(body,kaynak)
            ekle(t,'t' if n else 's',kaynak)
            i=j+1
        elif c=='/' and i+1<L and src[i+1] not in '/*' and _regex_mi(src,i):
            j=i+1;sinif=False
            while j<L and src[j]!='\n':
                if src[j]=='\\': j+=2;continue
                if src[j]=='[': sinif=True
                elif src[j]==']': sinif=False
                elif src[j]=='/' and not sinif: break
                j+=1
            i=j+1
        elif c=='/' and i+1<L and src[i+1]=='/':
            j=src.find('\n',i); i=L if j<0 else j
        elif c=='/' and i+1<L and src[i+1]=='*':
            j=src.find('*/',i+2); i=L if j<0 else j+2
        else: i+=1
def cikar():
    items.clear()
    src=open(KB+'index.html',encoding='utf-8').read()
    for m in re.finditer(r"<script\b([^>]*)>(.*?)</script>",src,re.S):
        if 'application/json' in m.group(1) or 'ld+json' in m.group(1): continue
        tara(m.group(2),'js')
    tara(open(KB+'magic-deste.js',encoding='utf-8').read(),'mg')
    for ek in ('kb-tara.js','oyunlar.js','paket-ac.js','harita.js','tasarim-parlak.js','tasarim-rahat.js','kb-canli-orj.js'):
        tara(open(KB+ek,encoding='utf-8').read(),'ek')
    body=re.sub(r"<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>","",src,flags=re.S)
    body=re.sub(r"<head>.*?</head>","",body,flags=re.S)
    for t in re.findall(r">([^<]+)<",body): ekle(t,'s','html')
    for t in re.findall(r'(?:placeholder|title|aria-label|alt)="([^"]+)"',body): ekle(t,'s','html')
    # CSS content:"..."
    for m in re.finditer(r"<style\b[^>]*>(.*?)</style>",src,re.S):
        for t in re.findall(r"content:\s*['\"]([^'\"]+)['\"]",m.group(1)): ekle(t,'s','css')
    return items
