-- KartBorsa: yönetici yetkileri (1 Aralık 2026)
-- Yöneticiler public.kb_yonetici tablosundakilerdir (ArdaOrhan61 = 3ce1d5d7-d228-41fd-829a-e3ac58c08d26).
-- Yönetici: herkesin ilanını/takasını/aranan ilanını/herkese açık destesini kaldırabilir, yorum silebilir,
-- profil düzeltebilir, ilan fotoğrafı silebilir, kullanıcı engelleyebilir, site özetini görebilir.
-- Yönetici olmayan hiç kimse bunları yapamaz: kurallar veritabanında, sadece butonları gizlemek değil.

-- 0) yönetici mi?
create or replace function public.kb_yonetici_mi(u uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = public as $$
  select u is not null and exists (select 1 from public.kb_yonetici where user_id = u)
$$;
revoke all on function public.kb_yonetici_mi(uuid) from public;
grant execute on function public.kb_yonetici_mi(uuid) to anon, authenticated;

-- 1) yöneticinin ek yetkileri (mevcut "kendi kaydın" kurallarına ek)
drop policy if exists yonetici_ilan_duzenler on public.listings;
create policy yonetici_ilan_duzenler on public.listings for update to authenticated using (public.kb_yonetici_mi()) with check (public.kb_yonetici_mi());
drop policy if exists yonetici_ilan_siler on public.listings;
create policy yonetici_ilan_siler on public.listings for delete to authenticated using (public.kb_yonetici_mi());

drop policy if exists yonetici_yorum_siler on public.reviews;
create policy yonetici_yorum_siler on public.reviews for delete to authenticated using (public.kb_yonetici_mi());

drop policy if exists yonetici_takas_gorur on public.takas;
create policy yonetici_takas_gorur on public.takas for select to authenticated using (public.kb_yonetici_mi());
drop policy if exists yonetici_takas_duzenler on public.takas;
create policy yonetici_takas_duzenler on public.takas for update to authenticated using (public.kb_yonetici_mi()) with check (public.kb_yonetici_mi());
drop policy if exists yonetici_takas_siler on public.takas;
create policy yonetici_takas_siler on public.takas for delete to authenticated using (public.kb_yonetici_mi());

drop policy if exists yonetici_aranan_siler on public.aranan;
create policy yonetici_aranan_siler on public.aranan for delete to authenticated using (public.kb_yonetici_mi());

drop policy if exists yonetici_deste_siler on public.desteler;
create policy yonetici_deste_siler on public.desteler for delete to authenticated using (public.kb_yonetici_mi() and herkese_acik);

drop policy if exists yonetici_profil_duzenler on public.profiles;
create policy yonetici_profil_duzenler on public.profiles for update to authenticated using (public.kb_yonetici_mi()) with check (public.kb_yonetici_mi());

drop policy if exists yonetici_foto_siler on storage.objects;
create policy yonetici_foto_siler on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.kb_yonetici_mi());

-- 2) engellenen kullanıcılar: yeni ilan/yorum/teklif/takas/aranan/deste ekleyemez, profilini değiştiremez
create table if not exists public.kb_engel (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  sebep    text check (char_length(sebep) <= 300),
  yonetici uuid references auth.users(id) on delete set null,
  tarih    timestamptz not null default now()
);
alter table public.kb_engel enable row level security;
revoke all on public.kb_engel from anon, authenticated;
grant select on public.kb_engel to authenticated;
drop policy if exists engel_kendi on public.kb_engel;
create policy engel_kendi on public.kb_engel for select to authenticated using (user_id = auth.uid() or public.kb_yonetici_mi());

create or replace function public.kb_engel_kontrol() returns trigger language plpgsql security definer set search_path = public as $f$
begin
  if auth.uid() is not null and exists (select 1 from public.kb_engel where user_id = auth.uid()) then
    raise exception 'Hesabın KartBorsa yöneticisi tarafından engellendi. Bir yanlışlık olduğunu düşünüyorsan orhanarda2007@gmail.com adresine yaz.';
  end if;
  return new;
end $f$;
do $$ declare t text; begin
  foreach t in array array['listings','reviews','offers','takas','aranan','desteler'] loop
    execute format('drop trigger if exists kb_engel_kontrol on public.%I', t);
    execute format('create trigger kb_engel_kontrol before insert on public.%I for each row execute function public.kb_engel_kontrol()', t);
  end loop;
