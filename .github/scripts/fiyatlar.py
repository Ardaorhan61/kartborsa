"""Her kartın güncel piyasa fiyatlarını çeker ve geçmişe ekler.

Kaynaklar:
  1) Pokémon TCG API (api.pokemontcg.io) — eski/normal setler
  2) TCGdex (api.tcgdex.net) — Pokémon TCG API'de henüz olmayan yeni setler
     (TCGdex de TCGplayer + Cardmarket fiyatlarını verir)

Kullanım: python3 fiyatlar.py <veri_klasörü> <cards.json>
Çıktı (veri_klasörü içinde):
  kur.json          → USD/EUR → TRY kurları ve geçmişi
  ozet.json         → tüm kartların bugünkü özet fiyatları (Piyasa tablosu için)
  set/<setId>.json  → setteki her kartın ayrıntılı fiyatları ve günlük geçmişi
"""
import json, os, re, sys, time, datetime, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

OUT = sys.argv[1]
os.makedirs(f"{OUT}/set", exist_ok=True)
TODAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3))).strftime("%Y-%m-%d")
KEEP_DAYS = 730
API = "https://api.pokemontcg.io/v2/cards"
TCGDEX = "https://api.tcgdex.net/v2/en"
HEADERS = {"User-Agent": "KartBorsa-fiyat/1.0"}
if os.environ.get("POKEMONTCG_API_KEY"):
    HEADERS["X-Api-Key"] = os.environ["POKEMONTCG_API_KEY"]
VARIANT_ORDER = ["holofoil", "normal", "reverseHolofoil", "1stEditionHolofoil", "1stEditionNormal", "unlimitedHolofoil", "1stEdition", "unlimited"]

# Sitedeki set kodu → TCGdex set kodu (Pokémon TCG API'de fiyatı olmayan setler).
# Buraya yazılmayan yeni setler de Pokémon TCG API'de bulunamazsa set adıyla TCGdex'te aranır.
TCGDEX_SETS = {
    "me2pt5": "me02.5",   # Ascended Heroes
    "me3": "me03",        # Perfect Order
    "me4": "me04",        # Chaos Rising
    "me5": "me05",        # Pitch Black
    "me55": "30th",       # 30th Celebration
    "me55c": "30th-c",    # 30th Celebration: Classic Collection
    "me6": "me06",        # Delta Reign
    "mee": "mee",         # Mega Evolution Energies
    "mep": "mep",         # MEP Black Star Promos
}
# Pokémon TCG API'de olan ama yeni kartları eksik setler: eksik kartların fiyatı TCGdex'ten
TCGDEX_EK = {"svp": "svp", "mcd14": "2014xy", "mcd15": "2015xy", "mcd16": "2016xy", "mcd17": "2017sm", "mcd18": "2018sm",
             "swshp": "swshp", "tk1a": "tk-ex-latia", "tk1b": "tk-ex-latio", "tk2a": "tk-ex-p", "tk2b": "tk-ex-m"}


DEADLINE = time.time() + float(os.environ.get("FIYAT_SURE_DK", "45")) * 60


def fetch(url, tries=6):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if e.code == 404:
                raise RuntimeError("Bulunamadı (404): " + url)
            if time.time() > DEADLINE:
                break
            wait = 5 * (i + 1)
            print(f"  hata ({e}); {wait} sn sonra tekrar", flush=True)
            time.sleep(wait)
        except (urllib.error.URLError, TimeoutError, OSError, json.JSONDecodeError) as e:
            if time.time() > DEADLINE:
                break
            wait = 5 * (i + 1)
            print(f"  hata ({e}); {wait} sn sonra tekrar", flush=True)
            time.sleep(wait)
    raise RuntimeError("API'ye ulaşılamadı: " + url)


def load(path, default):
    try:
        return json.load(open(path))
    except Exception:
        return default


def r2(x):
    return None if x is None else round(float(x), 2)


