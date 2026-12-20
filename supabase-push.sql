-- KartBorsa: telefon bildirimleri için bildirimler.push_edildi (20 Aralık 2026)
-- push_gonder.py (push.yml, 15 dakikada bir) push_edildi=false olan bildirimleri telefona gönderip true yapar.
-- Mevcut eski bildirimler bir anda telefona yağmasın diye true işaretlenir. Tekrar çalıştırmak güvenlidir.
alter table public.bildirimler add column if not exists push_edildi boolean not null default false;
update public.bildirimler set push_edildi = true where push_edildi = false and created_at < now();
create index if not exists bildirimler_push_bekleyen on public.bildirimler (created_at) where push_edildi = false;
