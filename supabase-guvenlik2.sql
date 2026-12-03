-- KartBorsa: saldırgan gözüyle güvenlik testi sonrası düzeltmeler (3 Aralık 2026)
-- Hepsi sadece kuralları sıkılaştırır; normal kullanım değişmez.

-- 1) Test ödemesi: alıcı kendi siparişini "ödendi" yapıp satıcının ilanını satıldı'ya düşüremesin.
--    Başarılı test ödemesini sadece yönetici yapabilir; alıcı yine kendi siparişini iptal edebilir.
create or replace function public.test_odeme(p_id uuid, p_basarili boolean) returns text
language plpgsql security definer set search_path = public as $f$
declare s public.siparisler; l public.listings;
begin
  if p_basarili and not public.kb_yonetici_mi() then
    raise exception 'Test ödemesi sadece KartBorsa yöneticisi tarafından yapılabilir.';
  end if;
  select * into s from public.siparisler where id = p_id and (alici = auth.uid() or public.kb_yonetici_mi()) for update;
  if not found then raise exception 'Sipariş bulunamadı.'; end if;
  if not s.test then raise exception 'Bu sipariş test siparişi değil.'; end if;
  if s.durum <> 'odeme_bekliyor' then raise exception 'Bu siparişin ödemesi zaten işlendi.'; end if;
  if not p_basarili then update public.siparisler set durum = 'iptal' where id = p_id; return 'iptal'; end if;
  select * into l from public.listings where id = s.listing_id for update;
  if not found or l.status <> 'active' or l.qty < s.adet then
    update public.siparisler set durum = 'iptal' where id = p_id;
    raise exception 'Kart bu arada satıldı, sipariş iptal edildi.';
  end if;
  update public.listings set qty = qty - s.adet, status = case when qty - s.adet = 0 then 'sold' else status end where id = l.id;
  update public.siparisler set durum = 'odendi', odeme_zamani = now() where id = p_id;
  return 'odendi';
end $f$;

-- profil adı değişince ilanlara taşıyan fonksiyon, ilan korumasına "bu benim" işareti versin
create or replace function public.profiles_sync() returns trigger language plpgsql security definer set search_path = public as $f$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
    perform set_config('kb.ad_sync', '1', true);
    update public.listings set seller_name = new.display_name, city = new.city,
      instagram = coalesce(nullif(new.instagram, ''), instagram), whatsapp = coalesce(nullif(new.whatsapp, ''), whatsapp)
      where owner = new.id;
    perform set_config('kb.ad_sync', '', true);
  end if;
  return new;
end $f$;

-- 2) İlanlarda satıcı adı taklidi ve tarih hilesi:
--    satıcı adı her zaman profildeki kullanıcı adıdır; ilan tarihi geleceğe/geçmişe ayarlanamaz
--    (ilanı hep en üstte tutma ve saatlik ilan sınırını aşma engellenir);
--    ilan fotoğrafı sadece sahibinin KartBorsa fotoğraf klasöründen olabilir (dış takip pikseli engellenir).
create or replace function public.listings_satici_koru() returns trigger
language plpgsql security definer set search_path = public as $f$
declare ad text;
begin
  -- profiles_sync ad değişikliğini ilanlara taşırken (kb.ad_sync=1) yeni adı kullan
  if current_setting('kb.ad_sync', true) is distinct from '1' then
    select display_name into ad from public.profiles where id = new.owner;
    if ad is not null then new.seller_name := ad; end if;
  end if;
  if tg_op = 'INSERT' then new.created_at := now(); new.updated_at := now(); end if;
  if new.photo_url is not null and new.photo_url not like
     'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || new.owner::text || '/%' then
    raise exception 'İlan fotoğrafı KartBorsa''ya yüklenmiş olmalı.';
  end if;
  return new;
end $f$;
drop trigger if exists listings_satici_koru on public.listings;
create trigger listings_satici_koru before insert or update on public.listings
  for each row execute function public.listings_satici_koru();