# ---- TCGdex yardımcıları ----
def nn(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


def nnum(s):
    s = str(s).strip().upper()
    return s.lstrip("0") or "0"


def num_key(num):
    d = re.sub(r"\D", "", str(num))
    return (int(d) if d else 10**6, str(num))


def camel(k):
    p = k.split("-")
    return p[0] + "".join(x[:1].upper() + x[1:] for x in p[1:])


def match_cards(site_cards, tcards, sadece_tam=False):
    """site_cards: [(siteId, ad, numara)], tcards: TCGdex kısa kart listesi → {siteId: tcgdexId}
    sadece_tam=True: yalnız aynı numara + aynı ad eşleşir (ör. "98b" kartına "98"in fiyatı gelmesin)."""
    tcards = sorted(tcards, key=lambda x: num_key(x.get("localId", "")))
    by_num = {nnum(t.get("localId", "")): t for t in tcards}
    used, res = set(), {}
    rest = []
    # 1) aynı numara + aynı ad
    for sid, name, num in sorted(site_cards, key=lambda x: num_key(x[2])):
        t = by_num.get(nnum(num))
        if t and t["id"] not in used and nn(t.get("name")) == nn(name):
            res[sid] = t["id"]
            used.add(t["id"])
        else:
            rest.append((sid, name, num))
    # 2) sadece aynı ad (numaralar farklıysa), 3) adın başı tutuyorsa (ör. "Palkia LV.X" ~ "Palkia")
    for exact in (() if sadece_tam else (True, False)):
        left = []
        for sid, name, num in rest:
            a = nn(name)
            t = next((t for t in tcards if t["id"] not in used and (
                nn(t.get("name")) == a if exact else (a.startswith(nn(t.get("name"))) or nn(t.get("name")).startswith(a))
            )), None)
            if t:
                res[sid] = t["id"]
                used.add(t["id"])
            else:
                left.append((sid, name, num))
        rest = left
    return res, rest


def tcgdex_to_ptcg(site_id, sid, card):
    """TCGdex kartını Pokémon TCG API biçimine çevirir (aşağıdaki kod aynen kullanabilsin diye)."""
    pr = card.get("pricing") or {}
    out = {"id": site_id, "set": {"id": sid}}
    tp = pr.get("tcgplayer") or {}
    prices = {}
    for k, v in tp.items():
        if isinstance(v, dict):
            prices[camel(k)] = {"low": v.get("lowPrice"), "mid": v.get("midPrice"),
                                "high": v.get("highPrice"), "market": v.get("marketPrice")}
    if prices:
        out["tcgplayer"] = {"prices": prices, "updatedAt": (tp.get("updated") or "")[:10].replace("-", "/")}
    cm = pr.get("cardmarket") or {}
    if cm:
        suf = ""
        # sadece holo basımı olan kartlarda normal fiyat boş gelir → holo fiyatını ana fiyat say
        if cm.get("avg") is None and not cm.get("trend") and cm.get("trend-holo"):
            suf = "-holo"
        cp = {"averageSellPrice": cm.get("avg" + suf), "lowPrice": cm.get("low" + suf),
              "trendPrice": cm.get("trend" + suf), "avg1": cm.get("avg1" + suf),
              "avg7": cm.get("avg7" + suf), "avg30": cm.get("avg30" + suf),
              "reverseHoloTrend": None if suf else cm.get("trend-holo")}
        if any(v is not None for v in cp.values()):
            out["cardmarket"] = {"prices": cp, "updatedAt": (cm.get("updated") or "")[:10].replace("-", "/")}
    return out


_tcgdex_sets = None
_tcgdex_ids = set()
# adı TCGdex'te farklı olan ve kimliği de tutmayan setler
TCGDEX_ID = {"fut20": "fut2020"}


def tcgdex_set_id(sid, set_name):
    global _tcgdex_sets, _tcgdex_ids
    if sid in TCGDEX_SETS:
        return TCGDEX_SETS[sid]
    if sid in TCGDEX_EK:
        return TCGDEX_EK[sid]
    if _tcgdex_sets is None:
        try:
            _liste = fetch(f"{TCGDEX}/sets", tries=3)
            _tcgdex_sets = {nn(s["name"]): s["id"] for s in _liste}
            _tcgdex_ids = {s["id"] for s in _liste}
        except Exception as e:
            print("  TCGdex set listesi alınamadı:", e)
            _tcgdex_sets = {}
    # adıyla (ör. "Base" ≠ "Base Set", "HS—Unleashed" ≠ "Unleashed") bulunamazsa aynı kimlikli TCGdex seti
    return _tcgdex_sets.get(nn(set_name)) or (sid if sid in _tcgdex_ids else None) or TCGDEX_ID.get(sid)


def fetch_tcgdex(sid, set_name, site_cards, sadece_tam=None):
    tid = tcgdex_set_id(sid, set_name)
    if not tid:
        return None
    if sadece_tam is None:   # elle eşlenmiş setlerde ad eşleşmesine izin var, adıyla bulunan setlerde yok
        sadece_tam = sid not in TCGDEX_SETS and sid not in TCGDEX_EK
    tset = fetch(f"{TCGDEX}/sets/{tid}", tries=3)
    pairs, unmatched = match_cards(site_cards, tset.get("cards") or [], sadece_tam)
    if unmatched and not sadece_tam:
        print(f"  TCGdex'te eşleşmeyen {len(unmatched)} kart: " + ", ".join(f"{n} #{m}" for _, n, m in unmatched[:8]))

    def one(item):
        site_id, tcid = item
        try:
            return tcgdex_to_ptcg(site_id, sid, fetch(f"{TCGDEX}/cards/{tcid}", tries=3))
        except Exception as e:
            print(f"  {tcid}: alınamadı ({e})")
            return None

    with ThreadPoolExecutor(max_workers=6) as ex:
        got = [c for c in ex.map(one, pairs.items()) if c]
    if pairs and not got:
        raise RuntimeError("TCGdex'ten hiç kart alınamadı")
    return got, tid


# ---- kurlar ----
kur = load(f"{OUT}/kur.json", {"gecmis": {}})
try:
    usd = fetch("https://api.frankfurter.app/latest?from=USD&to=TRY,EUR")
    eur = fetch("https://api.frankfurter.app/latest?from=EUR&to=TRY")
    kur.update({"tarih": TODAY, "USD": usd["rates"]["TRY"], "EUR": eur["rates"]["TRY"]})
    kur["gecmis"][TODAY] = [kur["USD"], kur["EUR"]]
except Exception as e:
    print("Kur alınamadı, eski kur kullanılıyor:", e)
kur["gecmis"] = dict(sorted(kur["gecmis"].items())[-KEEP_DAYS:])

# ---- fiyatlar (set set; alınamayan setin eski verisi korunur) ----
SITE_CARDS = sys.argv[2] if len(sys.argv) > 2 else None
site = json.load(open(SITE_CARDS)) if SITE_CARDS else {"sets": [], "cards": []}
set_ids = [x[0] for x in site["sets"]]
set_names = {x[0]: x[1] for x in site["sets"]}
site_by_set = {}
for x in site.get("cards", []):
    cid = x[-1]
    s = cid.rsplit("-", 1)[0]
    site_by_set.setdefault(s, []).append((cid, x[0], x[2]))
# yayında eklenen elle doğrulanmış İngilizce kartlar (en_duzeltme.json; ör. SWSH299–301) de fiyatlansın
try:
    _ez = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "en_duzeltme.json"), encoding="utf-8"))
    _var = {x[-1] for x in site.get("cards", [])}
    for _liste in (_ez.get("ekle") or {}).values():
        for _k in _liste:
            if _k.get("id") and _k["id"] not in _var:
                site_by_set.setdefault(_k["id"].rsplit("-", 1)[0], []).append((_k["id"], _k["ad"], _k["no"]))
                site.setdefault("cards", []).append([_k["ad"], 0, _k["no"], _k.get("tur", ""), _k["id"]])
                _var.add(_k["id"])