end $$;
drop trigger if exists kb_engel_kontrol_profil on public.profiles;
create trigger kb_engel_kontrol_profil before update on public.profiles for each row
  when (not public.kb_yonetici_mi()) execute function public.kb_engel_kontrol();

-- 3) yönetici işlemleri (her biri önce "yönetici mi?" diye bakar)
create or replace function public.kb_y_kontrol() returns void language plpgsql stable security definer set search_path = public as $f$
begin
  if not public.kb_yonetici_mi() then raise exception 'Bu işlem sadece KartBorsa yöneticisine açık.'; end if;
end $f$;

create or replace function public.kb_y_ozet() returns jsonb language plpgsql security definer set search_path = public as $f$
begin
  perform public.kb_y_kontrol();
  return jsonb_build_object(
    'kullanici', (select count(*) from public.profiles),
    'yeni_kullanici_7', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'aktif_ilan', (select count(*) from public.listings where status = 'active'),
    'satilan_ilan', (select count(*) from public.listings where status = 'sold'),
    'yeni_ilan_7', (select count(*) from public.listings where created_at > now() - interval '7 days'),
    'yorum', (select count(*) from public.reviews),
    'teklif', (select count(*) from public.offers),
    'acik_teklif', (select count(*) from public.offers where status in ('bekliyor','karsi')),
    'takas', (select count(*) from public.takas where status = 'active'),
    'aranan', (select count(*) from public.aranan where active),
    'deste', (select count(*) from public.desteler),
    'engelli', (select count(*) from public.kb_engel));
end $f$;

create or replace function public.kb_y_kullanicilar(ara text default '') returns table (
  id uuid, kullanici_adi text, sehir text, eposta text, kayit timestamptz, son_giris timestamptz,
  ilan bigint, engelli boolean, engel_sebep text, yonetici boolean)
language plpgsql security definer set search_path = public as $f$
begin
  perform public.kb_y_kontrol();
  return query
    select p.id, p.display_name, p.city, u.email::text, p.created_at, u.last_sign_in_at,
           (select count(*) from public.listings l where l.owner = p.id),
           e.user_id is not null, e.sebep, public.kb_yonetici_mi(p.id)
    from public.profiles p join auth.users u on u.id = p.id
    left join public.kb_engel e on e.user_id = p.id
    where coalesce(ara, '') = '' or p.display_name ilike '%' || ara || '%' or u.email ilike '%' || ara || '%' or p.city ilike '%' || ara || '%'
    order by p.created_at desc limit 200;
end $f$;

create or replace function public.kb_y_engelle(hedef uuid, sebep text default null, ilanlari_kaldir boolean default true) returns text
language plpgsql security definer set search_path = public as $f$
declare n int := 0;
begin
  perform public.kb_y_kontrol();
  if public.kb_yonetici_mi(hedef) then raise exception 'Yönetici hesabı engellenemez.'; end if;
  insert into public.kb_engel (user_id, sebep, yonetici) values (hedef, left(sebep, 300), auth.uid())
    on conflict (user_id) do update set sebep = excluded.sebep, yonetici = excluded.yonetici, tarih = now();
  if ilanlari_kaldir then
    update public.listings set status = 'sold' where owner = hedef and status = 'active'; get diagnostics n = row_count;
    begin update public.takas set status = 'closed' where owner = hedef and status = 'active'; exception when others then null; end;
    begin update public.aranan set active = false where owner = hedef and active; exception when others then null; end;
  end if;
  return format('Kullanıcı engellendi; %s ilan yayından kaldırıldı.', n);
end $f$;

create or replace function public.kb_y_engel_kaldir(hedef uuid) returns text
language plpgsql security definer set search_path = public as $f$
begin
  perform public.kb_y_kontrol();
  delete from public.kb_engel where user_id = hedef;
  return 'Engel kaldırıldı (ilanları kendisi yeniden açabilir).';
end $f$;

revoke all on function public.kb_y_kontrol(), public.kb_y_ozet(), public.kb_y_kullanicilar(text),
  public.kb_y_engelle(uuid, text, boolean), public.kb_y_engel_kaldir(uuid) from public, anon;
grant execute on function public.kb_y_ozet(), public.kb_y_kullanicilar(text),
  public.kb_y_engelle(uuid, text, boolean), public.kb_y_engel_kaldir(uuid) to authenticated;

select 'yönetici kurulumu tamam' as durum, public.kb_yonetici_mi('3ce1d5d7-d228-41fd-829a-e3ac58c08d26') as ardaorhan61_yonetici;
