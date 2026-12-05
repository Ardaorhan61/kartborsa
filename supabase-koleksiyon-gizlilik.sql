-- 5 Aralık 2026 güvenlik: herkese açık koleksiyonlarda "ödediğim fiyat" (paid) ve "not" sızmasını kapatır.
-- Önce: koleksiyon okuma kuralı, profili show_collection olan herkesin TÜM sütunlarını (paid, note dahil) açıyordu.
-- Sonra: taban tabloyu yalnız sahibi okur; başkalarının açık koleksiyonu güvenli sütunlarla bir view üzerinden görünür.

-- 1) Başkalarının açık koleksiyonu için yalnız güvenli sütunlar (paid ve note YOK)
create or replace view public.koleksiyon_acik
  with (security_invoker = off) as
  select c.owner, c.card_id, c.qty, c.cond
  from public.collection c
  join public.profiles p on p.id = c.owner
  where p.show_collection;

grant select on public.koleksiyon_acik to anon, authenticated;

-- 2) Taban tablo artık yalnız sahibine okunur (paid/note kimseye sızmaz)
drop policy if exists "koleksiyon okuma" on public.collection;
create policy "koleksiyon okuma" on public.collection for select to anon, authenticated
  using (owner = auth.uid());