except Exception as e:
    print("en_duzeltme.json okunamadı:", e)
cards, failed = [], []
# önce hiç/en uzun süredir güncellenmemiş setler, aralarında en yeniler önce
order = {sid: i for i, sid in enumerate(set_ids)}
set_ids.sort(key=lambda sid: (load(f"{OUT}/set/{sid}.json", {}).get("u", ""), -order[sid]))
for n, sid in enumerate(set_ids, 1):
    if time.time() > DEADLINE:
        failed.append(sid)
        continue
    got, page = [], 1
    try:
        if sid not in TCGDEX_SETS:
            try:
                while True:
                    d = fetch(f"{API}?q=set.id:{sid}&page={page}&pageSize=250&select=id,set,tcgplayer,cardmarket", tries=3)
                    got += d.get("data", [])
                    if not d.get("data") or len(got) >= d.get("totalCount", 0):
                        break
                    page += 1
            except Exception as e:
                # Pokémon TCG API bu sette bozuk/boş yanıt veriyorsa seti atlama, TCGdex'ten al
                if not (site_by_set.get(sid) and tcgdex_set_id(sid, set_names.get(sid, ""))):
                    raise
                print(f"  Pokémon TCG API hatası ({e}); TCGdex'e geçiliyor", flush=True)
                got = []
        kaynak = ""
        if not got and site_by_set.get(sid):
            r = fetch_tcgdex(sid, set_names.get(sid, ""), site_by_set[sid])
            if r:
                got, tid = r
                kaynak = f" (TCGdex: {tid})"
            elif sid in TCGDEX_SETS:
                raise RuntimeError("TCGdex eşleşmesi yok")
        if got and not kaynak and site_by_set.get(sid) and time.time() < DEADLINE:
            # Pokémon TCG API'nin fiyatları donmuş durumda (Aralık 2026: TCGplayer 15 Ekim, Cardmarket 1 Temmuz'da kaldı).
            # Aynı kartların güncel fiyatı TCGdex'ten alınır; her kartta hangi kaynak daha yeniyse o kullanılır.
            try:
                taze = fetch_tcgdex(sid, set_names.get(sid, ""), site_by_set[sid], True)
            except Exception as e:
                taze = None
                print("  TCGdex güncel fiyatları alınamadı:", e)
            if taze:
                gmap = {c["id"]: c for c in got}
                n_taze = 0
                for tc in taze[0]:
                    gc = gmap.get(tc["id"])
                    if gc is None:
                        gmap[tc["id"]] = tc
                        n_taze += 1
                        continue
                    degisti = False
                    for k in ("tcgplayer", "cardmarket"):
                        yeni, eski = tc.get(k) or {}, gc.get(k) or {}
                        if not yeni.get("prices"):
                            continue
                        if k == "tcgplayer":
                            # sadece ilan fiyatı (satış yok) olan veri, satışa dayalı piyasa fiyatının yerine geçmez
                            yeni_m = any((v or {}).get("market") for v in yeni["prices"].values())
                            eski_m = any((v or {}).get("market") for v in (eski.get("prices") or {}).values())
                            if eski_m and not yeni_m:
                                continue
                        if not eski.get("prices") or (yeni.get("updatedAt") or "") > (eski.get("updatedAt") or ""):
                            gc[k] = yeni
                            degisti = True
                    n_taze += degisti
                got = list(gmap.values())
                kaynak = f" (güncel fiyat TCGdex {taze[1]}: {n_taze} kart)"
        if got and site_by_set.get(sid) and time.time() < DEADLINE:
            # Pokémon TCG API'de olmayan ya da fiyatı boş gelen kartlar: aynı kartın fiyatı TCGdex'ten
            fiyatli = {c["id"] for c in got if (c.get("tcgplayer") or {}).get("prices") or (c.get("cardmarket") or {}).get("prices")}
            eksik = [x for x in site_by_set[sid] if x[0] not in fiyatli]
            ek_tid = (TCGDEX_EK.get(sid) or tcgdex_set_id(sid, set_names.get(sid, ""))) if eksik else None
            if eksik and ek_tid:
                try:
                    nolar = {nnum(x[2]) for x in eksik}
                    tset = fetch(f"{TCGDEX}/sets/{ek_tid}", tries=3)
                    tk = [t for t in tset.get("cards") or [] if nnum(t.get("localId", "")) in nolar]
                    pairs, _ = match_cards(eksik, tk, sid not in TCGDEX_SETS and sid not in TCGDEX_EK)

                    def ek_bir(item):
                        try:
                            return tcgdex_to_ptcg(item[0], sid, fetch(f"{TCGDEX}/cards/{item[1]}", tries=3))
                        except Exception as e:
                            print(f"  {item[1]}: alınamadı ({e})")
                            return None
                    with ThreadPoolExecutor(max_workers=6) as ex_:
                        yeni = [c for c in ex_.map(ek_bir, pairs.items())
                                if c and (c.get("tcgplayer") or c.get("cardmarket"))]
                    yeni_id = {c["id"] for c in yeni}
                    got = [c for c in got if c["id"] not in yeni_id] + yeni
                    if yeni:
                        kaynak = f" (+{len(yeni)} kart TCGdex: {ek_tid})"
                except Exception as e:
                    print("  TCGdex eksik kart fiyatları alınamadı:", e)
        cards += got
        print(f"[{n}/{len(set_ids)}] {sid}: {len(got)} kart{kaynak}", flush=True)
    except Exception as e:
        failed.append(sid)
        print(f"[{n}/{len(set_ids)}] {sid}: ALINAMADI ({e})", flush=True)
    time.sleep(1)

