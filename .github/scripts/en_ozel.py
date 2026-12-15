#!/usr/bin/env python3
"""KartBorsa: TCGplayer'ın özel İngilizce Pokémon koleksiyonları (Trainer Kit, damgalı yeniden basım, eski promo, turnuva desteleri…).

Kaynak: tcgcsv.com (TCGplayer'ın günlük ürün ve fiyat dökümü), kategori 3. Arda 13 Aralık 2026'da dört grubu da onayladı.
Katalog ayrı dosyadadır (cards_oz.json); site ana katalogdan SONRA arka planda yükler, böylece açılış yavaşlamaz ve
aramalarda önce asıl kartlar çıkar.

Kullanım: python3 en_ozel.py <veri_klasörü> <site klasörü (_site)> <İngilizce cards.json (tam)>
  yazar : <veri>/ozel/katalog.json (tam katalog), <veri>/set/tp-*.json, <veri>/ozet.json (fiyat özeti)
          <site>/cards_oz.json (kısa katalog), <site>/detay/tp-*.json, <site>/fiyat/...
Kart kimliği: tp-<TCGplayer grup no>-<TCGplayer ürün no> (değişmez; ilan ve koleksiyonlar buna bağlı).
              Dünya Şampiyonası desteleri yıllara ayrılır: tp-2282y2004-<ürün no>

Kurallar (yalnız kaynakta olan bilgi):
  - Resmi olmayan ürün eklenmez; TCGplayer resmi koyduğu gün kendiliğinden gelir.
  - Enerji kartları eklenmez (sitede enerji kartları gösterilmiyor).
  - Kart, sitedeki asıl kartla ad + numara + set toplamı + HP birebir tutuyorsa saldırı/çizer bilgisi asıl karttan gelir;
    tutmuyorsa TCGplayer'ın kendi metni kullanılır.
  - Set tarihi yalnız TCGplayer'da gerçek çıkış tarihi olan setlerde yazılır.
"""
import datetime, html, json, os, re, shutil, sys, time, unicodedata, urllib.request

VERI, SITE, EN = sys.argv[1], sys.argv[2], sys.argv[3]
SIMDI = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3)))
TODAY = SIMDI.strftime("%Y-%m-%d")
BASE = "https://tcgcsv.com/tcgplayer/3"
UA = {"User-Agent": "KartBorsa-katalog/1.0 (kartborsa.com)"}
RESIM = "https://tcgplayer-cdn.tcgplayer.com/product/"
SCRY = "https://images.scrydex.com/pokemon/"
KLASOR = f"{VERI}/ozel"
TAM = f"{KLASOR}/katalog.json"
SURUM = 1          # katalog biçimi değişince artır (aynı gün de yeniden indirilir)
KEEP_DAYS, ESKI_GUN = 730, 14
ALT = {"Normal": "normal", "Holofoil": "holofoil", "Reverse Holofoil": "reverseHolofoil",
       "1st Edition Holofoil": "1stEditionHolofoil", "1st Edition": "1stEditionNormal",
       "1st Edition Normal": "1stEditionNormal", "Unlimited": "unlimited", "Unlimited Holofoil": "unlimitedHolofoil"}
SIRA = ["holofoil", "normal", "reverseHolofoil", "unlimitedHolofoil", "unlimited", "1stEditionHolofoil", "1stEditionNormal"]

KIT, DAMGA, PROMO, WCD, GRUP = ("Trainer Kit'ler", "Özel baskılar (damgalı yeniden basımlar)", "Özel promo koleksiyonları",
                                "Dünya Şampiyonası desteleri", "Jumbo, lig ve deste özel kartları")
