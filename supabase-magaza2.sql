-- KartBorsa: Mağaza vitrini ek özellikleri (2 Aralık 2026 akşam)
-- Diğer sitelerden esinlenildi: TCGplayer mağaza sayfası (ilanlar + yorumlar tek yerde), Etsy Plus (kapak görseli,
-- öne çıkan ürünler, renk teması), Cardmarket (tatil modu, işletme belgesiyle doğrulama), eBay (kampanya / indirim araçları).

alter table public.magazalar add column if not exists kapak_url text check (kapak_url is null or (char_length(kapak_url) <= 300 and kapak_url ~ '^https://[^\s"''<>\\]+$'));
alter table public.magazalar add column if not exists calisma_saatleri text check (char_length(calisma_saatleri) <= 120);
alter table public.magazalar add column if not exists kargo_bilgi text check (char_length(kargo_bilgi) <= 200);
alter table public.magazalar add column if not exists elden_teslim boolean not null default false;
alter table public.magazalar add column if not exists tatil boolean not null default false;
-- Vitrin Pro alanları (sitede sadece Pro mağazalarda gösterilir)
alter table public.magazalar add column if not exists renk text check (renk is null or renk ~ '^#[0-9a-fA-F]{6}$');
alter table public.magazalar add column if not exists kampanya text check (char_length(kampanya) <= 120);
alter table public.magazalar add column if not exists one_cikan uuid[] not null default '{}' check (cardinality(one_cikan) <= 6);

-- Mağaza takibi: takipçiler, Pro mağaza yeni ilan koyunca bildirim alır
create table if not exists public.magaza_takip (
  magaza     uuid not null references public.magazalar(id) on delete cascade,
  kullanici  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (magaza, kullanici)
);
alter table public.magaza_takip enable row level security;
revoke all on public.magaza_takip from anon, authenticated;
grant select, insert, delete on public.magaza_takip to authenticated;
drop policy if exists takip_kendi_gorur on public.magaza_takip;
create policy takip_kendi_gorur on public.magaza_takip for select to authenticated using (kullanici = auth.uid() or public.kb_yonetici_mi());
drop policy if exists takip_kendi_ekler on public.magaza_takip;
create policy takip_kendi_ekler on public.magaza_takip for insert to authenticated with check (kullanici = auth.uid());
drop policy if exists takip_kendi_siler on public.magaza_takip;
create policy takip_kendi_siler on public.magaza_takip for delete to authenticated using (kullanici = auth.uid());

-- takipçi sayısı herkese açık (kimin takip ettiği gizli)
create or replace function public.magaza_takipci(m uuid) returns integer language sql stable security definer set search_path = public as $f$
  select count(*)::int from public.magaza_takip where magaza = m;
$f$;
revoke all on function public.magaza_takipci(uuid) from public;
grant execute on function public.magaza_takipci(uuid) to anon, authenticated;

-- Pro mağaza yeni ilan açınca takipçilere bildirim (günde en fazla 1 bildirim / takipçi)
create or replace function public.magaza_yeni_ilan() returns trigger language plpgsql security definer set search_path = public as $f$
declare mg record; t record;
begin
  if new.status <> 'active' then return new; end if;
  select * into mg from public.magazalar where owner = new.owner and durum = 'aktif' and bitis > now() and paket = 'pro' and not tatil;
  if not found then return new; end if;
  for t in select kullanici from public.magaza_takip where magaza = mg.id and kullanici <> new.owner loop
    if exists (select 1 from public.bildirimler where user_id = t.kullanici and tur = 'sistem'
               and link = 'https://www.kartborsa.com/?magaza=' || mg.slug and created_at > now() - interval '20 hours') then continue; end if;
    insert into public.bildirimler (user_id, tur, baslik, metin, link, card_id)
      values (t.kullanici, 'sistem', left('🏪 ' || mg.ad || ' yeni kart ekledi: ' || new.card_name, 200),
              left(kb_tl(new.price) || ' · ' || coalesce(new.cond,''), 600), 'https://www.kartborsa.com/?magaza=' || mg.slug, new.card_id);
  end loop;
  return new;
exception when others then raise warning 'mağaza bildirimi yazılamadı: %', sqlerrm; return new;
end $f$;
drop trigger if exists magaza_yeni_ilan on public.listings;
create trigger magaza_yeni_ilan after insert on public.listings for each row execute function public.magaza_yeni_ilan();