if not cards:
    raise SystemExit("Hiç fiyat alınamadı, veriler güncellenmedi.")
print(f"Gelen: {len(cards)} kart, {len(set_ids) - len(failed)} set. ", end="")
print(f"Alınamayan setler ({len(failed)}): {', '.join(failed)}")

# Kaynak hatası olduğunda (ör. Pokémon TCG API çökünce TCGdex'e geçildiğinde) fiyatı gelmeyen
# kartların son bilinen fiyatı en fazla ESKI_GUN gün korunur; böylece Piyasa'dan birden kaybolmazlar.
ESKI_GUN = 14
CUTOFF = (datetime.datetime.strptime(TODAY, "%Y-%m-%d") - datetime.timedelta(days=ESKI_GUN)).strftime("%Y-%m-%d")
site_ids = {x[-1] for x in site.get("cards", [])}
old_ozet = load(f"{OUT}/ozet.json", {"c": {}})["c"]


def yakin(rec):
    h = [x for x in (rec or {}).get("h", []) if x[1] is not None or x[2] is not None]
    return bool(h) and h[-1][0] >= CUTOFF


by_set = {}
for c in cards:
    sid = (c.get("set") or {}).get("id") or c["id"].rsplit("-", 1)[0]
    by_set.setdefault(sid, []).append(c)

