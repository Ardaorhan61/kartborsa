"""Haftalık "en çok yükselen / düşen kartlar" görselleri (Instagram/TikTok için).

Kullanım: python3 haftalik.py <cards.json> <fiyat-verisi klasörü> <repo kökü> [tarih]
Çıktı:  <repo>/img/haftalik/<tarih>/{yukselen-kare,yukselen-hikaye,dusen-kare}.png
        <repo>/img/haftalik/liste.json  (sitedeki "Haftalık" sayfası bunu okur)
Fiyat: varsa TCGplayer (USD), yoksa Cardmarket trend (EUR); iki tarih aynı kaynaktan
karşılaştırılır, TL'ye bugünkü kurla çevrilir. Sadece kaynakta gerçekten olan fiyatlar.
"""
import io, json, os, sys, glob, datetime, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter

KARTLAR, FV, REPO = sys.argv[1], sys.argv[2], sys.argv[3]
BUGUN = datetime.date.fromisoformat(sys.argv[4]) if len(sys.argv) > 4 else datetime.date.today()
MIN_TL = 150          # bu değerin altındaki kartlar gürültü sayılır
MASKOT = "Borsi"
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]

# ---------- veri ----------
cat = json.load(open(KARTLAR, encoding="utf-8"))
setler = cat["sets"]
kartlar = {}
for c in cat["cards"]:
    s = setler[c[1]]
    img = c[13] or f"https://images.pokemontcg.io/{s[0]}/{c[2]}.png"
    if c[4] == "Energy":
        continue
    kartlar[c[14]] = {"ad": c[0], "set": s[1], "no": c[2], "img": img}

kur = json.load(open(os.path.join(FV, "kur.json"), encoding="utf-8"))
son_kur = kur["gecmis"][max(kur["gecmis"])]
USD, EUR = son_kur[0], son_kur[1]

hedef = BUGUN - datetime.timedelta(days=7)
sonuc = []
for f in glob.glob(os.path.join(FV, "set", "*.json")):
    for kid, v in json.load(open(f, encoding="utf-8"))["c"].items():
        if kid not in kartlar:
            continue
        h = [x for x in v.get("h", []) if x[0] <= BUGUN.isoformat()]
        if len(h) < 4:
            continue
        for i, k in ((1, USD), (2, EUR)):
            seri = [(x[0], x[i]) for x in h if x[i] and x[i] > 0]
            if len(seri) < 4:
                continue
            # tek günlük sıçramaları (kaynak hatası) ele: ardışık iki gün arasında 4 kattan fazla fark varsa kartı atla
            if any(max(p[1], q[1]) / min(p[1], q[1]) > 4 for p, q in zip(seri, seri[1:])):
                break
            onceki = [x for x in seri if x[0] <= hedef.isoformat()]
            if not onceki or (datetime.date.fromisoformat(seri[-1][0]) - datetime.date.fromisoformat(onceki[-1][0])).days < 5:
                break
            med = lambda L: sorted(L)[len(L) // 2]
            a, b = med([x[1] for x in onceki[-3:]]) * k, med([x[1] for x in seri[-3:]]) * k
            yz = (b - a) / a * 100
            if max(a, b) >= MIN_TL and round(a) != round(b) and -80 <= yz <= 300:
                sonuc.append(dict(id=kid, eski=round(a), yeni=round(b), yuzde=yz,
                                  kaynak="TCGplayer" if i == 1 else "Cardmarket", **kartlar[kid]))
            break

yukselen = sorted([s for s in sonuc if s["yuzde"] > 0 and s["eski"] >= MIN_TL * 0.5], key=lambda s: -s["yuzde"])[:6]
dusen = sorted([s for s in sonuc if s["yuzde"] < 0 and s["eski"] >= MIN_TL], key=lambda s: s["yuzde"])[:6]
print(f"{len(sonuc)} kart karşılaştırıldı; yükselen {len(yukselen)}, düşen {len(dusen)}")

# ---------- çizim yardımcıları ----------
def font(boy, kalin=True):
    adaylar = [os.path.join(REPO, ".github", "fonts", "Nunito-Black.ttf" if kalin else "Nunito-SemiBold.ttf"),
               "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if kalin else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for y in adaylar:
        if os.path.exists(y):
            return ImageFont.truetype(y, boy)
    return ImageFont.load_default()

def tl(x):
    return f"{x:,.0f}".replace(",", ".") + " TL"

def kart_resmi(u):
    if os.environ.get("KB_TEST_IMG"):
        return Image.open(os.environ["KB_TEST_IMG"]).convert("RGBA")
    try:
        if u.startswith("https://images.pokemontcg.io/") and u.endswith(".png"):
            u2 = u[:-4] + "_hires.png"
        else:
            u2 = u
        if not u2.startswith("http"):
            yol = os.path.join(REPO, u2.lstrip("/"))
            return Image.open(yol).convert("RGBA")
        req = urllib.request.Request(u2, headers={"User-Agent": "KartBorsa/1.0"})
        return Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read())).convert("RGBA")
    except Exception as ex:
        print("resim alınamadı:", u, ex)
        return None

