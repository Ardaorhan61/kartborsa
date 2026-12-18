#!/usr/bin/env python3
# KartBorsa push bildirim göndericisi (18 Aralık 2026)
# Çalışması için GitHub secret'ları gerekir: SUPABASE_SERVICE_ROLE, VAPID_PRIVATE_KEY (base64url 32 byte), VAPID_SUBJECT (mailto:...)
# Anahtarlar yoksa sessizce çıkar (özellik uykuda kalır).
import os, json, sys
URL = os.environ.get("SUPABASE_URL", "https://nhftbsguwnpknksqmqni.supabase.co").rstrip("/")
SR  = os.environ.get("SUPABASE_SERVICE_ROLE", "").strip()
VP  = os.environ.get("VAPID_PRIVATE_KEY", "").strip()
SUB = os.environ.get("VAPID_SUBJECT", "mailto:bilgi@kartborsa.com").strip()
if not SR or not VP:
    print("Push: anahtar yok (SUPABASE_SERVICE_ROLE / VAPID_PRIVATE_KEY), gönderim uykuda."); sys.exit(0)
try:
    import requests
    from pywebpush import webpush, WebPushException
except Exception as e:
    print("Push: bağımlılık yok:", e); sys.exit(0)

H = {"apikey": SR, "Authorization": "Bearer " + SR, "Content-Type": "application/json"}
def rest(method, path, **kw):
    return requests.request(method, URL + "/rest/v1/" + path, headers=H, timeout=30, **kw)

# gönderilmemiş son bildirimler
r = rest("GET", "bildirimler?select=id,user_id,baslik,metin,link&push_edildi=eq.false&order=created_at.desc&limit=300")
if not r.ok:
    print("Push: bildirim okunamadı", r.status_code, r.text[:200]); sys.exit(0)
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