ozet = {}
for sid, lst in by_set.items():
    path = f"{OUT}/set/{sid}.json"
    old = load(path, {"c": {}})
    out = {"u": TODAY, "c": {}}
    for c in lst:
        cid = c["id"]
        prev = old["c"].get(cid, {})
        tp = (c.get("tcgplayer") or {}).get("prices") or {}
        cm = (c.get("cardmarket") or {}).get("prices") or {}
        t = {}
        for v, p in tp.items():
            t[v] = [r2(p.get("low")), r2(p.get("mid")), r2(p.get("high")), r2(p.get("market"))]
        main_v = next((v for v in VARIANT_ORDER if v in t and (t[v][3] or t[v][1])), next(iter(t), None))
        usd_main = (t[main_v][3] or t[main_v][1]) if main_v else None
        m = [r2(cm.get(k)) for k in ("averageSellPrice", "lowPrice", "trendPrice", "avg1", "avg7", "avg30", "reverseHoloTrend")] if cm else None
        eur_trend = m[2] if m else None
        hist = [h for h in prev.get("h", []) if h[0] != TODAY]
        if usd_main is not None or eur_trend is not None:
            hist.append([TODAY, usd_main, eur_trend])
        hist = hist[-KEEP_DAYS:]
        rec = {"h": hist}
        eski = False
        if not t and not m and (prev.get("t") or prev.get("m")) and yakin(prev):
            # bu çalıştırmada fiyat gelmedi: son bilinen fiyat korunur
            eski = True
            for k in ("t", "v", "tu", "m", "mu", "tc", "url"):
                if k in prev:
                    rec[k] = prev[k]
        if t:
            rec["t"] = t
            rec["v"] = main_v
            rec["tu"] = (c.get("tcgplayer") or {}).get("updatedAt")
        if m:
            rec["m"] = m
            rec["mu"] = (c.get("cardmarket") or {}).get("updatedAt")
        out["c"][cid] = rec
        if usd_main is not None or eur_trend is not None:
            before = hist[-2] if len(hist) >= 2 else [None, None, None]
            ozet[cid] = [usd_main, eur_trend, m[4] if m else None, m[5] if m else None, before[1], before[2], before[0]]
        elif eski and cid in old_ozet:
            ozet[cid] = old_ozet[cid]
    # kaynakta bu kez eşleşmeyen kartların kaydı (geçmişi) silinmesin
    for cid, rec in old["c"].items():
        if cid not in out["c"] and cid in site_ids:
            out["c"][cid] = rec
            if cid in old_ozet and yakin(rec):
                ozet[cid] = old_ozet[cid]
    json.dump(out, open(path, "w"), separators=(",", ":"))

