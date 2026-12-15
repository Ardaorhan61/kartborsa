-- KartBorsa: orijinallik ön kontrolü (15 Aralık 2026). Supabase SQL Editor'de bir kez çalıştırılır; tekrar çalıştırmak zarar vermez.
-- Mevcut ilanların hiçbir verisini değiştirmez (hepsi orj='yok' olur ve yayında kalır). Yeni TEK KART ilanları (derecesiz) kontrolsüz yayınlanamaz.
-- Dereceli kartlar (sertifika numarası zorunlu) ve kapalı ürünler kapsam dışıdır.
alter table public.listings add column if not exists orj text not null default 'yok';
alter table public.listings add column if not exists orj_ozet jsonb;
alter table public.listings add column if not exists orj_not text;
alter table public.listings add column if not exists arka_url text;
alter table public.listings drop constraint if exists listings_orj_check;
alter table public.listings add constraint listings_orj_check check (orj in ('yok','gecti','inceleme','onay','red'));
alter table public.listings drop constraint if exists listings_orj_boyut;
alter table public.listings add constraint listings_orj_boyut check (
  (orj_ozet is null or pg_column_size(orj_ozet) < 2000) and (orj_not is null or char_length(orj_not) <= 200));
alter table public.listings drop constraint if exists listings_arka_url_guvenli;
alter table public.listings add constraint listings_arka_url_guvenli check (arka_url is null or (char_length(arka_url) <= 300 and
  arka_url like 'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || owner::text || '/%'));
alter table public.listings drop constraint if exists listings_status_check;
alter table public.listings add constraint listings_status_check check (status in ('active','sold','inceleme'));

create or replace function public.listings_orj() returns trigger language plpgsql security definer set search_path = public as $f$
declare yeniden boolean;
begin
  if tg_op = 'INSERT' then
    new.orj_not := null;
    if new.kind = 'kapali' or new.grade_co is not null then
      new.orj := 'yok'; new.orj_ozet := null; new.arka_url := null;
      if new.status = 'inceleme' then new.status := 'active'; end if;
      return new;
    end if;
    if new.orj not in ('gecti','inceleme') or new.photo_url is null or new.arka_url is null or new.orj_ozet is null then
      raise exception 'Kart satmak için önce orijinallik kontrolünden geçmelisin. Sayfayı yenileyip yeniden dene.';
    end if;
    if new.price >= 1000 then new.orj := 'inceleme'; end if;
    new.status := case when new.orj = 'inceleme' then 'inceleme' else 'active' end;
    return new;
  end if;
  -- yönetici her kararı verebilir; veritabanının kendi işleri (oturumsuz) etkilenmez
  if auth.uid() is null or public.kb_yonetici_mi() and new.owner <> auth.uid() then return new; end if;
  if public.kb_yonetici_mi() and new.orj in ('onay','red') then return new; end if;
  if new.card_id is distinct from old.card_id and old.kind = 'kart' then raise exception 'İlanın kartı değiştirilemez; ilanı silip yeniden aç.'; end if;
  if (new.grade_co is null) <> (old.grade_co is null) or new.kind is distinct from old.kind then raise exception 'İlanın türü değiştirilemez; ilanı silip yeniden aç.'; end if;
  yeniden := new.orj in ('gecti','inceleme') and new.orj_ozet is not null and new.photo_url is not null and new.arka_url is not null
             and new.photo_url is distinct from old.photo_url and new.arka_url is distinct from old.arka_url and old.kind = 'kart' and old.grade_co is null;
  if yeniden then
    new.orj_not := null;
    -- daha önce incelemeye düşmüş ya da reddedilmiş ilan yalnız yönetici onayıyla yayınlanır
    if old.orj in ('inceleme','red') or new.price >= 1000 then new.orj := 'inceleme'; end if;
    if new.orj = 'inceleme' then new.status := 'inceleme'; elsif old.status = 'inceleme' then new.status := 'active'; end if;
  else
    new.orj := old.orj; new.orj_ozet := old.orj_ozet; new.orj_not := old.orj_not; new.arka_url := old.arka_url;
    if old.orj <> 'yok' then new.photo_url := old.photo_url; end if;
    if old.status = 'inceleme' or new.status = 'inceleme' then new.status := old.status; end if;
    -- otomatik geçmiş ilanın fiyatı sonradan 1.000 ₺ ve üstüne çıkarsa yönetici bakar
    if old.orj = 'gecti' and new.price >= 1000 and old.price < 1000 and new.status = 'active' then new.orj := 'inceleme'; new.status := 'inceleme'; end if;
  end if;
  return new;
end $f$;
revoke all on function public.listings_orj() from public, anon, authenticated;
drop trigger if exists listings_orj on public.listings;
create trigger listings_orj before insert or update on public.listings for each row execute function public.listings_orj();

-- haber: yeni inceleme → yöneticiye; karar → satıcıya
create or replace function public.listings_orj_haber() returns trigger language plpgsql security definer set search_path = public as $f$
declare y record;
begin
  if new.orj = 'inceleme' and (tg_op = 'INSERT' or old.orj <> 'inceleme') then
    for y in select user_id from public.kb_yonetici loop
      perform public.kb_bildir(y.user_id, 'sistem', 'İncelenecek ilan: ' || new.card_name, 'Yönetim → Orijinallik sekmesinden fotoğraflara bak.',
        'https://www.kartborsa.com/?sayfa=yonetim', new.card_id, 'İncelenecek ilan: ' || new.card_name, 'Yeni bir ilan orijinallik incelemesi bekliyor: <b>' || kb_esc(new.card_name) || '</b>.', 'Siteye git');
    end loop;
  elsif tg_op = 'UPDATE' and new.orj in ('onay','red') and old.orj is distinct from new.orj then
    perform public.kb_bildir(new.owner, 'sistem', case when new.orj = 'onay' then 'İlanın yayında: ' else 'İlanın onaylanmadı: ' end || new.card_name,
      case when new.orj = 'onay' then 'Fotoğraflar incelendi, ilanın yayınlandı.' else coalesce(new.orj_not, 'Orijinalliği fotoğraflardan doğrulanamadı.') end,
      'https://www.kartborsa.com/', new.card_id, 'İlan incelemen tamamlandı: ' || new.card_name,
      case when new.orj = 'onay' then 'Fotoğraflar incelendi, <b>' else 'İncelenen ilanın onaylanmadı: <b>' end || kb_esc(new.card_name) || '</b>' || case when new.orj = 'onay' then ' ilanın yayınlandı.' else '. ' || kb_esc(coalesce(new.orj_not,'')) end, 'Siteye git');
  end if;
  return null;
end $f$;
revoke all on function public.listings_orj_haber() from public, anon, authenticated;
drop trigger if exists listings_orj_haber on public.listings;
create trigger listings_orj_haber after insert or update on public.listings for each row execute function public.listings_orj_haber();
