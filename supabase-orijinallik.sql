-- KartBorsa: orijinallik kontrolü, 2. sürüm (15 Aralık 2026). Supabase SQL Editor'de çalıştırılır; tekrar çalıştırmak zarar vermez.
-- Mevcut ilanların hiçbir verisini değiştirmez (hepsi orj='yok' olur ve yayında kalır). Yeni derecesiz TEK KART ilanı kontrolsüz yayınlanamaz.
-- Dereceli kartlar (sertifika numarası zorunlu) ve kapalı ürünler kapsam dışıdır.
alter table public.listings add column if not exists orj text not null default 'yok';
alter table public.listings add column if not exists orj_ozet jsonb;
alter table public.listings add column if not exists orj_not text;
alter table public.listings add column if not exists arka_url text;
alter table public.listings add column if not exists orj_foto jsonb;
alter table public.listings drop constraint if exists listings_orj_check;
alter table public.listings add constraint listings_orj_check check (orj in ('yok','gecti','inceleme','onay','red'));
alter table public.listings drop constraint if exists listings_orj_boyut;
alter table public.listings add constraint listings_orj_boyut check ((orj_ozet is null or pg_column_size(orj_ozet) < 3000)
  and (orj_foto is null or pg_column_size(orj_foto) < 2000) and (orj_not is null or char_length(orj_not) <= 200));