for cid, v in old_ozet.items():
    if cid.rsplit("-", 1)[0] in failed and cid not in ozet:
        ozet[cid] = v
# ---- son çare: fiyatı hâlâ olmayan kartlar için TCGplayer'ın günlük dökümü (tcgcsv.com, kategori 3) ----
# Şart: aynı set (adla), aynı kart numarası ve aynı kart adı; aynı numarada birden çok ürün varsa doldurulmaz.
# Bugün fiyatı gelmediği için eski fiyatı korunan, yalnız TCGplayer fiyatlı kartlar da buradan tazelenir
# (16.12.2026: mep-111…117 bir kez fiyatlanıp 4 Aralık'ta donmuştu).
TCGCSV = "https://tcgcsv.com/tcgplayer/3"
TCGCSV_ALT = {"Normal": "normal", "Holofoil": "holofoil", "Reverse Holofoil": "reverseHolofoil",
              "1st Edition Holofoil": "1stEditionHolofoil", "1st Edition": "1stEditionNormal",
              "1st Edition Normal": "1stEditionNormal", "Unlimited": "unlimited", "Unlimited Holofoil": "unlimitedHolofoil"}

def ad_nn(s):
    return nn(str(s).replace("♀", " F").replace("♂", " M").replace("é", "e").replace("É", "E"))


# Adıyla eşleşmeyen setler: site set kodu → TCGplayer grup numarası (tcgcsv.com/tcgplayer/3/groups)
TCGCSV_GRUP = {"mep": 24451,    # "ME: Mega Evolution Promo"
               "mcd26": 24938}  # "McDonald's Promos 2026" (sitede McDonald's Collection 2026, 13.12.2026)
# Numarası TCGplayer'da harf ekli olan kartlar: site kart kimliği → TCGplayer ürün numarası.
# Yalnız kart resmiyle doğrulananlar (ör. ecard2-103 resmi "103a/147" → "Porygon (103a)", 13.12.2026).
TCGCSV_URUN = {"ecard2-103": 88306}


def tc_ad(s):
    """TCGplayer ürün adındaki numara ekini atar: "Masquerain - 111" → "Masquerain"."""
    return re.sub(r"\s+-\s+\S*\d\S*\s*$", "", str(s)).strip()


def tc_ad_genis(s):
    """Ek etiketleri de atar: "Seel - 116 (Cosmos Holo)" → "Seel" (köşeli parantezli [Staff] ürünleri ayrıca elenir)."""
    s = re.sub(r"\s*\([^)]*\)\s*$", "", str(s))
    return tc_ad(s)

