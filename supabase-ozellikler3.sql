-- === KartBorsa: deste beğeni, ilan görüntülenme, push aboneliği — 18 Aralık 2026 ===

-- 1) Deste beğenileri
create table if not exists public.deste_begeni (
  deste_id uuid not null references public.desteler(id) on delete cascade,
  user_id  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (deste_id, user_id)
);
alter table public.deste_begeni enable row level security;
drop policy if exists "begeni oku" on public.deste_begeni;
create policy "begeni oku" on public.deste_begeni for select to anon, authenticated using (true);
drop policy if exists "begeni ekle" on public.deste_begeni;
create policy "begeni ekle" on public.deste_begeni for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "begeni sil" on public.deste_begeni;
create policy "begeni sil" on public.deste_begeni for delete to authenticated using (user_id = auth.uid());

-- 2) İlan görüntülenme sayacı (satıcı istatistikleri)
create table if not exists public.ilan_goruntulenme (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  sayi integer not null default 0
);
alter table public.ilan_goruntulenme enable row level security;
drop policy if exists "gor oku" on public.ilan_goruntulenme;
create policy "gor oku" on public.ilan_goruntulenme for select to anon, authenticated using (true);
revoke insert, update, delete on public.ilan_goruntulenme from anon, authenticated;
create or replace function public.ilan_gor(p_listing uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.ilan_goruntulenme(listing_id, sayi) values (p_listing, 1)
  on conflict (listing_id) do update set sayi = public.ilan_goruntulenme.sayi + 1;
end $$;
revoke all on function public.ilan_gor(uuid) from public;
grant execute on function public.ilan_gor(uuid) to anon, authenticated;

-- 3) Push bildirim aboneliği (gönderim VAPID özel anahtarı eklenince başlar)
create table if not exists public.push_abone (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_abone enable row level security;
revoke all on public.push_abone from anon, authenticated;
create or replace function public.push_kaydet(p_endpoint text, p_p256dh text, p_auth text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Giriş gerekli'; end if;
  if p_endpoint is null or char_length(p_endpoint) > 1000 then raise exception 'Geçersiz abonelik'; end if;
  insert into public.push_abone(user_id, endpoint, p256dh, auth) values (auth.uid(), p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth;
end $$;
revoke all on function public.push_kaydet(text, text, text) from public;
grant execute on function public.push_kaydet(text, text, text) to authenticated;
