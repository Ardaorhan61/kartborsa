#!/usr/bin/env python3
"""KartBorsa günlük reklam paketi: paylaşıma hazır görseller + metinler (Yönetim > Günlük reklam).

Kullanım: python3 gunluk.py <katalog klasörü> <fiyat-verisi klasörü> <magic-verisi klasörü> <repo kökü> <çıktı klasörü> [YYYY-AA-GG]
  katalog klasörü: canlı sitedeki cards.json, cards_ja.json, cards_cp.json (Japonca adların İngilizcesi orada var)
Çıktı: <çıktı>/<tarih>/*.jpg ve <çıktı>/liste.json (son 14 gün; eski günler silinir)
Kural: yalnız kaynakta görünen TCGplayer piyasa fiyatı, o günün kuruyla TL. Tahmin yok. Kaynak hatası gibi duran sıçrama alınmaz.
Yatırım / kazanç vaadi yazma ("alım fırsatı", "değeri artacak" gibi).
"""
import datetime, glob, io, json, os, random, re, shutil, sys, urllib.request
from PIL import Image, ImageDraw, ImageFilter, ImageFont

KAT, FV, MV, REPO, CIKTI = sys.argv[1:6]
BUGUN = datetime.date.fromisoformat(sys.argv[6]) if len(sys.argv) > 6 else datetime.date.today()
GUN_SAKLA = 14
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
# haftanın gününe göre öne çıkan oyun (pazartesiden pazara)
ANA_OYUN = ["en", "ja", "en", "mg", "en", "cp", "en"]
OYUN = {"en": ("Pokémon", "İngilizce"), "ja": ("Pokémon", "Japonca"), "cp": ("Cyberpunk TCG", ""), "mg": ("Magic: The Gathering", "")}
JP = re.compile(r"[぀-ヿ一-鿿]")
# herkesin tanıdığı Pokémonlar: "Günün kartı" ve "Bu kart kaç TL?" için öncelik
BILINEN = ["Charizard", "Pikachu", "Mewtwo", "Umbreon", "Gengar", "Rayquaza", "Eevee", "Lugia", "Mew", "Blastoise", "Venusaur", "Snorlax",
           "Greninja", "Sylveon", "Dragonite", "Gyarados", "Lucario", "Espeon", "Vaporeon", "Glaceon", "Leafeon", "Jolteon", "Flareon", "Raichu",
           "Bulbasaur", "Charmander", "Squirtle", "Garchomp", "Tyranitar", "Arceus", "Giratina", "Gardevoir", "Ho-Oh", "Celebi", "Suicune", "Darkrai"]

kur_dosya = json.load(open(os.path.join(FV, "kur.json"), encoding="utf-8"))["gecmis"]
KUR_GUN = max(g for g in kur_dosya if g <= BUGUN.isoformat())
USD = kur_dosya[KUR_GUN][0]


# ---------- veri ----------
def katalog(yol, sadece=None):
    cat = json.load(open(yol, encoding="utf-8"))
    P = cat.get("pfx") or []
    ac = lambda u: (P[int(u[1])] + u[2:]) if isinstance(u, str) and u.startswith("~") and P else u
    ing = lambda s: (m.group(1) if (m := re.search(r"\(((?:[^()]|\([^()]*\))+)\)\s*$", s)) else "") if JP.search(s) else s
    out = {}
    for c in cat["cards"]:
        if c[4] == "Energy":
            continue
        s = cat["sets"][c[1]]
        ad, setad = ing(c[0]), ing(s[1])
        img = ac(c[13])
        if not img and s[0] and not c[14].startswith(("ja-", "cp-", "mg-", "tp-")):
            img = f"https://images.pokemontcg.io/{s[0]}/{c[2]}.png"
        if ad and setad and img and not JP.search(ad) and "Unknown Event" not in setad:
            out[c[14]] = {"ad": ad, "set": setad, "no": str(c[2]), "img": img}
    return out


def gecmis_klasor(klasor, uyar):
    for f in sorted(glob.glob(os.path.join(klasor, "*.json"))):
        for kid, v in json.load(open(f, encoding="utf-8"))["c"].items():
            if uyar(kid):
                yield kid, v.get("h") or []