def sigdir(im, w, h):
    im = im.copy(); im.thumbnail((w, h), Image.LANCZOS); return im

def yuvarlak(im, r):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], r, fill=255)
    o = Image.new("RGBA", im.size, (0, 0, 0, 0)); o.paste(im, (0, 0), m); return o

def golge(tuval, im, xy, r=18):
    g = Image.new("RGBA", (im.size[0] + 60, im.size[1] + 60), (0, 0, 0, 0))
    ImageDraw.Draw(g).rounded_rectangle([30, 36, 30 + im.size[0], 36 + im.size[1]], r, fill=(0, 0, 0, 150))
    g = g.filter(ImageFilter.GaussianBlur(14))
    tuval.alpha_composite(g, (xy[0] - 30, xy[1] - 30)); tuval.alpha_composite(im, xy)

def zemin(w, h, yukari):
    im = Image.new("RGB", (w, h), "#0f1220"); d = ImageDraw.Draw(im, "RGBA")
    ust = (21, 40, 52) if yukari else (52, 22, 30)
    for y in range(h):
        t = y / h
        d.line([(0, y), (w, y)], fill=tuple(int(ust[i] * (1 - t) + (15, 18, 32)[i] * t) for i in range(3)))
    for i in range(0, w, 54):   # hafif ızgara (borsa havası)
        d.line([(i, 0), (i, h)], fill=(255, 255, 255, 10))
    for j in range(0, h, 54):
        d.line([(0, j), (w, j)], fill=(255, 255, 255, 10))
    return im.convert("RGBA")

def kutu(im, xy, r, renk):
    k = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(k).rounded_rectangle(xy, r, fill=renk)
    im.alpha_composite(k)

logo = Image.open(os.path.join(REPO, "img", "logo.png")).convert("RGBA")
tarih_yazi = f"{hedef.day} {AYLAR[hedef.month-1]} – {BUGUN.day} {AYLAR[BUGUN.month-1]} {BUGUN.year}"
YESIL, KIRMIZI, ALTIN = (60, 220, 140), (255, 92, 92), (255, 203, 61)

def baslik(im, d, w, yukari, ust=60):
    m = sigdir(logo, 210, 210); im.alpha_composite(m, (w - 40 - m.size[0], ust - 30))
    d.text((60, ust), "Haftanın", fill=(201, 205, 230), font=font(44, False))
    d.text((60, ust + 48), "Yükselenleri" if yukari else "Düşenleri", fill=YESIL if yukari else KIRMIZI, font=font(86))
    d.text((62, ust + 150), tarih_yazi + " · Pokémon (İngilizce)", fill=(154, 161, 195), font=font(30, False))

def alt(im, d, w, h, yukari):
    kutu(im, [40, h - 110, w - 40, h - 40], 22, (255, 255, 255, 16))
    d.text((70, h - 75), "www.kartborsa.com", fill=ALTIN, font=font(34), anchor="lm")
    yaz = f"{MASKOT}: " + ("Koleksiyonunu kontrol et!" if yukari else "Alım fırsatı olabilir!")
    d.text((w - 70, h - 75), yaz, fill=(201, 205, 230), font=font(28, False), anchor="rm")

