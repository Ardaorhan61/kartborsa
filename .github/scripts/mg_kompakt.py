"""Magic kataloğunu (cards_mg.json) ve fiyat özetini (ozet_mg.json) sütun biçiminde küçültür.
Site (index.html, mgAc) bu biçimi eski satır biçimine geri açar; veri kaybı yoktur."""
import json, re, sys
from pathlib import Path

def sid(setkod, no):
    return setkod + '-' + re.sub(r'[^0-9A-Za-z]', '_', no.replace('★', 's').replace('†', 'd'))

IMG = re.compile(r'^~0([0-9a-f])/([0-9a-f])/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jpg$')

def kart_kucult(d):
    if d.get('k'):
        return d
    sets, cards = d['sets'], d['cards']
    sozluk = {}
    def idx(alan, v):
        t = sozluk.setdefault(alan, {})
        if v not in t:
            t[v] = len(t)
        return t[v]
    K = {'ad': [], 'set': [], 'no': [], 'nad': [], 'tur': [], 'renk': [], 'alt': [], 'im': [], 'id': {}, 'yer': {}, 'ek': {}}
    for i, c in enumerate(cards):
        if len(c) != 17 or c[16] != 'mg' or c[6] or c[7] or c[8] or c[9] or c[10] or c[11]:
            K['ek'][i] = c  # beklenmeyen biçim: olduğu gibi sakla
            K['ad'].append(None); K['set'].append(c[1]); K['no'].append(''); K['nad'].append(0)
            K['tur'].append(0); K['renk'].append(0); K['alt'].append(0); K['im'].append(0)
            continue
        K['ad'].append(c[0]); K['set'].append(c[1]); K['no'].append(c[2])
        K['nad'].append(idx('nad', c[3])); K['tur'].append(idx('tur', c[4])); K['renk'].append(idx('renk', c[5]))
        on = (c[5] + ' ' + c[4]).strip()
        if c[12] == on:
            K['alt'].append(0)
        elif c[12].startswith(on + ' '):
            K['alt'].append(c[12][len(on) + 1:])
        else:
            K['alt'].append(1); K['ek'][i] = c[12]
        m = IMG.match(c[13] or '')
        if m and m.group(1) == m.group(3)[0] and m.group(2) == m.group(3)[1]:
            K['im'].append(m.group(3))
        else:
            K['im'].append(0); K['yer'][i] = c[13]
        if c[14] != sid(sets[c[1]][0], c[2]):
            K['id'][i] = c[14]
        if c[15]:
            K.setdefault('tr', {})[i] = c[15]
    # 'ek' içinde alt=1 olanlar (tam anahtar) ile tam satırlar karışmasın
    K['anahtar'] = {i: v for i, v in K['ek'].items() if isinstance(v, str)}
    K['satir'] = {i: v for i, v in K['ek'].items() if isinstance(v, list)}
    del K['ek']
    K['soz'] = {a: list(t) for a, t in sozluk.items()}
    out = {k: v for k, v in d.items() if k != 'cards'}
    out['k'] = 2
    out['n'] = len(cards)
    out['K'] = K
    return out

def ozet_kucult(d):
    if d.get('k'):
        return d
    from collections import Counter
    tarih = Counter(v[6] for v in d['c'].values() if len(v) == 7).most_common(1)
    t0 = tarih[0][0] if tarih else None
    c = {}
    for kid, v in d['c'].items():
        if len(v) != 7:
            c[kid] = v; continue
        v = list(v)
        if v[6] == t0:
            v = v[:6]
            if v[4] == v[0] and v[5] == v[1]:
                v = v[:4]
        c[kid] = v
    return {'u': d.get('u'), 'k': 2, 't': t0, 'c': c}

if __name__ == '__main__':
    site = Path(sys.argv[1])
    for ad, f in (('cards_mg.json', kart_kucult), ('fiyat/ozet_mg.json', ozet_kucult)):
        p = site / ad
        if not p.exists():
            print('yok:', p); continue
        once = p.stat().st_size
        p.write_text(json.dumps(f(json.loads(p.read_text(encoding='utf-8'))), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        print(f'{ad}: {once/1e6:.1f} MB -> {p.stat().st_size/1e6:.1f} MB')
