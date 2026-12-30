#!/usr/bin/env python3
"""Canlı Adalar (kb-ada.js): her adanın en değerli 6 kartını seçer, resimlerini KENDİ sitemize koyar.
   Çıktı: _site/ada/ada.json {"en":{"orman":[[kart_id, dosya], ...], ...},"ja":{...}} + _site/ada/<dosya>-k.webp (300 px) ve -b.webp (600 px)
   Neden: resimler dış sunucudan tek tek gelirken geç açılıyor ya da hiç gelmiyordu. Hata olursa kb-ada.js eski yola (dış adresler) düşer.
   Kullanım: python3 ada_kart.py _site"""
import hashlib, io, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

S = sys.argv[1]
TUR = {'Grass': 'orman', 'Fire': 'kor', 'Water': 'dalga', 'Lightning': 'simsek', 'Darkness': 'ay', 'Psychic': 'kristal', 'Fighting': 'col'}
# kb-ada.js içindeki BUZ listesiyle aynı olmalı
BUZ = re.compile(r'\b(Articuno|Glaceon|Lapras|Regice|Kyurem|Baxcalibur|Chien-Pao|Froslass|Abomasnow|Suicune|Dewgong|Mamoswine|Vanilluxe|Avalugg|Cloyster|Glalie|Beartic|Frosmoth|Eiscue|Calyrex|Ninetales|Weavile)\b')
kur = json.load(open(f'{S}/fiyat/kur.json'))
oz = json.load(open(f'{S}/fiyat/ozet.json'))['c']


def deger(o):
    if not o:
        return 0
    s = lambda i: o[i] if len(o) > i and isinstance(o[i], (int, float)) and o[i] > 0 else 0
    return s(0) * kur.get('USD', 1) or next((s(i) for i in (1, 2, 3, 7) if s(i)), 0) * kur.get('EUR', 1)


def yalin(ad):
    ad = re.sub(r'\s.*\(|\)', ' ', ad)
    return re.sub(r'\b(ex|EX|GX|V|VMAX|VSTAR|Mega|M|LV\.X|Star|Prime)\b|[★δ]', '', ad).strip().lower()


def adresler(c, setid):
    s, cid = c[13] or '', str(c[14])
    l = []
    if 'assets.tcgdex.net' in s:
        l.append(re.sub(r'/(low|high)\.webp$', '/high.webp', s))
    elif 'images.scrydex.com' in s:
        l.append(re.sub(r'/(small|medium|large)$', '/large', s))
    elif 'tcgplayer-cdn' in s:
        l.append(re.sub(r'_(in_\d+x\d+|\d+w)\.jpg$', '', s) + '_in_1000x1000.jpg')
    elif not cid.startswith('ja-'):
        l.append(f'https://images.scrydex.com/pokemon/{cid}/large')
    if s.startswith('http'):
        l.append(s)
    return l


