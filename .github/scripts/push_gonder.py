#!/usr/bin/env python3
# KartBorsa push bildirim göndericisi (18 Aralık 2026)
# Çalışması için GitHub secret'ı gerekir: SUPABASE_SERVICE_ROLE (VAPID anahtarı ondan türetilir, bkz. vapid.py; VAPID_PRIVATE_KEY verilirse o kullanılır)
# Anahtarlar yoksa sessizce çıkar (özellik uykuda kalır).
import os, json, sys
URL = os.environ.get("SUPABASE_URL", "https://nhftbsguwnpknksqmqni.supabase.co").rstrip("/")
SR  = "".join(os.environ.get("SUPABASE_SERVICE_ROLE", "").split())  # anahtarda boşluk olmaz; kopyalarken araya gireni at
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vapid  # VAPID_PRIVATE_KEY yoksa SUPABASE_SERVICE_ROLE'dan türetilir (20 Aralık 2026)
VP  = vapid.ozel() or ""
SUB = os.environ.get("VAPID_SUBJECT", "mailto:bilgi@kartborsa.com").strip()
if not SR or not VP:
    print("Push: anahtar yok (SUPABASE_SERVICE_ROLE / VAPID_PRIVATE_KEY), gönderim uykuda."); sys.exit(0)
try:
    import requests
    from pywebpush import webpush, WebPushException
except Exception as e:
    print("Push: bağımlılık yok:", e); sys.exit(0)

import re as _re
_kotu = _re.findall(r"[^A-Za-z0-9_\-]", SR)
if _kotu or not (SR.startswith("sb_secret_") or SR.startswith("eyJ")):
    # tanı: anahtarın kendisi yazılmaz; yalnız biçim bilgisi
    print("Push: SUPABASE_SERVICE_ROLE biçimi hatalı | başı:", (SR[:10] if SR.startswith("sb_") else SR[:3]), "| uzunluk:", len(SR),
          "| geçersiz karakter sayısı:", len(_kotu), "| türleri:", sorted({("boşluk" if c.isspace() else "nokta/işaret" if c in "•·.*" else "ascii-dışı" if ord(c) > 127 else "diğer") for c in _kotu}))
    sys.exit(0)
H = {"apikey": SR, "Content-Type": "application/json"}
if not SR.startswith("sb_"):  # eski JWT service_role anahtarı; yeni sb_secret_ anahtarı yalnız apikey başlığında gider
    H["Authorization"] = "Bearer " + SR
def rest(method, path, **kw):
    return requests.request(method, URL + "/rest/v1/" + path, headers=H, timeout=30, **kw)

# gönderilmemiş son bildirimler
r = rest("GET", "bildirimler?select=id,user_id,baslik,metin,link&push_edildi=eq.false&order=created_at.desc&limit=300")
if not r.ok:
    # tanı: anahtarın kendisi yazılmaz, yalnız biçimi (ilk 10 karakter "sb_secret_" ya da "eyJ…" JWT) ve uzunluğu
    print("Push: bildirim okunamadı", r.status_code, r.text[:200], "| anahtar biçimi:", (SR[:10] if SR.startswith("sb_") else SR[:3]), "uzunluk:", len(SR)); sys.exit(0)
bildirimler = r.json()
if not bildirimler:
    print("Push: gönderilecek bildirim yok."); sys.exit(0)

abone_cache = {}
def abone(uid):
    if uid in abone_cache: return abone_cache[uid]
    rr = rest("GET", "push_abone?select=id,endpoint,p256dh,auth&user_id=eq." + uid)
    abone_cache[uid] = rr.json() if rr.ok else []
    return abone_cache[uid]

gonderilen_id = []
for b in bildirimler:
    subs = abone(b["user_id"]) if b.get("user_id") else []
    for s in subs:
        payload = json.dumps({"baslik": b.get("baslik") or "KartBorsa", "metin": b.get("metin") or "",
                              "link": b.get("link") or "https://www.kartborsa.com/"})
        try:
            webpush(subscription_info={"endpoint": s["endpoint"], "keys": {"p256dh": s["p256dh"], "auth": s["auth"]}},
                    data=payload, vapid_private_key=VP, vapid_claims={"sub": SUB})
        except WebPushException as ex:
            code = getattr(ex.response, "status_code", 0)
            if code in (404, 410):  # abonelik ölmüş
                rest("DELETE", "push_abone?id=eq." + s["id"])
        except Exception:
            pass
    gonderilen_id.append(b["id"])

# push_edildi işaretle
for i in range(0, len(gonderilen_id), 50):
    grup = gonderilen_id[i:i+50]
    rest("PATCH", "bildirimler?id=in.(" + ",".join(grup) + ")", data=json.dumps({"push_edildi": True}))
print("Push: %d bildirim işlendi." % len(gonderilen_id))
