-- KartBorsa: ziyaretçi sayacı (16 Aralık 2026). Supabase SQL Editor'de çalıştırılır; tekrar çalıştırmak zarar vermez.
-- Kişi değil, yalnız günlük toplam tutulur: IP, kullanıcı, cihaz kimliği, çerez YOK.
-- Sayıları yalnız ArdaOrhan61 hesabı (3ce1d5d7-…) görür; başka biri yönetici yapılsa bile göremez. Kural veritabanında.
create table if not exists public.kb_ziyaret_sayac (
  gun date not null, olay text not null check (olay in ('ziyaret','yeni','uye')),
  kaynak text not null check (kaynak ~ '^[a-z0-9-]{1,24}$'), cihaz text not null check (cihaz in ('telefon','tablet','bilgisayar')),
  sayi integer not null default 0, primary key (gun, olay, kaynak, cihaz));
alter table public.kb_ziyaret_sayac enable row level security;
revoke all on public.kb_ziyaret_sayac from public, anon, authenticated;

create or replace function public.kb_say(p_olay text, p_kaynak text, p_cihaz text) returns void language plpgsql security definer set search_path = public as $f$
declare g date := (now() at time zone 'Europe/Istanbul')::date; k text := lower(coalesce(p_kaynak, ''));
begin
  if p_olay is null or p_olay not in ('ziyaret','yeni','uye') or p_cihaz is null or p_cihaz not in ('telefon','tablet','bilgisayar') then return; end if;
  if k !~ '^[a-z0-9-]{1,24}$' then k := 'diger'; end if;
  -- uydurma kaynaklarla tablo şişirilemesin: günde en çok 60 farklı kaynak
  if not exists (select 1 from public.kb_ziyaret_sayac where gun = g and kaynak = k)
     and (select count(distinct kaynak) from public.kb_ziyaret_sayac where gun = g) >= 60 then k := 'diger'; end if;
  insert into public.kb_ziyaret_sayac as s (gun, olay, kaynak, cihaz, sayi) values (g, p_olay, k, p_cihaz, 1)
    on conflict (gun, olay, kaynak, cihaz) do update set sayi = s.sayi + 1 where s.sayi < 1000000;
end $f$;
revoke all on function public.kb_say(text, text, text) from public;
grant execute on function public.kb_say(text, text, text) to anon, authenticated;

create or replace function public.kb_ziyaret_ozet() returns jsonb language plpgsql stable security definer set search_path = public as $f$
begin
  if auth.uid() is distinct from '3ce1d5d7-d228-41fd-829a-e3ac58c08d26'::uuid or not public.kb_yonetici_mi() then raise exception 'Bu bilgi yalnız site sahibine açık.'; end if;
  return jsonb_build_object('bugun', (now() at time zone 'Europe/Istanbul')::date,
    'satir', coalesce((select jsonb_agg(jsonb_build_array(gun, olay, kaynak, cihaz, sayi) order by gun) from public.kb_ziyaret_sayac
      where gun > (now() at time zone 'Europe/Istanbul')::date - 90), '[]'));
end $f$;
revoke all on function public.kb_ziyaret_ozet() from public, anon;
grant execute on function public.kb_ziyaret_ozet() to authenticated;
