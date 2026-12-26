"""Yeni çıkan Pokémon setlerinin gerçek paket (booster pack) resmini bulur.
Kullanım: paket_resim.py <veri klasörü> <site klasörü>
paket-resim.json (repo) elle doğrulanmış 225 seti içerir. Bu betik yalnız orada OLMAYAN ve son bir yılda çıkan setlere bakar,
tcgcsv.com'dan (TCGplayer günlük dökümü) ürün numarasını veri/paket_ek.json'a yazar. Yalnız birebir ad / set kodu eşleşmesi kabul edilir.
Günde en çok 6 grup istenir, aralarında beklenir."""
import datetime, json, os, re, sys, time, unicodedata, urllib.request
veri, site = sys.argv[1], sys.argv[2]
UA = {"User-Agent": "KartBorsa-katalog/1.0 (kartborsa.com)"}
def oku(p, d):
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception:
        return d
def al(yol):
    with urllib.request.urlopen(urllib.request.Request("https://tcgcsv.com/tcgplayer/" + yol, headers=UA), timeout=40) as r:
        return json.load(r)["results"]
def nn(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).lower().replace("&", "and")
    return re.sub("[^a-z0-9]", "", s)
var = oku(os.path.join(site, "paket-resim.json"), {})
yol = os.path.join(veri, "paket_ek.json")
ek = oku(yol, {})
sinir = (datetime.date.today() - datetime.timedelta(days=365)).strftime("%Y/%m/%d")
en = [s for s in oku(os.path.join(site, "cards.json"), {"sets": []})["sets"]
      if s[0] not in var and s[0] not in ek and (s[3] or "") >= sinir and re.match(r"(me|sv)\d", s[0])]
ja = [s for s in oku(os.path.join(veri, "japonca/cards_ja.json"), {"sets": []})["sets"]
      if s[0] not in var and s[0] not in ek and (s[3] or "") >= sinir and re.match(r"ja-(M|SV)\d", s[0])]
istek = 0
for kat, setler in ((3, en), (85, ja)):
    if not setler:
        continue
    gruplar = al(f"{kat}/groups")
    for s in setler:
        if istek >= 6:
            break
        if kat == 3:
            g = [x for x in gruplar if nn(x["name"].split(":")[-1]) == nn(s[1])]
        else:
            g = [x for x in gruplar if x["name"].split(":")[0].strip().replace("+", "p").upper() == s[0][3:].upper()]
        if len(g) != 1:
            continue
        time.sleep(2)
        istek += 1
        ad = nn(g[0]["name"].split(":")[-1]) + "boosterpack"
        p = [x for x in al(f"{kat}/{g[0]['groupId']}/products") if nn(x["name"]) == ad and x.get("imageCount")]
        if len(p) == 1:
            ek[s[0]] = p[0]["productId"]
            print("Yeni paket resmi:", s[0], s[1], p[0]["productId"])
json.dump(ek, open(yol, "w", encoding="utf-8"), separators=(",", ":"))
print("Paket resmi:", len(var), "sabit +", len(ek), "ek; bakılan yeni set", len(en) + len(ja))
