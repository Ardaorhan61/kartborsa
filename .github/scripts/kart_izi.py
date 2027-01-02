#!/usr/bin/env python3
"""KartBorsa: kart tarama için her kartın resminden "görsel iz" (perceptual hash) çıkarır.

Kullanım: python3 kart_izi.py <site klasörü> <çıktı klasörü> [cards_ja.json] [cards_cp.json] [cards_mg.json]
  - <site>/cards.json okunur
  - <çıktı>/izler.json varsa sadece eksik kartlar hesaplanır
Aynı hesap index.html içindeki taraIz() fonksiyonuyla birebir aynıdır:
  resim -> 256x352 (gri) -> 8x8 blok ortalaması -> 32x44 -> DCT 8x8 -> 64 bit
  A: tüm kart, B: resim bölgesi (satır 4..22, sütun 3..29), C/D: renk (Cb, Cr) tüm kart
"""
import io, json, os, re, sys, time, concurrent.futures as cf, urllib.request
from functools import lru_cache
from urllib.parse import quote, urlsplit, urlunsplit
import numpy as np
from PIL import Image

SITE, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
def katalog(*yollar):
    en_son = {'sets': [], 'cards': []}
    for yol in yollar:
        if not yol or not os.path.isfile(yol):
            continue
        try:
            with open(yol, encoding='utf-8') as dosya:
                veri = json.load(dosya)
            if veri.get('cards') and veri.get('sets'):
                return veri
        except (OSError, ValueError):
            continue
    return en_son


def resim_adresi(adres, onekler):
    if not adres.startswith('~'):
        return adres
    if len(adres) > 2 and adres[1] in '0123456789':
        i = int(adres[1])
        if i < len(onekler):
            return onekler[i] + adres[2:]
    return ''


cat = katalog(os.environ.get('KARTLAR_EN'), os.path.join(SITE, 'cards.json'))
if not cat['cards']:
    raise SystemExit('Ingilizce katalog okunamadi')
JA_YOL = sys.argv[3] if len(sys.argv) > 3 else ''
ja = katalog(os.environ.get('KARTLAR_JA'), JA_YOL)
CP_YOL = sys.argv[4] if len(sys.argv) > 4 else ''
cp = katalog(CP_YOL)
eski_yol = os.path.join(OUT, 'izler2.json')
eski = {}
if os.path.exists(eski_yol):
    try:
        eski = json.load(open(eski_yol, encoding='utf-8')).get('d', {})
    except Exception:
        eski = {}


# Daha önce kaynak görselinden doğrulanan izleri, erişimin geçici olarak kesildiği çalışmalarda koru.
ek_yol = os.path.join(SITE, '.github', 'data', 'kart_izi_ek.json')
if os.path.isfile(ek_yol):
    with open(ek_yol, encoding='utf-8') as dosya:
        ek_izler = json.load(dosya)
    for cid, iz_degeri in ek_izler.items():
        if isinstance(iz_degeri, str) and re.fullmatch(r'[0-9a-f]{64}', iz_degeri):
            eski.setdefault(cid, iz_degeri)


def dct_mat(n, k=8):
    x = np.arange(n)
    return np.array([np.cos(np.pi * (2 * x + 1) * u / (2 * n)) for u in range(k)])


DCT = {}


def phash(g):
    h, w = g.shape
    if (h, w) not in DCT:
        DCT[(h, w)] = (dct_mat(h), dct_mat(w))
    dy, dx = DCT[(h, w)]
    f = (dy @ g @ dx.T).flatten()
    med = np.sort(f[1:])[31]
    bits = f > med
    bits[0] = False
    v = 0
    for b in bits:
        v = (v << 1) | int(b)
    return '%016x' % v


def iz(img):
    img = img.convert('RGBA')
    zemin = Image.new('RGBA', img.size, (128, 128, 128, 255))
    img = Image.alpha_composite(zemin, img).convert('RGB').resize((256, 352), Image.LANCZOS)
    a = np.asarray(img, dtype=np.float64)
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    kucult = lambda m: m.reshape(44, 8, 32, 8).mean(axis=(1, 3))
    g = kucult(R * 0.299 + G * 0.587 + B * 0.114)
    cb = kucult(-0.168736 * R - 0.331264 * G + 0.5 * B)
    cr = kucult(0.5 * R - 0.418688 * G - 0.081312 * B)
    return phash(g) + phash(g[4:22, 3:29]) + phash(cb) + phash(cr)