try:
    eksik_set = {}
    _dosya = {}

    def bayat(cid):
        sid = cid.rsplit("-", 1)[0]
        if sid not in _dosya:
            _dosya[sid] = load(f"{OUT}/set/{sid}.json", {"c": {}}).get("c", {})
        rec = _dosya[sid].get(cid) or {}
        h = rec.get("h") or []
        return bool(rec.get("t") and not rec.get("m") and h and h[-1][0] < TODAY)

    for x in site.get("cards", []):
        cid = x[-1]
        if cid not in ozet or bayat(cid):
            eksik_set.setdefault(cid.rsplit("-", 1)[0], []).append((cid, x[0], x[2]))
    if eksik_set:
        gruplar = {}
        for g in fetch(f"{TCGCSV}/groups", tries=3)["results"]:
            gruplar.setdefault(nn(g["name"].split(":", 1)[-1]), []).append(g["groupId"])
        tc_n = 0
        for sid, eks in eksik_set.items():
            gids = [TCGCSV_GRUP[sid]] if sid in TCGCSV_GRUP else gruplar.get(nn(set_names.get(sid, "")), [])
            if len(gids) != 1:
                continue
            gid = gids[0]
            urunler = fetch(f"{TCGCSV}/{gid}/products", tries=3)["results"]
            fyt = {}
            for p in fetch(f"{TCGCSV}/{gid}/prices", tries=3)["results"]:
                fyt.setdefault(p["productId"], []).append(p)
            by_no = {}
            for p in urunler:
                no = next((e.get("value") for e in p.get("extendedData") or [] if e.get("name") == "Number"), None)
                if no:
                    by_no.setdefault(nnum(str(no).split("/")[0]), []).append(p)
            path = f"{OUT}/set/{sid}.json"
            sd = load(path, {"u": TODAY, "c": {}})
            degisti = False
            for cid, ad, no in eks:
                aday = [p for p in by_no.get(nnum(no), []) if ad_nn(p.get("name", "")) == ad_nn(ad)]
                if cid in TCGCSV_URUN:
                    aday = [p for p in urunler if p.get("productId") == TCGCSV_URUN[cid]]
                if not aday:  # "Ad - 111" biçimli ürün adları (ör. ME promoları)
                    aday = [p for p in by_no.get(nnum(no), []) if ad_nn(tc_ad(p.get("name", ""))) == ad_nn(ad)]
                if not aday:  # tek ürünü ek etiketli olanlar ("(Cosmos Holo)"); [Staff] gibi ayrı baskılar hariç
                    aday = [p for p in by_no.get(nnum(no), []) if "[" not in p.get("name", "")
                            and ad_nn(tc_ad_genis(p.get("name", ""))) == ad_nn(ad)]
                if len(aday) != 1:
                    continue
                p = aday[0]
                t = {}
                for x in fyt.get(p["productId"], []):
                    v = TCGCSV_ALT.get(x.get("subTypeName"))
                    if v:
                        t[v] = [r2(x.get("lowPrice")), r2(x.get("midPrice")), r2(x.get("highPrice")), r2(x.get("marketPrice"))]
                main_v = next((v for v in VARIANT_ORDER if v in t and (t[v][3] or t[v][1])), None)
                if not main_v:
                    continue
                usd_main = t[main_v][3] or t[main_v][1]
                rec = sd["c"].get(cid, {})
                hist = [h for h in rec.get("h", []) if h[0] != TODAY] + [[TODAY, usd_main, None]]
                hist = hist[-KEEP_DAYS:]
                sd["c"][cid] = {"h": hist, "t": t, "v": main_v, "tu": TODAY.replace("-", "/"), "tc": 1, "url": p.get("url")}
                before = hist[-2] if len(hist) >= 2 else [None, None, None]
                ozet[cid] = [usd_main, None, None, None, before[1], before[2], before[0]]
                degisti = True
                tc_n += 1
                print(f"  tcgcsv: {cid} → {p.get('name')} ({gid}/{p['productId']}) ${usd_main}")
            if degisti:
                json.dump(sd, open(path, "w"), separators=(",", ":"))
        print(f"tcgcsv.com (TCGplayer dökümü) ile fiyatlanan kart: {tc_n}")
except Exception as e:
    print("tcgcsv.com yedek fiyatları alınamadı:", e)

json.dump({"u": TODAY, "c": ozet}, open(f"{OUT}/ozet.json", "w"), separators=(",", ":"))
json.dump(kur, open(f"{OUT}/kur.json", "w"), separators=(",", ":"))
print(f"Bitti: {len(cards)} kart, {len(ozet)} fiyatlı, {len(by_set)} set. Kur: {kur.get('USD')} / {kur.get('EUR')}")