def oyun_verisi(kod):
    if kod == "en":
        return katalog(os.path.join(KAT, "cards.json")), gecmis_klasor(os.path.join(FV, "set"), lambda k: not k.startswith(("ja-", "cp-", "mg-", "tp-")))
    if kod == "ja":
        return katalog(os.path.join(KAT, "cards_ja.json")), gecmis_klasor(os.path.join(FV, "set"), lambda k: k.startswith("ja-"))
    if kod == "cp":
        return katalog(os.path.join(KAT, "cards_cp.json")), json.load(open(os.path.join(FV, "cyberpunk", "gecmis.json"), encoding="utf-8")).items()
    return katalog(os.path.join(MV, "cards_mg.json")), gecmis_klasor(os.path.join(MV, "set"), lambda k: True)


def seriler(kod):
    """Güvenilir kartlar: son fiyat en çok 1 gün eski, son iki haftada 1,6 kattan büyük günlük sıçrama yok."""
    kartlar, gec = oyun_verisi(kod)
    bas = (BUGUN - datetime.timedelta(days=14)).isoformat()
    taze = (BUGUN - datetime.timedelta(days=1)).isoformat()
    out = []
    for kid, h in gec:
        k = kartlar.get(kid)
        if not k:
            continue
        s = [(x[0], x[1]) for x in h if bas <= x[0] <= BUGUN.isoformat() and len(x) > 1 and x[1]]
        if len(s) < 8 or s[-1][0] < taze:
            continue
        if any(max(a[1], b[1]) / min(a[1], b[1]) > 1.6 for a, b in zip(s, s[1:])):
            continue
        out.append(dict(k, id=kid, seri=s, tl=round(s[-1][1] * USD)))
    return out


def degisim(k, gun):
    """gun gün önceki (ya da ondan önceki en yakın) fiyata göre değişim: (yüzde, eski TL)."""
    son = datetime.date.fromisoformat(k["seri"][-1][0])
    hedef = (son - datetime.timedelta(days=gun)).isoformat()
    once = [x for x in k["seri"] if x[0] <= hedef]
    if not once or (datetime.date.fromisoformat(hedef) - datetime.date.fromisoformat(once[-1][0])).days > 2:
        return None
    a, b = once[-1][1], k["seri"][-1][1]
    return (b - a) / a * 100, round(a * USD)


# ---------- çizim ----------
LACI, LACI2, KREM, SARI, KOYU = (16, 24, 62), (26, 38, 92), (246, 240, 224), (255, 203, 61), (22, 20, 34)
GRI, YESIL, KIRMIZI = (168, 178, 218), (74, 222, 142), (255, 110, 110)
_F = {}


def font(boy, tur="baslik"):
    a = (boy, tur)
    if a not in _F:
        kok = os.path.join(REPO, ".github", "fonts")
        if tur == "baslik":
            f = ImageFont.truetype(os.path.join(kok, "BricolageGrotesque.ttf"), boy)
            f.set_variation_by_axes([{b"Optical size": min(96, max(12, boy)), b"Width": 100, b"Weight": 800}.get(x["name"], x["default"]) for x in f.get_variation_axes()])
        else:
            f = ImageFont.truetype(os.path.join(kok, "Figtree.ttf"), boy)
            f.set_variation_by_axes([800 if tur == "kalin" else 600])
        _F[a] = f
    return _F[a]


_D = {}
OZEL = set("★☆♀♂δ◇●▲▼")