-- profil fotoğrafı ve mağaza logosu/kapağı da sadece sahibinin klasöründen
alter table public.profiles drop constraint if exists profiles_avatar_kendi;
alter table public.profiles add constraint profiles_avatar_kendi check (avatar_url is null or avatar_url like
  'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || id::text || '/%');
alter table public.magazalar drop constraint if exists magazalar_gorsel_kendi;
alter table public.magazalar add constraint magazalar_gorsel_kendi check (
  (logo_url is null or logo_url like 'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || owner::text || '/%')
  and (kapak_url is null or kapak_url like 'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || owner::text || '/%'));

-- 3) Kullanıcı adı taklidi: aynı ad (büyük/küçük harf farkıyla bile) iki kişide olamaz;
--    yönetici dışında kimse "KartBorsa", "Yönetici", "Admin", "Destek", "Borsi" gibi resmi görünen
--    ya da ArdaOrhan61'e benzeyen (ArdaOrhan6l, Arda0rhan61 …) bir ad alamaz.
create unique index if not exists profiles_ad_tekil on public.profiles (lower(display_name));
create or replace function public.profiles_ad_koru() returns trigger
language plpgsql security definer set search_path = public as $f$
declare sade text;
begin
  new.display_name := btrim(regexp_replace(new.display_name, '\s+', ' ', 'g'));
  if tg_op = 'UPDATE' and new.display_name is not distinct from old.display_name then return new; end if;
  if new.display_name ~ '[​-‏‪-‮⁠-⁤﻿]' then
    raise exception 'Kullanıcı adında görünmez karakter olamaz.';
  end if;
  if public.kb_yonetici_mi(new.id) then return new; end if;
  sade := translate(lower(new.display_name), '0134578|!ıİşçğüöâ@$', 'oieastbliiiscguoaas');
  -- rakamlar atılır: ArdaOrhan6l / Arda0rhan61 / Arda Orhan → ardaorhan…
  sade := regexp_replace(sade, '[^a-z]', '', 'g');
  if sade ~ '(kartborsa|yonetic|admin|moderat|destek|resmi|borsi|support)' or sade like 'ardaorhan%' then
    raise exception 'Bu kullanıcı adı alınamaz, lütfen başka bir ad seç.';
  end if;
  return new;
end $f$;
drop trigger if exists profiles_ad_koru on public.profiles;
create trigger profiles_ad_koru before insert or update of display_name on public.profiles
  for each row execute function public.profiles_ad_koru();

-- 4) Arkadaşlık isteği spamı: saatte en fazla 30 istek
create or replace function public.arkadaslik_limit() returns trigger
language plpgsql security definer set search_path = public as $f$
begin
  if (select count(*) from public.friendships where requester = auth.uid() and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Çok hızlı arkadaşlık isteği gönderiyorsun, biraz sonra tekrar dene.';
  end if;
  new.created_at := now();
  return new;
end $f$;
drop trigger if exists arkadaslik_limit on public.friendships;
create trigger arkadaslik_limit before insert on public.friendships
  for each row execute function public.arkadaslik_limit();
drop trigger if exists kb_engel_kontrol on public.friendships;
create trigger kb_engel_kontrol before insert on public.friendships
  for each row execute function public.kb_engel_kontrol();

-- 5) Bilgi sızıntısı: dışarıdan "kim kimden alışveriş yaptı" / "kim kimle arkadaş" sorulamasın
revoke all on function public.alisveris_var(uuid, uuid) from public, anon, authenticated;
create or replace function public.arkadas_mi(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $f$
  select a is not null and b is not null and (a = auth.uid() or b = auth.uid() or public.kb_yonetici_mi())
    and exists (select 1 from public.friendships f where f.status = 'accepted'
      and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a)));
$f$;

-- yönetici fonksiyonları giriş yapmamış ziyaretçiye hiç açık olmasın (içeride ayrıca yönetici kontrolü var)
revoke execute on function public.kb_y_magaza_durum(uuid, text, text), public.kb_y_magaza_onayla(uuid, integer),
  public.kb_y_magaza_ozet(), public.kb_y_magazalar() from public, anon;
