-- KartBorsa: Şikayet et + Arkadaşını davet et (2 Aralık 2026 gece)

------------------------------------------------------------------
-- 1) ŞİKAYETLER: ilan, kullanıcı ve mağaza şikayeti; sadece yönetici görür
------------------------------------------------------------------
create table if not exists public.sikayetler (
  id            uuid primary key default gen_random_uuid(),
  sikayet_eden  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tur           text not null check (tur in ('ilan','kullanici','magaza')),
  hedef_id      text not null check (char_length(hedef_id) between 1 and 60),
  hedef_ad      text check (char_length(hedef_ad) <= 120),
  hedef_sahip   uuid references auth.users(id) on delete set null,
  sebep         text not null check (sebep in ('sahte','dolandirici','yaniltici','uygunsuz','spam','diger')),
  aciklama      text check (char_length(aciklama) <= 500),
  durum         text not null default 'acik' check (durum in ('acik','kapandi')),
  yonetici_notu text check (char_length(yonetici_notu) <= 300),
  created_at    timestamptz not null default now()
);
create index if not exists sikayetler_durum on public.sikayetler (durum, created_at desc);
create unique index if not exists sikayetler_tekrar on public.sikayetler (sikayet_eden, tur, hedef_id) where durum = 'acik';

alter table public.sikayetler enable row level security;
revoke all on public.sikayetler from anon, authenticated;
grant select, insert, update on public.sikayetler to authenticated;
drop policy if exists sikayet_ekle on public.sikayetler;
create policy sikayet_ekle on public.sikayetler for insert to authenticated with check (sikayet_eden = auth.uid());
drop policy if exists sikayet_gor on public.sikayetler;
create policy sikayet_gor on public.sikayetler for select to authenticated using (sikayet_eden = auth.uid() or public.kb_yonetici_mi());
drop policy if exists sikayet_yonetici on public.sikayetler;
create policy sikayet_yonetici on public.sikayetler for update to authenticated using (public.kb_yonetici_mi()) with check (public.kb_yonetici_mi());

-- kötüye kullanım sınırı + yöneticiye site içi bildirim
create or replace function public.sikayet_kontrol() returns trigger language plpgsql security definer set search_path = public as $f$
declare y record;
begin
  if tg_op = 'INSERT' then
    new.sikayet_eden := auth.uid(); new.durum := 'acik'; new.yonetici_notu := null; new.created_at := now();
    if (select count(*) from public.sikayetler where sikayet_eden = auth.uid() and created_at > now() - interval '24 hours') >= 15 then
      raise exception 'Bugün çok fazla şikayet gönderdin, yarın tekrar dene.';
    end if;
    if new.hedef_sahip = auth.uid() then raise exception 'Kendini şikayet edemezsin.'; end if;
    for y in select user_id from public.kb_yonetici loop
      insert into public.bildirimler (user_id, tur, baslik, metin, link)
        values (y.user_id, 'sistem', left('🚩 Yeni şikayet: ' || coalesce(new.hedef_ad, new.tur), 200),
                left(new.sebep || coalesce(' · ' || new.aciklama, ''), 600), 'https://www.kartborsa.com/?sayfa=yonetim');
    end loop;
  end if;
  return new;
end $f$;
drop trigger if exists sikayet_kontrol on public.sikayetler;
create trigger sikayet_kontrol before insert on public.sikayetler for each row execute function public.sikayet_kontrol();

------------------------------------------------------------------
-- 2) DAVET: kim kimi davet etti; sadece davet_kaydet() yazabilir
------------------------------------------------------------------
alter table public.profiles add column if not exists davet_eden uuid references auth.users(id) on delete set null;

create or replace function public.profiles_davet_koru() returns trigger language plpgsql security definer set search_path = public as $f$
begin
  if current_setting('kb.davet', true) is distinct from '1' then
    if tg_op = 'INSERT' then new.davet_eden := null; else new.davet_eden := old.davet_eden; end if;
  end if;
  return new;
end $f$;
drop trigger if exists profiles_davet_koru on public.profiles;
create trigger profiles_davet_koru before insert or update on public.profiles for each row execute function public.profiles_davet_koru();

-- yeni üye, davet bağlantısındaki kullanıcı adını kaydeder (hesap en fazla 7 günlükse, bir kez)
create or replace function public.davet_kaydet(kod text) returns text language plpgsql security definer set search_path = public as $f$
declare ben uuid := auth.uid(); eden uuid; n int; ad text;
begin
  if ben is null then return 'giris'; end if;
  if (select davet_eden from public.profiles where id = ben) is not null then return 'zaten'; end if;
  if not exists (select 1 from public.profiles where id = ben) then return 'profil_yok'; end if;
  if (select created_at from auth.users where id = ben) < now() - interval '7 days' then return 'eski_hesap'; end if;
  select count(*), min(id::text)::uuid into n, eden from public.profiles where lower(display_name) = lower(trim(kod));
  if n <> 1 or eden = ben then return 'bulunamadi'; end if;
  if (select created_at from auth.users where id = eden) >= (select created_at from auth.users where id = ben) then return 'bulunamadi'; end if;
  perform set_config('kb.davet', '1', true);
  update public.profiles set davet_eden = eden where id = ben;
  select display_name into ad from public.profiles where id = ben;
  insert into public.bildirimler (user_id, tur, baslik, metin, link)
    values (eden, 'sistem', left('🎉 ' || coalesce(ad, 'Yeni bir üye') || ' davetinle KartBorsa''ya katıldı', 200),
            'Davet ettiğin herkes rozetine sayılır (e-postasını onaylayınca).', 'https://www.kartborsa.com/?sayfa=profil');
  return 'ok';
end $f$;
revoke all on function public.davet_kaydet(text) from public, anon;
grant execute on function public.davet_kaydet(text) to authenticated;

-- davet sayısı herkese açık: sadece e-postasını onaylamış üyeler sayılır
create or replace function public.davet_sayisi(k uuid) returns integer language sql stable security definer set search_path = public as $f$
  select count(*)::int from public.profiles p join auth.users u on u.id = p.id
  where p.davet_eden = k and u.email_confirmed_at is not null;
$f$;
revoke all on function public.davet_sayisi(uuid) from public;
grant execute on function public.davet_sayisi(uuid) to anon, authenticated;