# (TCGplayer grup no, sitedeki ad, seri, çıkış tarihi — kaynakta gerçek tarih yoksa boş). Sıra: sitede eskiden yeniye.
GRUPLAR = [
    (2374, "Miscellaneous Cards", GRUP, ""),
    (1840, "Deck Exclusives", GRUP, ""),
    (1539, "League & Championship Cards", GRUP, ""),
    (1528, "Jumbo Cards", GRUP, ""),
    (2282, "World Championship Decks", WCD, ""),
    (2289, "Blister Exclusives", PROMO, ""),
    (2776, "First Partner Pack", PROMO, ""),
    (1938, "Alternate Art Promos", PROMO, ""),
    (2332, "Professor Program Promos", PROMO, ""),
    (2205, "Pikachu World Collection Promos", PROMO, "2000/09/12"),
    (2214, "Kids WB Promos", PROMO, "2004/07/02"),
    (2175, "Burger King Promos", PROMO, "2008/07/07"),
    (2155, "Countdown Calendar Promos", PROMO, "2008/10/01"),
    (24864, "Southeast Asia Exclusives", PROMO, "2023/08/05"),
    (1663, "Base Set (Shadowless)", DAMGA, "1999/01/09"),
    (1853, "EX Battle Stadium", DAMGA, "2004/10/18"),
    (2686, "Battle Academy", DAMGA, "2020/07/31"),
    (3051, "Battle Academy 2022", DAMGA, "2022/04/01"),
    (3179, "Trick or Trade 2022", DAMGA, "2022/09/01"),
    (22880, "Prize Pack Series", DAMGA, "2022/11/30"),
    (23266, "Trick or Trade 2023", DAMGA, "2023/09/01"),
    (23323, "Trading Card Game Classic", DAMGA, "2023/11/17"),
    (23520, "Battle Academy 2024", DAMGA, "2024/06/21"),
    (23561, "Trick or Trade 2024", DAMGA, "2024/08/30"),
    (1541, "DP Trainer Kit: Manaphy & Lucario", KIT, "2007/09/03"),
    (1540, "HGSS Trainer Kit: Gyarados & Raichu", KIT, "2010/05/12"),
    (1538, "BW Trainer Kit: Excadrill & Zoroark", KIT, "2011/09/05"),
    (1532, "XY Trainer Kit: Sylveon & Noivern", KIT, "2014/03/12"),
    (1533, "XY Trainer Kit: Bisharp & Wigglytuff", KIT, "2014/11/14"),
    (1536, "XY Trainer Kit: Latias & Latios", KIT, "2015/04/29"),
    (1796, "XY Trainer Kit: Pikachu Libre & Suicune", KIT, "2016/04/27"),
    (2069, "SM Trainer Kit: Lycanroc & Alolan Raichu", KIT, "2017/04/21"),
    (2208, "SM Trainer Kit: Alolan Sandslash & Alolan Ninetales", KIT, "2018/04/06"),
]


def _resimler():
    """TCGplayer'da resmi olmayan Trainer Kit kartları → Scrydex resmi. Ad + numara TCGdex'in yarım deste listesiyle
    birebir eşleşti, 96 resmin hepsi gözle de kontrol edildi (15 Aralık 2026)."""
    m = {}
    for kit, s in {
        "tk7b": "98147:1 98159:4 98160:11 98161:12 98162:13 98163:14 98164:15 98165:16 98166:17 98167:19 98169:21 98170:23 "
                "98171:25 98172:29 98173:26 98174:27 98175:28 98176:30",
        "tk7a": "98177:1 98178:2 98190:4 98191:11 98192:12 98193:13 98194:14 98195:16 98196:15 98197:20 98198:18 98199:19 "
                "98200:23 98202:25 98203:26 98204:28 98205:29 98206:30",
        "tk8b": "98329:4 98330:6 98331:7 98332:11 98333:12 98334:13 98335:14 98336:16 98337:18 98339:21 98340:23 98341:24 "
                "98342:25 98343:26 98344:27 98400:15",
        "tk8a": "98347:1 98348:27 98349:4 98350:25 98363:11 98364:28 98365:12 98366:26 98367:13 98369:14 98370:22 98371:15 "
                "98372:23 98373:19 98374:24 98376:21",
        "tk10a": "152816:1 152830:4 152831:11 152832:12 152833:13 152836:15 152837:16 152839:18 152840:19 152841:23 "
                 "152846:21 152847:25 152848:22 152849:27",
        "tk10b": "152842:19 152843:23 152844:21 152845:25 152862:4 152863:6 152864:11 152865:13 152869:29 152870:15 "
                 "152871:16 152872:17 152874:18 152877:26",
    }.items():
        for x in s.split():
            p, no = x.split(":")
            m[int(p)] = f"{SCRY}{kit}-{no}/small"
    return m


