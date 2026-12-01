-- KartBorsa: Mağaza vitrinleri (2 Aralık 2026)
-- Paketler: Vitrin 499 TL/ay (yıllık 4.990 TL), Vitrin Pro 999 TL/ay (yıllık 9.990 TL). Ücretsiz dönem yok.
-- Akış: kullanıcı başvurur (durum = beklemede) → ödeme havale/EFT ile alınır → yönetici "Onayla" der
--       (durum = aktif, bitiş = bugün + 1 ya da 12 ay) → mağaza herkese görünür. Süresi biten mağaza kendiliğinden gizlenir.
-- Durum, bitiş tarihi ve ziyaret sayısını sadece yönetici değiştirebilir (kural veritabanında).

create table if not exists public.magazalar (
  id            uuid primary key default gen_random_uuid(),
  owner         uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
  ad            text not null check (char_length(ad) between 2 and 60),
  slug          text not null unique check (slug ~ '^[a-z0-9](-?[a-z0-9])+$' and char_length(slug) between 3 and 40),
  aciklama      text check (char_length(aciklama) <= 600),
  logo_url      text check (logo_url is null or (char_length(logo_url) <= 300 and logo_url ~ '^https://[^\s"''<>\\]+$')),
  sehir         text check (char_length(sehir) <= 40),
  adres         text check (char_length(adres) <= 200),
  instagram     text check (char_length(instagram) <= 40),
  whatsapp      text check (char_length(whatsapp) <= 20),
  web           text check (web is null or (char_length(web) <= 200 and web ~ '^https://[^\s"''<>\\]+$')),
  paket         text not null default 'vitrin' check (paket in ('vitrin','pro')),
  donem         text not null default 'aylik' check (donem in ('aylik','yillik')),
  durum         text not null default 'beklemede' check (durum in ('beklemede','aktif','askida','reddedildi')),
  bitis         timestamptz,
  yonetici_notu text check (char_length(yonetici_notu) <= 300),
  ziyaret       integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint magaza_iletisim check (coalesce(instagram,'') <> '' or coalesce(whatsapp,'') <> '')
);
create index if not exists magazalar_aktif_idx on public.magazalar (durum, bitis);

alter table public.magazalar enable row level security;
revoke all on public.magazalar from anon, authenticated;
grant select on public.magazalar to anon, authenticated;
grant insert, update, delete on public.magazalar to authenticated;

drop policy if exists magaza_herkes_gorur on public.magazalar;
create policy magaza_herkes_gorur on public.magazalar for select to anon, authenticated
  using ((durum = 'aktif' and bitis > now()) or owner = auth.uid() or public.kb_yonetici_mi());
drop policy if exists magaza_basvuru on public.magazalar;
create policy magaza_basvuru on public.magazalar for insert to authenticated with check (owner = auth.uid());
drop policy if exists magaza_kendi_duzenler on public.magazalar;
create policy magaza_kendi_duzenler on public.magazalar for update to authenticated
  using (owner = auth.uid() or public.kb_yonetici_mi()) with check (owner = auth.uid() or public.kb_yonetici_mi());
drop policy if exists magaza_kendi_siler on public.magazalar;
create policy magaza_kendi_siler on public.magazalar for delete to authenticated using (owner = auth.uid() or public.kb_yonetici_mi());

-- mağaza sahibi durum / bitiş / ziyaret / yönetici notunu değiştiremez; aktif mağazanın paketi yönetici olmadan değişmez
create or replace function public.magaza_koru() returns trigger language plpgsql security definer set search_path = public as $f$
begin
  if tg_op = 'UPDATE' and current_setting('kb.magaza_sayac', true) = '1' then
    new := old; new.ziyaret := old.ziyaret + 1; return new;   -- sadece magaza_ziyaret() çağırabilir
  end if;
  if not public.kb_yonetici_mi() then
    if tg_op = 'INSERT' then
      new.owner := auth.uid(); new.durum := 'beklemede'; new.bitis := null; new.ziyaret := 0; new.yonetici_notu := null;
    else
      new.owner := old.owner; new.durum := old.durum; new.bitis := old.bitis; new.ziyaret := old.ziyaret; new.yonetici_notu := old.yonetici_notu;
      new.created_at := old.created_at;
      if old.durum = 'aktif' and old.bitis > now() then new.paket := old.paket; new.donem := old.donem; end if;
      if old.durum = 'reddedildi' or (old.durum = 'aktif' and old.bitis <= now()) then new.durum := 'beklemede'; end if; -- yeniden başvuru / yenileme
    end if;
  end if;
  new.slug := lower(new.slug);
  new.updated_at := now();
  return new;
end $f$;
drop trigger if exists magaza_koru on public.magazalar;
create trigger magaza_koru before insert or update on public.magazalar for each row execute function public.magaza_koru();

