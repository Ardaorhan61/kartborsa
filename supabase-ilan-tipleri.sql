-- === KartBorsa: ilan tipleri (açık artırma + lot) — 18 Aralık 2026 ===

-- 1) kind'i genişlet: 'artirma' (açık artırma), 'lot' (toplu satış)
do $kd$ declare cn text; begin
  select conname into cn from pg_constraint where conrelid='public.listings'::regclass and conname ilike '%kind%' limit 1;
  if cn is not null then execute 'alter table public.listings drop constraint '||quote_ident(cn); end if;
end $kd$;
alter table public.listings add constraint listings_kind_check check (kind in ('kart','kapali','artirma','lot'));

-- 2) yeni sütunlar
alter table public.listings add column if not exists bitis timestamptz;                                   -- açık artırma bitişi
alter table public.listings add column if not exists min_artis integer check (min_artis is null or min_artis between 1 and 1000000);  -- min teklif artışı
alter table public.listings add column if not exists lot_kartlar jsonb;                                    -- lot içindeki kartlar [{id,ad,set,adet,durum}]

-- 3) orijinallik tetikleyicisi: lot ve açık artırma da (kapalı gibi) fotoğraf-parmak izi kontrolünden muaf; satıcı fotoğrafı istenir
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

-- 4) açık artırma teklifleri
create table if not exists public.teklif_artirma (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  kullanici uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tutar integer not null check (tutar between 1 and 10000000),
  created_at timestamptz not null default now()
);
create index if not exists teklif_artirma_listing_idx on public.teklif_artirma(listing_id, tutar desc);
alter table public.teklif_artirma enable row level security;
drop policy if exists "teklif oku" on public.teklif_artirma;
create policy "teklif oku" on public.teklif_artirma for select to anon, authenticated using (true);
revoke insert, update, delete on public.teklif_artirma from anon, authenticated;

-- 5) teklif ver (doğrulamalı, SECURITY DEFINER)
create or replace function public.artirma_teklif_ver(p_listing uuid, p_tutar integer)
returns json language plpgsql security definer set search_path = public as $av$
declare l public.listings; mx integer; mx_user uuid; gereken integer;
begin
  if auth.uid() is null then raise exception 'Teklif vermek için giriş yap'; end if;
  if p_tutar is null or p_tutar < 1 or p_tutar > 10000000 then raise exception 'Geçerli bir teklif gir'; end if;
  select * into l from public.listings where id = p_listing;
  if not found then raise exception 'İlan bulunamadı'; end if;
  if l.kind <> 'artirma' then raise exception 'Bu ilan açık artırma değil'; end if;
  if l.status <> 'active' then raise exception 'İlan aktif değil'; end if;
  if l.owner = auth.uid() then raise exception 'Kendi açık artırmana teklif veremezsin'; end if;
  if l.bitis is null or l.bitis <= now() then raise exception 'Açık artırma sona erdi'; end if;
  select tutar, kullanici into mx, mx_user from public.teklif_artirma where listing_id = p_listing order by tutar desc, created_at asc limit 1;
  if mx is null then gereken := l.price; else gereken := mx + coalesce(l.min_artis, 1); end if;
  if mx_user = auth.uid() then raise exception 'Zaten en yüksek teklif sende'; end if;
  if p_tutar < gereken then raise exception 'En az % TL teklif vermelisin', gereken; end if;
  insert into public.teklif_artirma(listing_id, kullanici, tutar) values (p_listing, auth.uid(), p_tutar);
  if mx_user is not null and mx_user <> auth.uid() then
    begin
      insert into public.bildirimler(user_id, tur, baslik, metin, link, card_id)
      values (mx_user, 'sistem', 'Açık artırmada teklifin geçildi',
              l.card_name || ' açık artırmasında teklifin geçildi. İstersen yeniden teklif ver.', '', l.card_id);
    exception when others then null; end;
  end if;
  return json_build_object('ok', true, 'gereken', gereken, 'tutar', p_tutar, 'bitis', l.bitis);
end $av$;
revoke all on function public.artirma_teklif_ver(uuid, integer) from public, anon;
grant execute on function public.artirma_teklif_ver(uuid, integer) to authenticated;