alter table public.listings drop constraint if exists listings_arka_url_guvenli;
alter table public.listings add constraint listings_arka_url_guvenli check (arka_url is null or (char_length(arka_url) <= 300 and
  arka_url like 'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || owner::text || '/%'));
alter table public.listings drop constraint if exists listings_status_check;
alter table public.listings add constraint listings_status_check check (status in ('active','sold','inceleme'));

-- kişiye özel kod: satıcı kâğıda yazıp kartın yanına koyar (24 saat geçerli); tablolara siteden doğrudan erişilemez
create table if not exists public.kb_orj_kod (user_id uuid primary key references auth.users(id) on delete cascade, kod text not null, zaman timestamptz not null default now());
alter table public.kb_orj_kod enable row level security;
revoke all on public.kb_orj_kod from anon, authenticated;
-- reddedilen ilanların kaydı: ilan silinse de kalır, satıcının sonraki ilanları incelemeye düşer
create table if not exists public.kb_orj_red (id bigserial primary key, owner uuid not null references auth.users(id) on delete cascade, card_id text, zaman timestamptz not null default now());
alter table public.kb_orj_red enable row level security;
revoke all on public.kb_orj_red from anon, authenticated;

create or replace function public.kb_orj_kod_al() returns text language plpgsql security definer set search_path = public as $f$
declare k text;
begin
  if auth.uid() is null then raise exception 'Önce giriş yap.'; end if;
  select kod into k from public.kb_orj_kod where user_id = auth.uid() and zaman > now() - interval '12 hours';
  if k is null then
    k := 'KB-' || translate(upper(substr(md5(gen_random_uuid()::text), 1, 4)), '01', 'XY');
    insert into public.kb_orj_kod (user_id, kod, zaman) values (auth.uid(), k, now()) on conflict (user_id) do update set kod = excluded.kod, zaman = excluded.zaman;
  end if;
  return k;
end $f$;
revoke all on function public.kb_orj_kod_al() from public, anon;
grant execute on function public.kb_orj_kod_al() to authenticated;

create or replace function public.listings_orj() returns trigger language plpgsql security definer set search_path = public as $f$
declare yeniden boolean; neden text[] := '{}'; kok text; u text; k text; iz text; yon boolean := public.kb_yonetici_mi();
begin
  if tg_op = 'UPDATE' and (auth.uid() is null or current_setting('kb.orj', true) = '1' or (yon and new.owner <> auth.uid()) or (yon and new.orj in ('onay','red') and new.orj is distinct from old.orj)) then
    if new.orj = 'onay' and new.orj_ozet is not null then new.orj_ozet := new.orj_ozet - 'neden'; end if;  -- inceleme sebebi alıcıya görünmesin
    return new;  -- yönetici kararı ya da veritabanının kendi işi
  end if;
  if tg_op = 'INSERT' then
    new.orj_not := null;
    if new.kind in ('kapali','lot','artirma') or new.grade_co is not null then
      new.orj := 'yok'; new.orj_ozet := null; new.arka_url := null; new.orj_foto := null;
      if new.status = 'inceleme' then new.status := 'active'; end if;
      return new;
    end if;
    if new.orj not in ('gecti','inceleme') or new.photo_url is null or new.arka_url is null or new.orj_ozet is null then
      raise exception 'Kart satmak için önce orijinallik kontrolünden geçmelisin. Sayfayı yenileyip yeniden dene.';
    end if;
    yeniden := true;
  else
    if old.kind = 'kart' and new.card_id is distinct from old.card_id then raise exception 'İlanın kartı değiştirilemez; ilanı silip yeniden aç.'; end if;
    if (new.grade_co is null) <> (old.grade_co is null) or new.kind is distinct from old.kind then raise exception 'İlanın türü değiştirilemez; ilanı silip yeniden aç.'; end if;
    yeniden := new.orj in ('gecti','inceleme') and new.orj_ozet is not null and new.photo_url is not null and new.arka_url is not null
               and new.photo_url is distinct from old.photo_url and new.arka_url is distinct from old.arka_url and old.kind = 'kart' and old.grade_co is null;
    if not yeniden then
      new.orj := old.orj; new.orj_ozet := old.orj_ozet; new.orj_not := old.orj_not; new.arka_url := old.arka_url; new.orj_foto := old.orj_foto;
      if old.orj <> 'yok' then new.photo_url := old.photo_url; end if;
      if old.status = 'inceleme' or new.status = 'inceleme' then new.status := old.status; end if;
      -- otomatik geçmiş ilanın fiyatı sonradan 1.000 ₺ ve üstüne çıkarsa yönetici bakar
      if old.orj = 'gecti' and new.price >= 1000 and old.price < 1000 and new.status = 'active' and not yon then
        new.orj := 'inceleme'; new.status := 'inceleme'; new.orj_ozet := coalesce(new.orj_ozet, '{}') || '{"neden":["deger"]}';
      end if;
      return new;
    end if;
  end if;

  -- yeni ya da yenilenen kontrol: fotoğraflar sahibinin klasöründen olmalı
  new.orj_not := null;
  if jsonb_typeof(new.orj_ozet) <> 'object' or jsonb_typeof(coalesce(new.orj_foto, '{}')) <> 'object' then raise exception 'Kontrol bilgisi okunamadı.'; end if;
  kok := 'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || new.owner::text || '/';
  select coalesce(jsonb_object_agg(e.key, e.value), '{}') into new.orj_foto from jsonb_each_text(coalesce(new.orj_foto, '{}')) e where e.key in ('egik','kenar','kod');
  for u in select value from jsonb_each_text(new.orj_foto) loop
    if u is null or char_length(u) > 300 or not starts_with(u, kok) then raise exception 'Kontrol fotoğrafı KartBorsa''ya yüklenmiş olmalı.'; end if;
  end loop;
  if not (new.orj_foto ? 'egik') then raise exception 'Eğik fotoğraf eksik. Sayfayı yenileyip yeniden dene.'; end if;
  if new.price >= 1000 and not (new.orj_foto ? 'kenar' and new.orj_foto ? 'kod') then raise exception '1.000 ₺ ve üstü kartlarda kenar ve kod fotoğrafı da gerekli.'; end if;

  -- sunucunun kendi bildiği uyarılar (siteden değiştirilemez)
  if new.orj = 'inceleme' then neden := neden || 'otomatik'::text; end if;
  if new.price >= 1000 then neden := neden || 'deger'::text; end if;
  if not exists (select 1 from public.listings l where l.owner = new.owner and l.orj in ('gecti','onay') and l.status in ('active','sold')) then neden := neden || 'ilk'::text; end if;
  if tg_op = 'UPDATE' and old.orj in ('inceleme','red') or exists (select 1 from public.kb_orj_red r where r.owner = new.owner and r.zaman > now() - interval '180 days') then neden := neden || 'red'::text; end if;
  iz := new.orj_ozet #>> '{on,iz}';
  if iz is null or iz !~ '^[0-9a-f]{16}$' then neden := neden || 'iz'::text; new.orj_ozet := new.orj_ozet - 'iz';
  else
    new.orj_ozet := new.orj_ozet || jsonb_build_object('iz', iz);
    if exists (select 1 from public.listings l where l.id is distinct from new.id and case when l.orj_ozet ->> 'iz' ~ '^[0-9a-f]{16}$'
               then bit_count(('x' || (l.orj_ozet ->> 'iz'))::bit(64) # ('x' || iz)::bit(64)) <= 4 else false end) then neden := neden || 'ayni'::text; end if;
  end if;
  if new.orj_foto ? 'kod' then select kod into k from public.kb_orj_kod where user_id = new.owner and zaman > now() - interval '24 hours'; end if;
  if yon then neden := array(select x from unnest(neden) x where x in ('otomatik','ayni')); end if;  -- yöneticinin kendi ilanı
  new.orj := case when cardinality(neden) > 0 then 'inceleme' else 'gecti' end;
  new.orj_ozet := (new.orj_ozet - 'neden' - 'kod') || jsonb_build_object('neden', to_jsonb(neden), 'kod', k);
  if new.orj = 'inceleme' then new.status := 'inceleme'; elsif tg_op = 'INSERT' or old.status = 'inceleme' then new.status := 'active'; end if;
  return new;
end $f$;
revoke all on function public.listings_orj() from public, anon, authenticated;
drop trigger if exists listings_orj on public.listings;
create trigger listings_orj before insert or update on public.listings for each row execute function public.listings_orj();

-- haber: yeni inceleme → yöneticiye; karar → satıcıya. Red kaydı burada tutulur.
create or replace function public.listings_orj_haber() returns trigger language plpgsql security definer set search_path = public as $f$
declare y record;
begin
  if new.orj = 'inceleme' and (tg_op = 'INSERT' or old.orj <> 'inceleme') then
    for y in select user_id from public.kb_yonetici loop
      perform public.kb_bildir(y.user_id, 'sistem', 'İncelenecek ilan: ' || new.card_name, 'Yönetim → Orijinallik sekmesinden fotoğraflara bak.',
        'https://www.kartborsa.com/?sayfa=yonetim', new.card_id, 'İncelenecek ilan: ' || new.card_name, 'Yeni bir ilan orijinallik incelemesi bekliyor: <b>' || kb_esc(new.card_name) || '</b>.', 'Siteye git');
    end loop;
  elsif tg_op = 'UPDATE' and new.orj in ('onay','red') and old.orj is distinct from new.orj then
    if new.orj = 'red' then insert into public.kb_orj_red (owner, card_id) values (new.owner, new.card_id); end if;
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

-- 3 farklı üye "sahte" diye şikayet ederse tek kart ilanı yayından alınıp incelemeye düşer
create or replace function public.sikayet_orj() returns trigger language plpgsql security definer set search_path = public as $f$
begin
  if new.tur = 'ilan' and new.sebep = 'sahte' and (select count(distinct sikayet_eden) from public.sikayetler where tur = 'ilan' and hedef_id = new.hedef_id and sebep = 'sahte' and durum = 'acik') >= 3 then
    perform set_config('kb.orj', '1', true);
    update public.listings set orj = 'inceleme', status = 'inceleme', orj_ozet = coalesce(orj_ozet, '{}') || '{"neden":["sikayet"]}'
      where id::text = new.hedef_id and status = 'active' and kind = 'kart' and grade_co is null;
    perform set_config('kb.orj', '', true);
  end if;
  return null;
end $f$;
revoke all on function public.sikayet_orj() from public, anon, authenticated;
drop trigger if exists sikayet_orj on public.sikayetler;
create trigger sikayet_orj after insert on public.sikayetler for each row execute function public.sikayet_orj();

-- incelemedeki ya da reddedilmiş ilanı ve fotoğraflarını yalnız sahibi ve yönetici okuyabilir (eskiden kural "herkes okur: true" idi)
drop policy if exists "herkes okur" on public.listings;
create policy "herkes okur" on public.listings for select using (status <> 'inceleme' or owner = auth.uid() or public.kb_yonetici_mi());