-- engelli kullanıcı mağaza başvurusu yapamaz (kb_engel_kontrol supabase-yonetici.sql'de)
drop trigger if exists kb_engel_kontrol on public.magazalar;
create trigger kb_engel_kontrol before insert on public.magazalar for each row execute function public.kb_engel_kontrol();

-- mağaza sayfası açılınca ziyaret sayacı (sadece aktif mağazalar)
create or replace function public.magaza_ziyaret(s text) returns void language plpgsql security definer set search_path = public as $f$
begin
  perform set_config('kb.magaza_sayac', '1', true);
  update public.magazalar set ziyaret = ziyaret + 1 where slug = lower(s) and durum = 'aktif' and bitis > now();
  perform set_config('kb.magaza_sayac', '', true);
end $f$;
revoke all on function public.magaza_ziyaret(text) from public;
grant execute on function public.magaza_ziyaret(text) to anon, authenticated;

-- adres uygun mu? (başvuru formunda anlık kontrol)
create or replace function public.magaza_slug_bos(s text) returns boolean language sql stable security definer set search_path = public as $f$
  select not exists (select 1 from public.magazalar where slug = lower(s) and owner is distinct from auth.uid());
$f$;
revoke all on function public.magaza_slug_bos(text) from public;
grant execute on function public.magaza_slug_bos(text) to anon, authenticated;

-- yönetici: tüm mağazalar + sahibinin e-postası (ödeme bilgisini göndermek için)
create or replace function public.kb_y_magazalar() returns table (
  id uuid, owner uuid, ad text, slug text, sehir text, paket text, donem text, durum text, bitis timestamptz,
  ziyaret integer, yonetici_notu text, created_at timestamptz, kullanici_adi text, eposta text, instagram text, whatsapp text)
language plpgsql security definer set search_path = public as $f$
begin
  perform public.kb_y_kontrol();
  return query
    select m.id, m.owner, m.ad, m.slug, m.sehir, m.paket, m.donem, m.durum, m.bitis, m.ziyaret, m.yonetici_notu, m.created_at,
           p.display_name, u.email::text, m.instagram, m.whatsapp
    from public.magazalar m left join public.profiles p on p.id = m.owner join auth.users u on u.id = m.owner
    order by (m.durum = 'beklemede') desc, m.created_at desc;
end $f$;
revoke all on function public.kb_y_magazalar() from public;
grant execute on function public.kb_y_magazalar() to authenticated;

-- yönetici: ödeme alındı → aktif et / süre uzat (ay = 1 ya da 12). Süre, bitmemişse mevcut bitişin üstüne eklenir.
create or replace function public.kb_y_magaza_onayla(m uuid, ay integer) returns timestamptz
language plpgsql security definer set search_path = public as $f$
declare yeni timestamptz;
begin
  perform public.kb_y_kontrol();
  if ay not in (1, 12) then raise exception 'Süre 1 ya da 12 ay olmalı.'; end if;
  update public.magazalar set durum = 'aktif', yonetici_notu = null,
         bitis = greatest(coalesce(bitis, now()), now()) + make_interval(months => ay)
   where id = m returning bitis into yeni;
  if yeni is null then raise exception 'Mağaza bulunamadı.'; end if;
  return yeni;
end $f$;
revoke all on function public.kb_y_magaza_onayla(uuid, integer) from public;
grant execute on function public.kb_y_magaza_onayla(uuid, integer) to authenticated;

-- yönetici: askıya al / reddet (not ile) / tekrar beklemeye al
create or replace function public.kb_y_magaza_durum(m uuid, yeni_durum text, notu text default null) returns void
language plpgsql security definer set search_path = public as $f$
begin
  perform public.kb_y_kontrol();
  if yeni_durum not in ('beklemede','askida','reddedildi') then raise exception 'Geçersiz durum.'; end if;
  update public.magazalar set durum = yeni_durum, yonetici_notu = left(notu, 300) where id = m;
  if not found then raise exception 'Mağaza bulunamadı.'; end if;
end $f$;
revoke all on function public.kb_y_magaza_durum(uuid, text, text) from public;
grant execute on function public.kb_y_magaza_durum(uuid, text, text) to authenticated;

-- yönetici özetine mağaza sayıları
create or replace function public.kb_y_magaza_ozet() returns jsonb language plpgsql security definer set search_path = public as $f$
begin
  perform public.kb_y_kontrol();
  return jsonb_build_object(
    'aktif', (select count(*) from public.magazalar where durum = 'aktif' and bitis > now()),
    'pro', (select count(*) from public.magazalar where durum = 'aktif' and bitis > now() and paket = 'pro'),
    'bekleyen', (select count(*) from public.magazalar where durum = 'beklemede'),
    'aylik_gelir', (select coalesce(sum(case when paket = 'pro' then (case when donem = 'yillik' then 9990/12.0 else 999 end)
                                              else (case when donem = 'yillik' then 4990/12.0 else 499 end) end), 0)::int
                     from public.magazalar where durum = 'aktif' and bitis > now()));
end $f$;
revoke all on function public.kb_y_magaza_ozet() from public;
grant execute on function public.kb_y_magaza_ozet() to authenticated;