def _parcalar(s, f):
    """Yazı tipinde olmayan simgeler için DejaVu."""
    for m in re.finditer("[" + "".join(OZEL) + "]+|[^" + "".join(OZEL) + "]+", s):
        p = m.group(0)
        if p[0] in OZEL:
            y = int(f.size * .86)
            _D.setdefault(y, ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", y))
            yield p, _D[y]
        else:
            yield p, f


def gen(s, f):
    return sum(g.getlength(p) for p, g in _parcalar(s, f))


def yaz(d, xy, s, f, renk, hiza="l"):
    """xy: taban çizgisi. hiza: l / m / r"""
    x, y = xy
    w = gen(s, f)
    x -= {"l": 0, "m": w / 2, "r": w}[hiza]
    for p, g in _parcalar(s, f):
        d.text((x, y), p, font=g, fill=renk, anchor="ls")
        x += g.getlength(p)


def kisalt(s, f, w):
    if gen(s, f) <= w:
        return s
    while s and gen(s.rstrip() + "…", f) > w:
        s = s[:-1]
    return s.rstrip() + "…"


def sar(s, f, w, satir):
    out, son = [], ""
    for k in s.split():
        if gen((son + " " + k).strip(), f) <= w:
            son = (son + " " + k).strip()
        else:
            out.append(son); son = k
    out = [x for x in out + [son] if x]
    if len(out) > satir:
        out = out[:satir - 1] + [kisalt(" ".join(out[satir - 1:]), f, w)]
    return [kisalt(x, f, w) for x in out]


def tl(x):
    return f"{x:,.0f}".replace(",", ".") + " TL"


def yzd(p):
    s = f"{abs(p):.0f}" if abs(p) >= 10 else f"{abs(p):.1f}".replace(".", ",")
    return ("+" if p > 0 else "−") + "%" + s


def tarih(g):
    return f"{g.day} {AYLAR[g.month - 1]} {g.year}"


def zemin(w, h):
    """Albüm sayfası: lacivert, soluk cep çizgileri."""
    k = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / h
        k.putpixel((0, y), tuple(int(LACI2[i] * (1 - t) + LACI[i] * t) for i in range(3)))
    im = k.resize((w, h)).convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    for x in range(-1, 4):
        for y in range(-1, 6):
            d.rounded_rectangle([x * 350 + 25, y * 480 + 40, x * 350 + 355, y * 480 + 500], 26, outline=(29, 41, 94), width=3)
    return im


def kart_resmi(u):
    if os.environ.get("KB_TEST_IMG"):
        return Image.open(os.environ["KB_TEST_IMG"]).convert("RGBA")
    dene = [u]
    if u.startswith("https://images.pokemontcg.io/") and u.endswith(".png"):
        dene.insert(0, u[:-4] + "_hires.png")
    elif "images.scrydex.com" in u and u.endswith("/small"):
        dene.insert(0, u[:-6] + "/large")
    elif "cards.scryfall.io/normal/" in u:
        dene.insert(0, u.replace("/normal/", "/large/"))
    for a in dene:
        try:
            if not a.startswith("http"):
                return Image.open(os.path.join(REPO, a.lstrip("/"))).convert("RGBA")
            r = urllib.request.Request(a, headers={"User-Agent": "Mozilla/5.0 KartBorsa/1.0"})
            return Image.open(io.BytesIO(urllib.request.urlopen(r, timeout=30).read())).convert("RGBA")
        except Exception as ex:
            print("resim alınamadı:", a, ex)
    return None


def kart_koy(im, r, kutu, aci=0):
    """Kartı saydam kılıfıyla kutuya ortalar."""
    x0, y0, x1, y1 = kutu
    o = min((x1 - x0) / r.width, (y1 - y0) / r.height)
    r = r.resize((max(1, int(r.width * o)), max(1, int(r.height * o))), Image.LANCZOS)
    ks = int(r.width * .045)
    m = Image.new("L", r.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, r.width - 1, r.height - 1], ks, fill=255)
    p = max(6, int(r.width * .03))
    t = Image.new("RGBA", (r.width + 2 * p, r.height + 2 * p), (0, 0, 0, 0))
    ImageDraw.Draw(t).rounded_rectangle([0, 0, t.width - 1, t.height - 1], ks + p, fill=(255, 255, 255, 46), outline=(255, 255, 255, 110), width=2)
    t.paste(r, (p, p), Image.composite(r.getchannel("A"), Image.new("L", r.size, 0), m))
    if aci:
        t = t.rotate(aci, Image.BICUBIC, expand=True)
    b = 34
    g = Image.new("RGBA", (t.width + 4 * b, t.height + 4 * b), (0, 0, 0, 0))
    g.paste((0, 0, 0, 150), (2 * b, 2 * b + 14), t.getchannel("A").point(lambda v: 255 if v else 0))
    g = g.filter(ImageFilter.GaussianBlur(b // 2))
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    _ust(im, g, (cx - g.width // 2, cy - g.height // 2))
    _ust(im, t, (cx - t.width // 2, cy - t.height // 2))


def _ust(im, k, xy):
    x, y = xy
    sx, sy = max(0, -x), max(0, -y)
    k = k.crop((sx, sy, min(k.width, im.width - x), min(k.height, im.height - y)))
    im.alpha_composite(k, (x + sx, y + sy))


def etiket(im, merkez, ust, buyuk, boy=84, aci=-5, renk=SARI):
    """Sarı fiyat etiketi (sitedeki fiyat çıkartması)."""
    f, f2 = font(boy), font(int(boy * .34), "kalin")
    w = int(max(gen(buyuk, f), gen(ust, f2) if ust else 0) + boy * .95)
    h = int(boy * (1.95 if ust else 1.5))
    t = Image.new("RGBA", (w + 8, h + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(t)
    d.rounded_rectangle([4, 4, w + 3, h + 3], int(boy * .26), fill=renk)
    if ust:
        yaz(d, (w / 2 + 4, boy * .62), ust, f2, KOYU, "m")
    yaz(d, (w / 2 + 4, h - boy * .42), buyuk, f, KOYU, "m")
    t = t.rotate(aci, Image.BICUBIC, expand=True)
    g = Image.new("RGBA", (t.width + 60, t.height + 60), (0, 0, 0, 0))
    g.paste((0, 0, 0, 130), (30, 38), t.getchannel("A").point(lambda v: 255 if v > 99 else 0))
    _ust(im, g.filter(ImageFilter.GaussianBlur(10)), (int(merkez[0] - t.width / 2 - 30), int(merkez[1] - t.height / 2 - 30)))
    _ust(im, t, (int(merkez[0] - t.width / 2), int(merkez[1] - t.height / 2)))


BORSI = Image.open(os.path.join(REPO, "img", "logo.png")).convert("RGBA")


def borsi(im, merkez, boy):
    r = BORSI.resize((boy, boy), Image.LANCZOS)
    _ust(im, r, (int(merkez[0] - boy / 2), int(merkez[1] - boy / 2)))


def alt_bant(im, d, w, y, not_yazi):
    """Altta adres; kaynak ve tarih notu (fiyat gösteren her görselde durmalı)."""
    borsi(im, (112, y - 16), 96)
    yaz(d, (176, y), "kartborsa.com", font(46), SARI)
    for i, s in enumerate(not_yazi):
        yaz(d, (w - 64, y - 26 + i * 32), s, font(24, "yazi"), GRI, "r")


def grafik(d, kutu, seri):
    x0, y0, x1, y1 = kutu
    v = [s[1] for s in seri]
    a, b = min(v), max(v)
    if b - a < b * .01:
        a, b = a * .97, b * 1.03
    n = [((datetime.date.fromisoformat(s[0]) - datetime.date.fromisoformat(seri[0][0])).days) for s in seri]
    P = [(x0 + (x1 - x0) * n[i] / n[-1], y1 - (y1 - y0) * (v[i] - a) / (b - a)) for i in range(len(v))]
    d.line(P, fill=SARI, width=7, joint="curve")
    for x, y in (P[0], P[-1]):
        d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=SARI)
    x, y = P[-1]
    d.ellipse([x - 14, y - 14, x + 14, y + 14], fill=LACI, outline=SARI, width=7)


def kaydet(im, ad):
    im.convert("RGB").save(os.path.join(KLASOR, ad), quality=90, subsampling=0, progressive=True)
    return ad


POST, STORY = (1080, 1350), (1080, 1920)
NOT = ["TCGplayer piyasa fiyatı", tarih(BUGUN)]


def gunun_karti(k, r, kod, hikaye):
    W, H = STORY if hikaye else POST
    im = zemin(W, H); d = ImageDraw.Draw(im, "RGBA")
    u = 290 if hikaye else 138
    yaz(d, (64, u), "Günün kartı", font(96), KREM)
    o, dil = OYUN[kod]
    yaz(d, (66, u + 56), o + (f" · {dil}" if dil else ""), font(34, "yazi"), GRI)
    if hikaye:
        kart_koy(im, r, (220, 400, 860, 1210), -2); ey = 1180; ex = 770; ay = 1390
    else:
        kart_koy(im, r, (64, 236, 594, 966), -2); ey = 420; ex = 826; ay = 1074
    etiket(im, (ex, ey), "piyasa fiyatı", tl(k["tl"]), 84 if len(tl(k["tl"])) < 10 else 70)
    g7 = degisim(k, 7)
    if hikaye:
        gx0, gx1, gy = 560, 1010, 1470
    else:
        gx0, gx1, gy = 660, 1000, 700
    if g7 and abs(g7[0]) >= 1:
        yaz(d, (gx0, gy - 60 if not hikaye else gy - 24), yzd(g7[0]), font(64), YESIL if g7[0] > 0 else KIRMIZI)
        yaz(d, (gx0 + gen(yzd(g7[0]), font(64)) + 16, gy - 60 if not hikaye else gy - 24), "son 7 gün", font(30, "yazi"), GRI)
    grafik(d, (gx0, gy + 10, gx1, gy + (140 if hikaye else 180)), k["seri"])
    en = 450 if hikaye else W - 128
    f = font(68 if not hikaye else 60)
    for i, s in enumerate(sar(k["ad"], f, en, 2 if hikaye else 1)):
        yaz(d, (64, ay + 50 + i * 64), s, f, KREM); son = ay + 50 + i * 64
    for i, s in enumerate(sar(f"{k['set']} · {k['no']}", font(34, "yazi"), en, 2 if hikaye else 1)):
        yaz(d, (64, son + 52 + i * 42), s, font(34, "yazi"), GRI)
    alt_bant(im, d, W, 1690 if hikaye else H - 62, NOT)
    return im


def yukselenler(L, kod, hikaye, gun):
    W, H = STORY if hikaye else POST
    im = zemin(W, H); d = ImageDraw.Draw(im, "RGBA")
    u = 290 if hikaye else 138
    yaz(d, (64, u), "Haftanın yükselenleri" if gun == 7 else "Bugün yükselenler", font(88), KREM)
    o, dil = OYUN[kod]
    yaz(d, (66, u + 56), o + (f" · {dil}" if dil else "") + (" · son 7 gün" if gun == 7 else " · düne göre"), font(34, "yazi"), GRI)
    n = len(L); y0 = u + 106
    adim = min(236, ((1580 if hikaye else H - 150) - y0) // n)
    for i, (k, r, p, eski) in enumerate(L):
        y = y0 + i * adim
        if i:
            d.line([(64, y - 8), (W - 64, y - 8)], fill=(52, 64, 118), width=2)
        ch = adim - 34
        kart_koy(im, r, (64, y + 8, 64 + int(ch * .72), y + 8 + ch))
        x = 64 + int(ch * .72) + 36; orta = y + 8 + ch // 2
        sag = font(64); pw = gen(yzd(p), sag)
        en = W - 64 - pw - 30 - x
        yaz(d, (x, orta - 22), kisalt(k["ad"], font(42), en), font(42), KREM)
        yaz(d, (x, orta + 18), kisalt(f"{k['set']} · {k['no']}", font(27, "yazi"), en), font(27, "yazi"), GRI)
        yaz(d, (x, orta + 66), tl(k["tl"]), font(38, "kalin"), SARI)
        yaz(d, (x + gen(tl(k["tl"]), font(38, "kalin")) + 18, orta + 66), "önce " + tl(eski), font(26, "yazi"), GRI)
        yaz(d, (W - 64, orta + 22), yzd(p), sag, YESIL, "r")
    alt_bant(im, d, W, 1690 if hikaye else H - 62, NOT)
    return im


def tahmin(k, r, kod, secenek, cevap):
    W, H = STORY
    im = zemin(W, H); d = ImageDraw.Draw(im, "RGBA")
    yaz(d, (W / 2, 330), "Bu kart kaç TL?", font(112), KREM, "m")
    f = font(40, "kalin")
    yaz(d, (W / 2, 400), kisalt(f"{k['ad']} · {k['set']}", f, 940), f, GRI, "m")
    kart_koy(im, r, (240, 450, 840, 1250), 2)
    if cevap:
        etiket(im, (W / 2, 1400), "cevap", tl(k["tl"]), 118, -4)
        yaz(d, (W / 2, 1576), "Seninkiler kaç TL? Ücretsiz bak.", font(42, "kalin"), KREM, "m")
    else:   # Instagram "Test" çıkartması da bu alana oturur
        for i, s in enumerate(secenek):
            x0 = 64 + i * 324
            d.rounded_rectangle([x0, 1370, x0 + 304, 1486], 24, fill=KREM)
            yaz(d, (x0 + 152, 1444), tl(s), font(44 if s < 100000 else 38), KOYU, "m")
        yaz(d, (W / 2, 1576), "Cevap bir sonraki hikayede", font(40, "kalin"), GRI, "m")
    alt_bant(im, d, W, 1690, NOT if cevap else [])
    return im


# ücretli reklam: hiçbir oyunun kart resmi, adı ya da logosu yok (reklam reddi ve marka şikâyeti riskini azaltır)
REKLAM = [
    dict(b="Kartların kaç TL ediyor?", a="Adını yaz, güncel piyasa fiyatını gör.", c="Ücretsiz bak",
         m="Çekmecedeki kartların kaç TL ettiğini biliyor musun? KartBorsa'da kartının adını yaz, güncel piyasa fiyatını TL olarak gör. Üye olmadan, ücretsiz.", h="Kartın kaç TL? Hemen bak", t="Güncel fiyat, TL olarak"),
    dict(b="Kameranı tut, kartı tanısın.", a="Adı, seti ve fiyatı ekranda.", c="Kartını tara",
         m="Kartı tanımıyor musun? Telefonunun kamerasını kartına tut; KartBorsa adını, setini ve güncel piyasa fiyatını göstersin. Uygulama indirmene gerek yok.", h="Kartını kamerayla tara", t="Uygulama indirmeden"),
    dict(b="Koleksiyonunun toplam değeri kaç TL?", a="Kartlarını ekle, toplamı her gün gör.", c="Ücretsiz başla",
         m="Kartlarını KartBorsa'ya ekle, koleksiyonunun toplam değerini ve günlük değişimini tek ekranda gör. Ücretsiz hesap açman yeterli.", h="Koleksiyonunun değerini gör", t="Her gün güncellenir"),
    dict(b="Fazla kartlarını sat.", a="İlanını aç, alıcı sana yazsın.", c="İlan ver",
         m="Çift çıkan kartların çekmecede durmasın. KartBorsa'da ilanını ücretsiz aç, piyasa fiyatını görerek fiyatını belirle; alıcı sana doğrudan ulaşsın.", h="Fazla kartlarını sat", t="İlan açmak ücretsiz"),
    dict(b="Eksik kartını ara, setini tamamla.", a="Hangi kartın eksik, tek bakışta gör.", c="Setine bak",
         m="Setinde hangi kartlar eksik? KartBorsa'da elindekileri işaretle, eksiklerini ve güncel fiyatlarını tek listede gör.", h="Setini tamamla", t="Eksiklerini tek listede gör"),
]


def reklam(R, hikaye):
    W, H = STORY if hikaye else POST
    im = Image.new("RGBA", (W, H), SARI + (255,)); d = ImageDraw.Draw(im, "RGBA")
    for x in range(-1, 4):
        for y in range(-1, 6):
            d.rounded_rectangle([x * 350 + 25, y * 480 + 40, x * 350 + 355, y * 480 + 500], 26, outline=(250, 196, 50), width=3)
    f = font(124); u = 400 if hikaye else 190
    L = sar(R["b"], f, W - 128, 4)
    for i, s in enumerate(L):
        yaz(d, (64, u + i * 124), s, f, KOYU)
    y = u + len(L) * 124 - 20
    for i, s in enumerate(sar(R["a"], font(46, "kalin"), W - 128, 2)):
        yaz(d, (66, y + i * 58), s, font(46, "kalin"), (74, 58, 14))
    taban = 1640 if hikaye else H
    # Borsi lacivert bandın üstünde durur
    d.rectangle([0, taban - 210, W, H], fill=LACI)
    boy = 620 if hikaye else 500
    borsi(im, (W - boy / 2 - 10, taban - 210 - boy / 2 + 46), boy)
    yaz(d, (64, taban - 84), "kartborsa.com", font(64), SARI)
    f2 = font(48); w = gen(R["c"], f2) + 84; by = taban - 330
    d.rounded_rectangle([64, by - 66, 64 + w, by + 34], 50, fill=KOYU)
    yaz(d, (64 + w / 2, by), R["c"], f2, SARI, "m")
    return im


# ---------- metinler ----------
ETIKETLER = {
    "en": "#pokemon #pokemonkart #pokemontcg #pokemonturkiye #kartkoleksiyonu",
    "ja": "#pokemon #pokemonkart #japonpokemonkart #pokemonturkiye #kartkoleksiyonu",
    "cp": "#cyberpunktcg #cyberpunk #kartoyunu #tcgturkiye #kartkoleksiyonu",
    "mg": "#magicthegathering #mtg #mtgturkiye #kartoyunu #kartkoleksiyonu",
}


def main():
    global KLASOR
    KLASOR = os.path.join(CIKTI, BUGUN.isoformat())
    os.makedirs(KLASOR, exist_ok=True)
    yol = os.path.join(CIKTI, "liste.json")
    liste = json.load(open(yol, encoding="utf-8")) if os.path.exists(yol) else []
    liste = [x for x in liste if x["tarih"] != BUGUN.isoformat()]
    onceki = {i for x in liste for i in x.get("kartlar", [])}
    zar = random.Random(BUGUN.isoformat())
    ana = ANA_OYUN[BUGUN.weekday()]
    gun = 7 if BUGUN.weekday() == 0 else 1      # pazartesi haftanın özeti
    img, kullan, veri = {}, [], {}

    def resim(k):
        if k["id"] not in img:
            img[k["id"]] = kart_resmi(k["img"])
        return img[k["id"]]

    for kod in OYUN:
        try:
            veri[kod] = seriler(kod)
            print(kod, "güvenilir fiyat serisi:", len(veri[kod]))
        except Exception as ex:
            print(kod, "atlandı:", ex)
    if not veri.get(ana):
        ana = "en"

    # yükselenler (dört oyun)
    yuk = {}
    for kod, S in veri.items():
        A = []
        for k in S:
            g = degisim(k, gun)
            if g and 250 <= g[1] and k["tl"] <= 150000 and 3 <= g[0] <= 60:
                A.append((k, g[0], g[1]))
        A.sort(key=lambda a: -a[1])
        L, adlar = [], set()
        for k, p, eski in A:
            if len(L) == 5:
                break
            if k["ad"] in adlar or not resim(k):
                continue
            adlar.add(k["ad"]); L.append((k, resim(k), p, eski))
        if len(L) >= 3:
            yuk[kod] = L
        print(kod, "yükselen:", [(k["id"], round(p, 1)) for k, r, p, e in L])

    # günün kartı ve tahmin kartı
    def sec(S, alt, ust, haric):
        A = [k for k in S if alt <= k["tl"] <= ust and k["id"] not in onceki and k["id"] not in haric]
        if ana in ("en", "ja"):
            A = [k for k in A if any(re.search(r"\b" + re.escape(b) + r"\b", k["ad"]) for b in BILINEN)] or A
        def duzgun(k):   # tek günde sıçrayıp duran değil, gerçekten hareket eden kart
            v = [x[1] for x in k["seri"]]
            g = degisim(k, 7)
            return len(set(v)) >= 4 and max(max(a, b) / min(a, b) for a, b in zip(v, v[1:])) <= 1.15 and g and -12 <= g[0] <= 40
        A = [k for k in A if duzgun(k)] or A
        def puan(k):
            g = degisim(k, 7)
            return min(12, abs(g[0]) if g else 0) + zar.random() * 14
        for k in sorted(sorted(A, key=lambda k: k["id"]), key=puan, reverse=True)[:12]:
            if resim(k):
                return k
    gk = sec(veri[ana], 1500, 60000, set())
    tk = sec(veri[ana], 800, 30000, {gk["id"]} if gk else set())

    P = []
    et = ETIKETLER[ana]
    oyunad = OYUN[ana][0] + (f" ({OYUN[ana][1]})" if OYUN[ana][1] else "")
    if gk:
        kullan.append(gk["id"])
        g7 = degisim(gk, 7)
        hareket = f" Son 7 günde {yzd(g7[0])}." if g7 and abs(g7[0]) >= 1 else ""
        dosya = [kaydet(gunun_karti(gk, resim(gk), ana, h), "gunun-karti" + ("-hikaye" if h else "") + ".jpg") for h in (False, True)]
        P.append(dict(tur="gunun", ad="Günün kartı", saat="12:30", yer="Instagram gönderi + hikaye", gonderi=dosya[0], hikaye=dosya[1], kart=gk["id"],
                      metin=f"Günün kartı: {gk['ad']} ({gk['set']} · {gk['no']})\n\nPiyasa fiyatı bugün {tl(gk['tl'])}.{hareket}\n\nBu kart sende var mı? Yorumlara yaz 👇\nKendi kartlarının fiyatına ücretsiz bak: kartborsa.com\n\nFiyat: TCGplayer, {tarih(BUGUN)}\n\n{et}"))
    if yuk.get(ana):
        L = yuk[ana]
        dosya = [kaydet(yukselenler(L, ana, h, gun), f"{ana}-yukselen" + ("-hikaye" if h else "") + ".jpg") for h in (False, True)]
        satir = "\n".join(f"{i + 1}. {k['ad']} ({k['set']}): {tl(k['tl'])}, {yzd(p)}" for i, (k, r, p, e) in enumerate(L))
        P.append(dict(tur="yukselen", ad="Haftanın yükselenleri" if gun == 7 else "Bugün yükselenler", saat="19:00", yer="Instagram gönderi + hikaye, TikTok fotoğraf", gonderi=dosya[0], hikaye=dosya[1],
                      metin=f"{oyunad}: {'son 7 günde' if gun == 7 else 'bugün'} fiyatı en çok yükselenler 📈\n\n{satir}\n\nHangisi sende var?\nTüm liste: kartborsa.com\n\nFiyatlar: TCGplayer, {tarih(BUGUN)}\n\n{et}"))
    if tk:
        kullan.append(tk["id"])
        kat = zar.choice([(.45, 1.9), (.3, .58), (1.8, 3.1)])     # doğru cevap ortada, altta ya da üstte olabilir
        s = sorted([tk["tl"]] + [int(tk["tl"] * c * zar.uniform(.94, 1.06)) for c in kat])
        dosya = [kaydet(tahmin(tk, resim(tk), ana, s, c), "tahmin-" + ("cevap" if c else "soru") + ".jpg") for c in (False, True)]
        P.append(dict(tur="tahmin", ad="Bu kart kaç TL?", saat="21:00", yer="Instagram hikaye (önce soru, sonra cevap)", gonderi=dosya[0], hikaye=dosya[1], ikili=1, kart=tk["id"],
                      metin=f"Bu kart sence kaç TL? 🤔\n{tl(s[0])} mi, {tl(s[1])} mi, {tl(s[2])} mi?\n\nCevap bir sonraki hikayede 👀\nkartborsa.com"))

    R = REKLAM[BUGUN.toordinal() % len(REKLAM)]
    dosya = [kaydet(reklam(R, h), "reklam" + ("-hikaye" if h else "") + ".jpg") for h in (False, True)]
    ucretli = dict(gonderi=dosya[0], hikaye=dosya[1], metin=R["m"], baslik=R["h"], aciklama=R["t"], dugme="Daha fazla bilgi al", adres="https://www.kartborsa.com/")

    diger = []
    for kod in OYUN:
        if kod != ana and yuk.get(kod):
            diger.append(dict(kod=kod, ad=OYUN[kod][0] + (f" ({OYUN[kod][1]})" if OYUN[kod][1] else ""), gonderi=kaydet(yukselenler(yuk[kod], kod, False, gun), f"{kod}-yukselen.jpg"),
                              metin=OYUN[kod][0] + (f" ({OYUN[kod][1]})" if OYUN[kod][1] else "") + f": {'son 7 günde' if gun == 7 else 'bugün'} en çok yükselenler 📈\n\n" + "\n".join(f"{i + 1}. {k['ad']} ({k['set']}): {tl(k['tl'])}, {yzd(p)}" for i, (k, r, p, e) in enumerate(yuk[kod])) + f"\n\nTüm liste: kartborsa.com\nFiyatlar: TCGplayer, {tarih(BUGUN)}\n\n{ETIKETLER[kod]}"))

    liste.insert(0, dict(tarih=BUGUN.isoformat(), veri=KUR_GUN, ad=f"{tarih(BUGUN)} {GUNLER[BUGUN.weekday()]}", oyun=ana, paylasim=P, ucretli=ucretli, diger=diger, kartlar=kullan))
    liste.sort(key=lambda x: x["tarih"], reverse=True)
    for x in liste[GUN_SAKLA:]:
        shutil.rmtree(os.path.join(CIKTI, x["tarih"]), ignore_errors=True)
    json.dump(liste[:GUN_SAKLA], open(yol, "w", encoding="utf-8"), ensure_ascii=False)
    print("hazır:", BUGUN, ana, "·", len(P), "paylaşım,", len(diger), "diğer oyun,", len(os.listdir(KLASOR)), "görsel")


main()