def rozet(d, xy, yuzde, boy=34):
    yazi = f"{'+' if yuzde > 0 else ''}{yuzde:.0f}%".replace(".", ",")
    f = font(boy); bb = d.textbbox((0, 0), yazi, font=f)
    x, y = xy; ww = bb[2] - bb[0] + 34; hh = boy + 22
    d.rounded_rectangle([x - ww // 2, y, x + ww // 2, y + hh], hh // 2, fill=YESIL if yuzde > 0 else KIRMIZI)
    d.text((x, y + hh // 2), yazi, fill=(10, 20, 15) if yuzde > 0 else (40, 5, 5), font=f, anchor="mm")

def kisalt(d, s, f, w):
    if d.textlength(s, font=f) <= w: return s
    while s and d.textlength(s + "…", font=f) > w: s = s[:-1]
    return s + "…"

def kare(liste, yukari, ad):
    W = H = 1080
    im = zemin(W, H, yukari); d = ImageDraw.Draw(im, "RGBA"); baslik(im, d, W, yukari)
    hucre_w, hucre_h, ust = 320, 330, 290
    for n, k in enumerate(liste[:6]):
        x0 = 50 + (n % 3) * (hucre_w + 20)
        y0 = ust + (n // 3) * hucre_h
        kutu(im, [x0, y0, x0 + hucre_w, y0 + hucre_h - 20], 22, (255, 255, 255, 14))
        r = kart_resmi(k["img"])
        if r:
            r = yuvarlak(sigdir(r, 140, 196), 9); golge(im, r, (x0 + 14, y0 + 14))
        ix = x0 + 168
        d.text((ix, y0 + 14), f"#{n+1}", fill=ALTIN, font=font(38))
        rozet(d, (ix + 70, y0 + 66), k["yuzde"], 26)
        d.text((ix, y0 + 132), tl(k["yeni"]), fill=(238, 240, 250), font=font(26))
        d.text((ix, y0 + 168), "önce " + tl(k["eski"]), fill=(154, 161, 195), font=font(19, False))
        f = font(24); d.text((x0 + 16, y0 + 222), kisalt(d, k["ad"], f, hucre_w - 32), fill=(238, 240, 250), font=f)
        f2 = font(19, False); d.text((x0 + 16, y0 + 256), kisalt(d, f"{k['set']} · {k['no']}", f2, hucre_w - 32), fill=(154, 161, 195), font=f2)
    alt(im, d, W, H, yukari)
    im.convert("RGB").save(ad, optimize=True)

def hikaye(liste, yukari, ad):
    W, H = 1080, 1920
    im = zemin(W, H, yukari); d = ImageDraw.Draw(im, "RGBA"); baslik(im, d, W, yukari, ust=120)
    ust, satir = 360, 270
    for n, k in enumerate(liste[:5]):
        y = ust + n * satir
        kutu(im, [40, y, W - 40, y + satir - 24], 28, (255, 255, 255, 14))
        d.text((80, y + (satir - 24) // 2), str(n + 1), fill=ALTIN, font=font(64), anchor="lm")
        r = kart_resmi(k["img"])
        if r:
            r = yuvarlak(sigdir(r, 150, 210), 10); golge(im, r, (160, y + 18))
        f = font(40); d.text((340, y + 40), kisalt(d, k["ad"], f, 480), fill=(238, 240, 250), font=f)
        f2 = font(26, False); d.text((340, y + 92), kisalt(d, f"{k['set']} · {k['no']}", f2, 450), fill=(154, 161, 195), font=f2)
        d.text((340, y + 150), tl(k["yeni"]), fill=(238, 240, 250), font=font(40))
        d.text((340, y + 200), "önceki hafta " + tl(k["eski"]), fill=(154, 161, 195), font=font(24, False))
        rozet(d, (W - 150, y + 90), k["yuzde"], 38)
    alt(im, d, W, H, yukari)
    im.convert("RGB").save(ad, optimize=True)

# ---------- çıktı ----------
klasor = os.path.join(REPO, "img", "haftalik", BUGUN.isoformat())
os.makedirs(klasor, exist_ok=True)
dosyalar = []
if yukselen:
    kare(yukselen, True, os.path.join(klasor, "yukselen-kare.png")); dosyalar.append("yukselen-kare.png")
    hikaye(yukselen, True, os.path.join(klasor, "yukselen-hikaye.png")); dosyalar.append("yukselen-hikaye.png")
if dusen:
    kare(dusen, False, os.path.join(klasor, "dusen-kare.png")); dosyalar.append("dusen-kare.png")

liste_yol = os.path.join(REPO, "img", "haftalik", "liste.json")
liste = json.load(open(liste_yol, encoding="utf-8")) if os.path.exists(liste_yol) else []
liste = [x for x in liste if x["tarih"] != BUGUN.isoformat()]
oz = lambda L: [{k: s[k] for k in ("id", "ad", "set", "eski", "yeni", "kaynak")} | {"yuzde": round(s["yuzde"], 1)} for s in L]
liste.insert(0, {"tarih": BUGUN.isoformat(), "aralik": tarih_yazi, "dosyalar": dosyalar, "yukselen": oz(yukselen), "dusen": oz(dusen)})
json.dump(liste[:52], open(liste_yol, "w", encoding="utf-8"), ensure_ascii=False)
print("hazır:", klasor, dosyalar)
