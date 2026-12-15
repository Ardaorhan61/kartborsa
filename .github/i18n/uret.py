"""dil-en.js üretir: .github/i18n/en.json (Türkçe → İngilizce sözlük; {0} içerenler şablon), rehber_en.json ve motor.js.
Kullanım (depo kökünden): python3 .github/i18n/uret.py
Yeni arayüz metni eklendiyse önce: python3 .github/i18n/eksik.py → çıkanları en.json'a çevirisiyle ekle."""
import json, os, re
B = os.path.dirname(os.path.abspath(__file__))
K = os.path.join(B, '..', '..')
soz = json.load(open(os.path.join(B, 'en.json'), encoding='utf-8'))
d, t = {}, []
for k, v in soz.items():
    if re.search(r"\{\d+\}", k):
        if set(re.findall(r"\{\d+\}", k)) != set(re.findall(r"\{\d+\}", v)):
            raise SystemExit(f"yer tutucu uyuşmuyor: {k!r} → {v!r}")
        t.append([k, v])
    elif k != v or k == 'Türkçe':
        d[k] = v
r = json.load(open(os.path.join(B, 'rehber_en.json'), encoding='utf-8'))
html = open(os.path.join(K, 'index.html'), encoding='utf-8').read()
m = re.search(r'<script[^>]*id="rehber-veri"[^>]*>(.*?)</script>', html, re.S)
rt = json.loads(m.group(1))
if [x[0] for x in rt] != [x[0] for x in r] or [len(x[2]) for x in rt] != [len(x[2]) for x in r]:
    print("UYARI: rehber-veri değişmiş; rehber_en.json güncellenmeli (İngilizcede rehberler eski hâliyle görünür)")
js = ('/* KartBorsa İngilizce arayüz: sözlük (Türkçe → İngilizce), şablonlar ve rehberler. Üreten: .github/i18n/uret.py — elle düzenleme */\n'
      'window.KB_EN=' + json.dumps({'d': d, 't': t, 'r': r}, ensure_ascii=False, separators=(',', ':')) + ';\n'
      + open(os.path.join(B, 'motor.js'), encoding='utf-8').read())
open(os.path.join(K, 'dil-en.js'), 'w', encoding='utf-8').write(js)
print(f"dil-en.js: {len(d)} metin, {len(t)} şablon, {len(js.encode())//1024} KB")
