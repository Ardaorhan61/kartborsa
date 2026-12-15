"""İngilizce sözlükte (en.json) karşılığı olmayan Türkçe arayüz metinlerini listeler.
Kullanım (depo kökünden): python3 .github/i18n/eksik.py   → çıkan satırları en.json'a çevirileriyle ekleyip uret.py çalıştır."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cikar import cikar
soz = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'en.json'), encoding='utf-8'))
eksik = [k for k in cikar() if k not in soz]
for k in eksik:
    print(json.dumps(k, ensure_ascii=False))
print(f"# {len(eksik)} çevrilmemiş metin", file=sys.stderr)
