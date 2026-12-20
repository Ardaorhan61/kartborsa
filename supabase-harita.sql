-- KartBorsa: dükkan ve etkinlik haritası (20 Aralık 2026)
-- 1) magazalar tablosuna harita konumu (lat/lng). Mağaza sahibi kendi dükkanının yerini haritada işaretler.
-- 2) etkinlikler tablosu: turnuva, buluşma, takas günü, lansman. Herkes öneri gönderebilir; yayına yalnız yönetici alır.
--    Yönetici (kb_yonetici_mi) eklediği etkinlik doğrudan yayına girer.
-- Tekrar çalıştırmak güvenlidir (if not exists / drop if exists).

-- 1) mağaza konumu
alter table public.magazalar add column if not exists lat double precision check (lat is null or (lat between 35 and 43));
alter table public.magazalar add column if not exists lng double precision check (lng is null or (lng between 25 and 45.5));

-- 2) etkinlikler
create table if not exists public.etkinlikler (
  id          uuid primary key default gen_random_uuid(),
  ekleyen     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  baslik      text not null check (char_length(baslik) between 3 and 90),
  tur         text not null default 'turnuva' check (tur in ('turnuva','bulusma','takas','lansman','diger')),
  oyun        text not null default 'pokemon' check (oyun in ('pokemon','cyberpunk','magic','hepsi')),
  baslangic   timestamptz not null,
  bitis       timestamptz,
  sehir       text not null check (char_length(sehir) between 2 and 40),
  adres       text check (char_length(adres) <= 200),
  lat         double precision check (lat is null or (lat between 35 and 43)),
  lng         double precision check (lng is null or (lng between 25 and 45.5)),
  link        text check (link is null or (char_length(link) <= 300 and link ~ '^https://[^\s"''<>\\]+$')),
  aciklama    text check (char_length(aciklama) <= 600),
  ucret       text check (char_length(ucret) <= 40),
  durum       text not null default 'onay_bekliyor' check (durum in ('onay_bekliyor','yayinda','reddedildi')),
  created_at  timestamptz not null default now(),
  constraint etkinlik_tarih check (bitis is null or bitis >= baslangic)
);
create index if not exists etkinlikler_baslangic on public.etkinlikler (baslangic);

alter table public.etkinlikler enable row level security;
revoke all on public.etkinlikler from anon, authenticated;
grant select on public.etkinlikler to anon, authenticated;
grant insert, update, delete on public.etkinlikler to authenticated;

drop policy if exists etkinlik_gorur on public.etkinlikler;
create policy etkinlik_gorur on public.etkinlikler for select to anon, authenticated
  using (durum = 'yayinda' or ekleyen = auth.uid() or public.kb_yonetici_mi());
drop policy if exists etkinlik_ekler on public.etkinlikler;
create policy etkinlik_ekler on public.etkinlikler for insert to authenticated with check (ekleyen = auth.uid());
drop policy if exists etkinlik_duzenler on public.etkinlikler;
create policy etkinlik_duzenler on public.etkinlikler for update to authenticated
  using (public.kb_yonetici_mi() or (ekleyen = auth.uid() and durum = 'onay_bekliyor'))
  with check (public.kb_yonetici_mi() or ekleyen = auth.uid());
drop policy if exists etkinlik_siler on public.etkinlikler;
create policy etkinlik_siler on public.etkinlikler for delete to authenticated
  using (public.kb_yonetici_mi() or ekleyen = auth.uid());

-- yönetici olmayan: durum hep 'onay_bekliyor', ekleyen kendisi; bekleyen öneri en fazla 5; yöneticiye bildirim
create or replace function public.etkinlik_koru() returns trigger language plpgsql security definer set search_path = public as $f$
declare y uuid;
begin
  if not public.kb_yonetici_mi() then
    if tg_op = 'INSERT' then
      new.ekleyen := auth.uid();
      new.durum := 'onay_bekliyor';
      new.created_at := now();
      if (select count(*) from public.etkinlikler where ekleyen = auth.uid() and durum = 'onay_bekliyor') >= 5 then
        raise exception 'Onay bekleyen en fazla 5 etkinlik önerin olabilir.';
      end if;
    else
      new.ekleyen := old.ekleyen; new.durum := old.durum; new.created_at := old.created_at;
    end if;
  else
    if tg_op = 'INSERT' and new.ekleyen is null then new.ekleyen := auth.uid(); end if;
  end if;
  if tg_op = 'INSERT' and new.durum = 'onay_bekliyor' then
    for y in select user_id from public.kb_yonetici loop
      insert into public.bildirimler(user_id, tur, baslik, metin, link)
      values (y, 'sistem', 'Yeni etkinlik önerisi: ' || left(new.baslik, 80), new.sehir || ' · ' || to_char(new.baslangic at time zone 'Europe/Istanbul', 'DD.MM.YYYY HH24:MI'), '/?harita=1');
    end loop;
  end if;
  return new;
end $f$;
drop trigger if exists etkinlik_koru on public.etkinlikler;
create trigger etkinlik_koru before insert or update on public.etkinlikler for each row execute function public.etkinlik_koru();

drop trigger if exists kb_engel_kontrol on public.etkinlikler;
create trigger kb_engel_kontrol before insert on public.etkinlikler for each row execute function public.kb_engel_kontrol();
