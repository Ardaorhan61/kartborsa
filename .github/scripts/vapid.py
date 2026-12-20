#!/usr/bin/env python3
"""KartBorsa push (VAPID) anahtarı — 20 Aralık 2026.
Ayrı bir VAPID gizli anahtarı tutmamak için anahtar, GitHub secret'ı SUPABASE_SERVICE_ROLE'dan HKDF ile türetilir
(VAPID_PRIVATE_KEY secret'ı varsa o kullanılır). Böylece Arda yalnız bir secret ekler.
- push_gonder.py gizli anahtarı (ozel()) kullanır.
- yayin.yml yayın sırasında açık anahtarı (acik()) index.html'deki __VAPID_PUBLIC__ yerine yazar.
NOT: Supabase gizli anahtarı yenilenirse VAPID anahtarı da değişir; kullanıcıların bildirimi bir kez yeniden açması gerekir
(site eski abonelikleri kendiliğinden yeniler)."""
import base64, hashlib, hmac, os, sys

def _b64u(b): return base64.urlsafe_b64encode(b).rstrip(b"=").decode()
def _b64u_dec(s): return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))
N = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551  # P-256 mertebesi

def _hkdf(ikm, info, n=32):
    prk = hmac.new(b"kartborsa-vapid-tuz", ikm, hashlib.sha256).digest()
    out, t, i = b"", b"", 1
    while len(out) < n:
        t = hmac.new(prk, t + info + bytes([i]), hashlib.sha256).digest(); out += t; i += 1
    return out[:n]

def ozel():
    """base64url 32 bayt ham gizli anahtar ya da None."""
    vp = os.environ.get("VAPID_PRIVATE_KEY", "").strip()
    if vp: return vp
    sr = "".join(os.environ.get("SUPABASE_SERVICE_ROLE", "").split())  # kopyalarken araya giren boşluk / satır sonu atılır
    if not sr: return None
    d = int.from_bytes(_hkdf(sr.encode(), b"kartborsa-vapid-v1"), "big") % (N - 1) + 1
    return _b64u(d.to_bytes(32, "big"))

def acik():
    o = ozel()
    if not o: return None
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives import serialization
    k = ec.derive_private_key(int.from_bytes(_b64u_dec(o), "big"), ec.SECP256R1())
    return _b64u(k.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint))

if __name__ == "__main__":
    a = acik() if "--acik" in sys.argv else None
    print(a or "")