EK_RESIM = _resimler()
NADIR = {"Holo Rare": "Rare Holo", "Rare Ace": "Rare ACE", "Prism Rare": "Rare Prism Star", "Unconfirmed": "", "None": ""}
TIPLER = ["Grass", "Fire", "Water", "Lightning", "Psychic", "Fighting", "Darkness", "Metal", "Fairy", "Dragon", "Colorless"]
TIP_DUZ = {"Dark": "Darkness", "Lighnting": "Lightning"}
EVRE = {"1": "Stage 1", "2": "Stage 2", "Mega Evolution": "Mega", "MEGA": "Mega", "BREAK Evolution": "BREAK", "Legend": "LEGEND",
        "Level Up": "Level-Up"}
EVRELER = {"Basic", "Stage 1", "Stage 2", "Mega", "BREAK", "LEGEND", "Level-Up", "VMAX", "VSTAR", "V-UNION", "Restored"}


def fetch(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return json.loads(r.read())
        except Exception:
            if i == tries - 1:
                raise
            time.sleep(8 * (i + 1))


def load(p, d):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return d


def dump(v, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(v, f, separators=(",", ":"), ensure_ascii=False)


def r2(x):
    return None if x is None else round(float(x), 2)


def ext(p):
    return {x.get("name"): str(x.get("value") or "").strip() for x in p.get("extendedData") or []}


def metin(s):
    s = re.sub(r"(?:\r?\n)?\s*<br\s*/?>\s*", "\n", s or "", flags=re.I)
    s = html.unescape(re.sub(r"<[^>]+>", "", s))
    return re.sub(r"\s*\n\s*", "\n", s).strip()


def nn(s):
    s = unicodedata.normalize("NFKD", str(s).replace("♀", " F").replace("♂", " M"))
    return re.sub(r"[^a-z0-9]", "", "".join(ch for ch in s if not unicodedata.combining(ch)).lower())


def duz_no(s):
    """"017/147" → "17/147", "SM05" ve "RC5/RC32" gibi harfli numaralar aynen."""
    return "/".join(re.sub(r"^0+(?=\d)", "", x.strip()) for x in str(s).split("/"))


NO_EK = re.compile(r"\s+-\s+(?:[A-Z]{1,5}\s?)?\d+[a-z]?(?:/[A-Z]{0,5}\d+)?(?=\s*(?:[(\[]|$))")


def ad_duz(ad, no, kit):
    """Addaki numara tekrarını atar; baskıyı ayıran ekler ("(League Promo)", "[Staff]") kalır."""
    ad = NO_EK.sub("", html.unescape(ad)).strip()
    ilk, _, top = no.partition("/")
    if ilk and top:
        ad = re.sub(rf"\s+0*{re.escape(ilk)}/0*{re.escape(top)}(?=\s*(?:[(\[]|$))", "", ad)   # "Shelmet 11/101 (…)"
    if ilk:
        ad = re.sub(rf"\s+-0*{re.escape(ilk)}(?=\s*(?:[(\[]|$))", "", ad)                    # "Charizard ex -196"
    if kit and ilk:
        ad = re.sub(rf"\s*\(#?0*{re.escape(ilk)}\)", "", ad)                 # "Eevee (13)"
        ad = re.sub(rf"\(#0*{re.escape(ilk)}(?:\s*[-,]\s*|\s+)", "(", ad)     # "(#17 Non-Holo)", "(#25 - Bisharp)"
    return re.sub(r"\s{2,}", " ", ad).strip()


def ad_kok(ad):
    for _ in range(5):
        ad = re.sub(r"\s*(?:\([^()]*\)|\[[^\[\]]*\])\s*$", "", ad)
    return ad


def maliyet(s):
    """"[2W]" → "WCC" (sitedeki sıra: renkli enerjiler, sonra renksizler); okunamazsa boş."""
    renk, bos = "", 0
    for b in re.findall(r"\[([^\]]*)\]", s):
        m = re.fullmatch(r"(\d*)([A-Z]*)\+?", b.strip())
        if not m or re.search(r"[^GRWLPFDMYNC]", m.group(2)):
            return ""
        bos += int(m.group(1) or 0) + m.group(2).count("C")
        renk += m.group(2).replace("C", "")
    return renk + "C" * min(bos, 9)


def yetenek(s):
    """"Ability — Ad\\nmetin" → ([[ad, metin]], kalan kural metni)"""
    m = re.match(r"(?:Ability|Pok[eé]mon Power|Pok[eé]-Power|Pok[eé]-Body)\s*[—–:-]+\s*([^\n]{1,60})\n([^\n]+)\n?", s)
    return ([[m.group(1).strip(), m.group(2).strip()]], s[m.end():].strip()) if m else ([], s)


def saldirilar(e):
    out = []
    for k in ("Attack 1", "Attack 2", "Attack 3", "Attack 4"):
        t = metin(e.get(k))
        if not t:
            continue
        bas, _, yazi = t.partition("\n")
        m = re.match(r"((?:\s*\[[^\]]*\])*)\s*(.*)$", bas)
        ad, hasar = m.group(2).strip(), ""
        h = re.match(r"(.*?)\s*\((\d+\s*[x×+\-]?)\)\s*(.*)$", ad)
        if h:   # "Jet Wing (150) metin…" biçiminde metin aynı satırda da olabiliyor
            ad, hasar = h.group(1).strip(), h.group(2).replace("x", "×").replace(" ", "")
            yazi = (h.group(3) + "\n" + yazi).strip()
        if ad:
            out.append([ad, maliyet(m.group(1)), hasar, yazi.strip()])
    return out


# ---- asıl kartlar (ad + numara → kart) ----
en = load(EN, {"sets": [], "cards": []})
asil = {}
for c in en["cards"]:
    asil.setdefault((nn(c[0]), duz_no(c[2]).upper()), []).append(c)


def asil_bul(ad, no, hp):
    bas, _, top = no.partition("/")
    aday = asil.get((nn(ad_kok(ad)), bas.upper()), [])
    if hp:
        aday = [c for c in aday if not c[6] or str(c[6]) == hp]
    if top:
        aday = [c for c in aday if str(en["sets"][c[1]][4]) == top]
    elif bas.isdigit() and not hp:
        return None
    return aday[0] if len(aday) == 1 and aday[0][9] != 0 else None


def kart_yap(p, e, sid, no, ad):
    """Site kart dizisi (cards.json ile aynı 15 alan; 1. alan sonra doldurulur)."""
    tur, hp = e.get("Card Type", ""), re.sub(r"\D", "", e.get("HP", ""))
    img = f"{RESIM}{p['productId']}_in_1000x1000.jpg" if p.get("imageCount") else EK_RESIM.get(p["productId"], "")
    nad = NADIR.get(e.get("Rarity", ""), e.get("Rarity", ""))
    o = asil_bul(ad, no, hp)
    cid = f"{sid}-{p['productId']}"
    if o:
        return [ad, 0, no, nad] + [o[4], o[5], o[6], o[7], o[8], o[9] or [], o[10] or [], o[11] or "", o[12] or ""] + [img, cid]
    tipler = [TIP_DUZ.get(x, x) for x in re.split(r"[\s/]+", tur)]
    pokemon = bool(hp) or (tur and all(x in TIPLER for x in tipler))
    if pokemon:
        ev = EVRE.get(e.get("Stage", ""), e.get("Stage", ""))
        yet, kural = yetenek(metin(e.get("CardText")))
        return [ad, 0, no, nad, "Pokémon", ev if ev in EVRELER else "", hp, "/".join(x for x in tipler if x in TIPLER), "",
                saldirilar(e), yet, kural, "", img, cid]
    alt = re.sub(r"^Trainer\s*[-—–]?\s*", "", tur).replace("Pokemon Tool", "Pokémon Tool").strip()
    alt = {"Tool": "Pokémon Tool", "Support": "Supporter"}.get(alt, alt)
    return [ad, 0, no, nad, "Trainer" if tur else "", alt, "", "", "", [], [], metin(e.get("CardText")), "", img, cid]


def grup_al(gid, ad, seri, tarih):
    """→ ([[set, kartlar]…], {kart kimliği: [fiyatlar, adres]}, resimsiz sayısı)"""
    urun = fetch(f"{BASE}/{gid}/products")["results"]
    time.sleep(0.4)
    fyt = {}
    for x in fetch(f"{BASE}/{gid}/prices")["results"]:
        v = ALT.get(x.get("subTypeName"))
        if v:
            fyt.setdefault(x["productId"], {})[v] = [r2(x.get("lowPrice")), r2(x.get("midPrice")), r2(x.get("highPrice")), r2(x.get("marketPrice"))]
    gr, fiyat, resimsiz = {}, {}, 0
    for p in urun:
        e = ext(p)
        no = duz_no(e.get("Number", ""))
        if not no or no == "N/A" and not e.get("HP"):
            continue
        tur = e.get("Card Type", "")
        if "Energy" in tur or (not e.get("HP") and not tur and re.search(r"\bEnergy\b", p["name"])):
            continue
        if not p.get("imageCount") and p["productId"] not in EK_RESIM:
            resimsiz += 1
            continue
        isim, sid, sad, st = p["name"], f"tp-{gid}", ad, tarih
        if gid == 2282:
            y = re.search(r"\s+-\s+((?:19|20)\d\d)\b", isim)
            if not y:
                continue   # yılı yazmayan ürün hangi desteye ait bilinemez
            isim = isim[:y.start()] + isim[y.end():]
            sid, sad, st = f"tp-{gid}y{y.group(1)}", f"World Championship Decks {y.group(1)}", y.group(1)
        if no == "N/A":
            no = ""
        k = kart_yap(p, e, sid, no, ad_duz(isim, no, seri == KIT))
        if k[4] == "Energy":
            continue
        gr.setdefault(sid, [[sid, sad, seri, st, 0, "", "", "oz"], []])[1].append(k)
        fiyat[k[14]] = [fyt.get(p["productId"], {}), p.get("url") or f"https://www.tcgplayer.com/product/{p['productId']}"]
    for s, ks in gr.values():
        top = {k[2].partition("/")[2] for k in ks}
        if len(top) == 1 and top != {""} and next(iter(top)).isdigit():   # hepsi aynı setten: "5/30" → no 5, toplam 30
            s[4] = int(next(iter(top)))
            for k in ks:
                k[2] = k[2].partition("/")[0]
        ks.sort(key=lambda k: (int((re.search(r"\d+", k[2]) or [0])[0]), k[2], k[0], k[14]))
    return [gr[x] for x in sorted(gr)], fiyat, resimsiz


# ---- katalog ----
eski = load(TAM, None) or {}
eski_set = {}
for s in eski.get("sets", []):
    eski_set[s[0]] = [s, []]
for c in eski.get("cards", []):
    eski_set[eski["sets"][c[1]][0]][1].append(c)
taze = eski.get("built") == TODAY and eski.get("v") == SURUM and not eski.get("hata")
fiyat, hatali, resimsiz, gruplar = {}, [], 0, []
if taze:
    print("Katalog ve fiyatlar bugün alınmış; tcgcsv.com'a yeniden gidilmiyor", flush=True)
    kat = eski
else:
    for gid, ad, seri, tarih in GRUPLAR:
        try:
            g, f, n = grup_al(gid, ad, seri, tarih)
            gruplar += g
            fiyat.update(f)
            resimsiz += n
            print(f"{gid} {ad}: {sum(len(k) for _, k in g)} kart (resimsiz atlanan {n})", flush=True)
        except Exception as h:
            hatali.append(gid)
            yedek = [v for k, v in eski_set.items() if re.fullmatch(rf"tp-{gid}(y\d+)?", k)]
            gruplar += yedek
            print(f"UYARI {gid} {ad}: alınamadı ({h}); kayıtlı katalogdan {sum(len(k) for _, k in yedek)} kart", flush=True)
        time.sleep(0.4)
    kat = {"v": SURUM, "built": TODAY, "hata": hatali, "sets": [], "cards": []}
    for s, ks in gruplar:
        if not ks:
            continue
        for k in ks:
            k[1] = len(kat["sets"])
            kat["cards"].append(k)
        kat["sets"].append(s)
    if not kat["cards"]:
        raise SystemExit("Özel koleksiyonlar alınamadı ve kayıtlı katalog yok")
    dump(kat, TAM)
print(f"Özel koleksiyonlar: {len(kat['sets'])} set, {len(kat['cards'])} kart; resimsiz atlanan {resimsiz}", flush=True)

# ---- fiyatlar ----
ozet = load(f"{VERI}/ozet.json", {"u": TODAY, "c": {}})
sinir = (SIMDI - datetime.timedelta(days=ESKI_GUN)).strftime("%Y-%m-%d")
n_fiyat = 0
grk = {}
for c in kat["cards"]:
    grk.setdefault(c[14].rsplit("-", 1)[0], []).append(c)
for sid, ks in grk.items():
    yol = f"{VERI}/set/{sid}.json"
    eski_f = load(yol, {"c": {}})["c"]
    yeni = {}
    for c in ks:
        cid = c[14]
        rec = eski_f.get(cid)
        t, url = fiyat.get(cid, [{}, ""])
        v = next((x for x in SIRA if x in t and (t[x][3] or t[x][1])), None)
        if v:
            h = [x for x in (rec or {}).get("h", []) if x[0] != TODAY] + [[TODAY, t[v][3] or t[v][1], None]]
            rec = {"h": h[-KEEP_DAYS:], "t": t, "v": v, "tu": TODAY.replace("-", "/"), "tc": 1, "url": url}
        if not rec:
            continue
        yeni[cid] = rec
        h = rec["h"]
        if h and h[-1][0] >= sinir:      # bugün fiyat gelmediyse son bilinen fiyat en çok 14 gün gösterilir
            once = h[-2] if len(h) > 1 else [None, None, None]
            ozet["c"][cid] = [h[-1][1], None, None, None, once[1], once[2], once[0]]
            n_fiyat += 1
    dump({"u": TODAY if fiyat else load(yol, {}).get("u", TODAY), "c": yeni}, yol)
dump(ozet, f"{VERI}/ozet.json")
print(f"Fiyatlı: {n_fiyat}; fiyatı olmayan: {len(kat['cards']) - n_fiyat}", flush=True)

# ---- site dosyaları ----
os.makedirs(f"{SITE}/fiyat/set", exist_ok=True)
shutil.copy(f"{VERI}/ozet.json", f"{SITE}/fiyat/ozet.json")
kisa = []
for c in kat["cards"]:
    k = list(c)
    k[9] = k[10] = k[11] = 0
    for i, on in enumerate((RESIM, SCRY)):
        if k[13].startswith(on):
            k[13] = f"~{i}" + k[13][len(on):]
    kisa.append(k)
for sid, ks in grk.items():
    shutil.copy(f"{VERI}/set/{sid}.json", f"{SITE}/fiyat/set/{sid}.json")
    dump({c[14]: [c[9], c[10], c[11]] for c in ks}, f"{SITE}/detay/{sid}.json")
dump({"v": SURUM, "built": kat["built"], "lite": 1, "pfx": [RESIM, SCRY], "sets": kat["sets"], "cards": kisa}, f"{SITE}/cards_oz.json")
