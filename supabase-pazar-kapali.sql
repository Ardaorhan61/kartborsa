-- KartBorsa: pazar kapalıyken yalnız yönetici yeni ilan / takas ekleyebilir (26 Aralık 2026, Arda istedi).
-- RESTRICTIVE: mevcut "kendi kaydın" kurallarına EK şart koyar; var olan kayıtlara dokunmaz.
create policy pazar_kapali_ilan on public.listings as restrictive for insert to public with check (public.kb_yonetici_mi());
create policy pazar_kapali_takas on public.takas as restrictive for insert to public with check (public.kb_yonetici_mi());
-- üye eski (satılmış) ilanını yeniden yayına alamaz; satılmış ilanındaki ad/şehir güncellemesi çalışır
create policy pazar_kapali_yayin on public.listings as restrictive for update to public using (true) with check (public.kb_yonetici_mi() or status <> 'active');
-- Pazarı herkese açmak için:
--   drop policy pazar_kapali_yayin on public.listings;
--   drop policy pazar_kapali_ilan on public.listings;
--   drop policy pazar_kapali_takas on public.takas;