def indir(url):
    if not url.startswith('http'):
        return open(os.path.join(SITE, url), 'rb').read()
    parca = urlsplit(url)
    url = urlunsplit(parca._replace(path=quote(parca.path, safe="/%:@!$&'()*+,;=")))
    req = urllib.request.Request(url, headers={'User-Agent': 'KartBorsa/1.0 (+https://www.kartborsa.com)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


@lru_cache(maxsize=512)
def set_fiyatlari(sid):
    dizin = os.environ.get('KART_FIYAT_SETLERI')
    if not dizin:
        return {}
    try:
        with open(os.path.join(dizin, sid + '.json'), encoding='utf-8') as dosya:
            return json.load(dosya).get('c', {})
    except (OSError, ValueError):
        return {}


def tcg_resmi(c, veri):
    sid = veri['sets'][c[1]][0]
    kart = set_fiyatlari(sid).get(c[14]) or {}
    m = re.match(r'https://(?:www\.)?tcgplayer\.com/product/(\d+)(?:[/?#]|$)', kart.get('url') or '')
    return 'https://tcgplayer-cdn.tcgplayer.com/product/' + m[1] + '_400w.jpg' if m else ''


# 2 Ocak 2027: kaynak resmi yalnız Scrydex'te olan kartlar (~285) taranamıyordu. Aynı kartın TCGplayer ürün resmi tcgcsv.com
# listesinden bulunur: aynı grup + aynı numara + aynı ad; belirsiz kalan kart boş bırakılır.
TCGCSV = {'mep': (3, r'mega evolution.*promo'), 'svp': (3, r'scarlet & violet.*promo'), 'mcd23': (3, r"mcdonald'?s.*2023"), 'mcd24': (3, r"mcdonald'?s.*2024"),
          'ja-ADV1': (85, r'^adv1\b|^adv expansion'), 'ja-MA': (85, r'premium trainer box.*mega|^ma\b'), 'ja-MBG': (85, r'starter set.*gengar'),
          'ja-MBD': (85, r'starter set.*diancie'), 'ja-MGSD': (85, r'special deck set.*|^mg\b'), 'ja-M-P': (85, r'^m-p\b')}


def sade(s):
    import unicodedata
    s = unicodedata.normalize('NFKD', str(s or '').lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if not unicodedata.combining(c)))


def sayi(s):
    m = re.search(r'\d+', str(s or ''))
    return str(int(m.group())) if m else ''


@lru_cache(maxsize=4)
def tcgcsv_gruplari(kat):
    return json.loads(indir('https://tcgcsv.com/tcgplayer/%d/groups' % kat)).get('results', [])


@lru_cache(maxsize=64)
def tcgcsv_resimleri(sid):
    """(numara, ad) → ürün resimleri"""
    sonuc = {}
    if sid not in TCGCSV:
        return sonuc
    kat, desen = TCGCSV[sid]
    try:
        for g in tcgcsv_gruplari(kat):
            if not re.search(desen, g['name'], re.I):
                continue
            print('tcgcsv', sid, '->', g['name'], flush=True)
            for u in json.loads(indir('https://tcgcsv.com/tcgplayer/%d/%d/products' % (kat, g['groupId']))).get('results', []):
                no = next((x.get('value') for x in u.get('extendedData') or [] if x.get('name') == 'Number'), None)
                if not no or not u.get('imageUrl') or re.search(r'jumbo|oversized|reverse|master ?ball', u['name'], re.I):
                    continue
                ad = re.sub(r'\s*\([^)]*\)', '', re.sub(r'\s+-\s+\S*\d\S*.*$', '', u['name']))
                sonuc.setdefault((sayi(no), sade(ad)), []).append('https://tcgplayer-cdn.tcgplayer.com/product/%d_400w.jpg' % u['productId'])
    except Exception as e:
        print('tcgcsv okunamadı', sid, e, flush=True)
    return sonuc


def tcgcsv_resmi(c, veri):
    r = tcgcsv_resimleri(veri['sets'][c[1]][0])
    if not r:
        return ''
    ad = str(c[0])
    m = re.search(r'\(([^()]*)\)\s*$', ad)          # Japonca katalogda İngilizce ad parantezde
    for a in ([m.group(1)] if m else []) + [ad] + ([c[15]] if len(c) > 15 and c[15] else []):
        u = r.get((sayi(c[2]), sade(a)))
        if u:
            return u[0]
    return ''


def isle(islem):
    c, veri = islem
    cid = c[14]
    urls = []
    adres = resim_adresi(c[13] or '', veri.get('pfx') or [])
    if adres:
        urls.append(adres)
    if veri is cat:
        urls.append('https://images.pokemontcg.io/%s/%s.png' % (veri['sets'][c[1]][0], c[2]))
    # Scrydex'e otomatik istek atılmaz (kuralları gereği)
    urls = [u for u in urls if 'scrydex.com' not in u]
    yedek = tcg_resmi(c, veri)
    if yedek and yedek not in urls:
        urls.append(yedek)
    if not urls or veri is cat:
        y2 = tcgcsv_resmi(c, veri)
        if y2 and y2 not in urls:
            urls.append(y2)
    for u in urls:
        for deneme in range(2):
            try:
                return cid, iz(Image.open(io.BytesIO(indir(u))))
            except Exception:
                time.sleep(0.5)
    return cid, None


kartlar = [(c, veri) for veri in (cat, ja, cp) for c in veri['cards'] if (veri is cat or c[13])]
yeni = {}
eksik = []
for c, veri in kartlar:
    if c[14] in eski:
        yeni[c[14]] = eski[c[14]]
    else:
        eksik.append((c, veri))
print('toplam', len(kartlar), 'hazır', len(yeni), 'hesaplanacak', len(eksik), flush=True)

bas = time.time()
hata = 0
for sid in {veri['sets'][c[1]][0] for c, veri in eksik}:
    tcgcsv_resimleri(sid)   # iş parçacıkları aynı listeyi defalarca istemesin
with cf.ThreadPoolExecutor(24) as ex:
    for n, (cid, h) in enumerate(ex.map(isle, eksik), 1):
        if h:
            yeni[cid] = h
        else:
            hata += 1
        if n % 500 == 0:
            print(n, '/', len(eksik), 'kart', int(time.time() - bas), 'sn', 'hata', hata, flush=True)

json.dump({'v': 2, 'n': len(yeni), 'd': yeni}, open(eski_yol, 'w', encoding='utf-8'), separators=(',', ':'))
print('bitti:', len(yeni), 'kart izi,', hata, 'resim alınamadı,', os.path.getsize(eski_yol) // 1024, 'KB')

# ---- Magic: The Gathering (ayrı dosya: izler_mg.json; Scryfall küçük resimleri) ----
# 5. argüman: magic-verisi dalındaki cards_mg.json. İlk çalışmada ~110 bin kart var; MG_SURE saniye (varsayılan 5400)
# dolunca o ana kadarkiler kaydedilir, kalanlar sonraki çalışmada eklenir.
MG_YOL = sys.argv[5] if len(sys.argv) > 5 else ''
if MG_YOL and os.path.exists(MG_YOL):
    mg = json.load(open(MG_YOL, encoding='utf-8'))
    mg_yol = os.path.join(OUT, 'izler_mg.json')
    meski = {}
    if os.path.exists(mg_yol):
        try:
            meski = json.load(open(mg_yol, encoding='utf-8')).get('d', {})
        except Exception:
            meski = {}
    onekler = mg.get('pfx') or []
    mk = [c for c in mg['cards'] if len(c) > 14 and c[13]]
    myeni = {c[14]: meski[c[14]] for c in mk if c[14] in meski}
    meksik = [c for c in mk if c[14] not in meski]
    SURE = float(os.environ.get('MG_SURE', '5400'))
    print('Magic: toplam', len(mk), 'hazır', len(myeni), 'hesaplanacak', len(meksik), flush=True)

    def misle(c):
        u = resim_adresi(c[13], onekler)
        if not u:
            return c[14], None
        if u.startswith('https://cards.scryfall.io/normal/'):
            u = u.replace('/normal/', '/small/', 1)
        for deneme in range(2):
            try:
                return c[14], iz(Image.open(io.BytesIO(indir(u))))
            except Exception:
                time.sleep(1)
        return c[14], None

    def mkaydet():
        json.dump({'v': 2, 'n': len(myeni), 'd': myeni}, open(mg_yol, 'w', encoding='utf-8'), separators=(',', ':'))

    mbas = time.time()
    mhata = 0
    for i in range(0, len(meksik), 2000):
        if time.time() - mbas > SURE:
            print('Magic: süre doldu, kalanlar sonraki çalışmada', flush=True)
            break
        with cf.ThreadPoolExecutor(8) as ex:
            for cid, h in ex.map(misle, meksik[i:i + 2000]):
                if h:
                    myeni[cid] = h
                else:
                    mhata += 1
        mkaydet()
        print('Magic:', min(i + 2000, len(meksik)), '/', len(meksik), int(time.time() - mbas), 'sn, hata', mhata, flush=True)
    mkaydet()
    print('Magic bitti:', len(myeni), 'kart izi,', mhata, 'resim alınamadı,', os.path.getsize(mg_yol) // 1024, 'KB', flush=True)