def indir(u):
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (KartBorsa; +https://www.kartborsa.com)', 'Accept': 'image/webp,image/png,image/*'})
    return Image.open(io.BytesIO(urllib.request.urlopen(r, timeout=25).read())).convert('RGBA')


def hazirla(is_):
    c, setid = is_
    d = hashlib.sha1(str(c[14]).encode()).hexdigest()[:12]
    for u in adresler(c, setid):
        try:
            im = indir(u)
            if im.width < 200 or not 1.25 < im.height / im.width < 1.55:
                continue
            # kart oranı 63:88; saydam köşeler kart rengiyle dolmasın diye olduğu gibi kalır
            for ek, w, q in (('k', 300, 74), ('b', 600, 77)):
                im.resize((w, round(w * 88 / 63)), Image.LANCZOS).save(f'{S}/ada/{d}-{ek}.webp', 'WEBP', quality=q, method=4)
            return [c[14], d]
        except Exception as e:
            print('olmadı', c[14], u, repr(e)[:90])
    return None


os.makedirs(f'{S}/ada', exist_ok=True)
sonuc = {}
with ThreadPoolExecutor(8) as ex:
    for dil, dosya in (('en', 'cards.json'), ('ja', 'cards_ja.json')):
        if not os.path.exists(f'{S}/{dosya}'):
            continue
        d = json.load(open(f'{S}/{dosya}', encoding='utf-8'))
        pfx, L = d.get('pfx') or [], {}
        for c in d['cards']:
            s = d['sets'][c[1]]
            if len(s) > 7 and s[7] == 'oz' or not c[13] or not c[7]:
                continue
            c[13] = re.sub(r'^~(\d)', lambda m: pfx[int(m[1])], c[13])
            ad = c[0] if dil == 'en' else (c[15] if len(c) > 15 and c[15] else '') + ' ' + c[0]
            k = 'buz' if c[7] == 'Water' and BUZ.search(ad) else TUR.get(c[7])
            v = deger(oz.get(c[14]))
            if k and v:
                L.setdefault(k, []).append((v, c, s[0]))
        cikti = {}
        for k, l in L.items():
            l.sort(key=lambda x: -x[0])
            aday, ad = [], set()
            for v, c, sid in l:
                a = yalin(c[0])
                if a in ad:
                    continue
                ad.add(a)
                aday.append((c, sid))
                if len(aday) == 9:   # 6 gerekiyor; 3 yedek (resmi açılmayan olursa)
                    break
            cikti[k] = [x for x in ex.map(hazirla, aday) if x][:6]
        if len(cikti) == 8 and all(len(v) >= 3 for v in cikti.values()):
            sonuc[dil] = cikti
        print(dil, {k: len(v) for k, v in cikti.items()})
json.dump(sonuc, open(f'{S}/ada/ada.json', 'w'), separators=(',', ':'))
print('ada.json', list(sonuc))

# ---- Fiyat Şehri (kb-dunya.js): üç liste (en değerli, yükselen, düşen), 64'er kart; çatıdaki kart resimleri 8x8 tek tabloda
KW, KH, sehir = 150, 210, {}


def degisim(o):
    s = lambda i: o[i] if len(o) > i and isinstance(o[i], (int, float)) and o[i] > 0 else 0
    if s(0):
        return (s(0) - s(4)) / s(4) * 100 if s(4) else None
    return (s(1) - s(5)) / s(5) * 100 if s(1) and s(5) else None


def kucuk(is_):
    c, sid = is_
    l = [re.sub(r'/large$', '/medium', u) for u in adresler(c, sid)]
    for u in l:
        try:
            im = indir(u)
            if im.width >= 140 and 1.25 < im.height / im.width < 1.55:
                return im.resize((KW, KH), Image.LANCZOS)
        except Exception:
            pass
    return None


with ThreadPoolExecutor(12) as ex:
    for dil, dosya in (('en', 'cards.json'), ('ja', 'cards_ja.json')):
        if not os.path.exists(f'{S}/{dosya}'):
            continue
        d = json.load(open(f'{S}/{dosya}', encoding='utf-8'))
        pfx, T = d.get('pfx') or [], []
        for c in d['cards']:
            v, s = deger(oz.get(c[14])), d['sets'][c[1]]
            if not v or not c[13] or len(s) > 7 and s[7] == 'oz':
                continue
            c[13] = re.sub(r'^~(\d)', lambda m: pfx[int(m[1])], c[13])
            T.append((v, degisim(oz[c[14]]), c, s[0]))
        sehir[dil] = {}
        for kip, l in (('val', sorted(T, key=lambda x: -x[0])), ('art', sorted((x for x in T if x[1] and x[1] > 0 and x[0] > 80), key=lambda x: -x[1])),
                       ('dus', sorted((x for x in T if x[1] and x[1] < 0 and x[0] > 80), key=lambda x: x[1]))):
            aday, ad = [], set()
            for v, g, c, sid in l:
                if c[0] in ad or 'archives.bulbagarden' in c[13]:
                    continue
                ad.add(c[0])
                aday.append((c, sid))
                if len(aday) == 74:
                    break
            r = [(c, im) for (c, _), im in zip(aday, ex.map(kucuk, aday)) if im][:64]
            if len(r) < 12:
                continue
            tab = Image.new('RGBA', (KW * 8, KH * 8))
            for i, (c, im) in enumerate(r):
                tab.paste(im, (i % 8 * KW, i // 8 * KH), im)
            ad_ = f'sehir-{dil}-{kip}.webp'
            tab.save(f'{S}/ada/{ad_}', 'WEBP', quality=72, method=5)
            sehir[dil][kip] = {'r': ad_ + '?' + hashlib.sha1(tab.tobytes()).hexdigest()[:8], 'l': [c[14] for c, _ in r]}
            print('şehir', dil, kip, len(r), os.path.getsize(f'{S}/ada/{ad_}') // 1024, 'KB')
json.dump(sehir, open(f'{S}/ada/sehir.json', 'w'), separators=(',', ':'))
print('ada klasörü', round(sum(f.stat().st_size for f in os.scandir(f'{S}/ada')) / 1024), 'KB')
