-- === KartBorsa: haftalık e-bülten aboneleri — 18 Aralık 2026 ===
create table if not exists public.bulten_abone (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 5 and 120),
  user_id uuid references auth.users(id) on delete set null,
  onayli boolean not null default false,          -- Resend açılınca ilk e-posta onay bağlantısı olur; yalnız onaylı adreslere gönderilir
  token text not null default encode(gen_random_bytes(12), 'hex'),
  created_at timestamptz not null default now()
);
alter table public.bulten_abone enable row level security;
revoke all on public.bulten_abone from anon, authenticated;   -- yalnız RPC ve servis anahtarı

-- abone ol (anon dahil; onaysız kaydedilir, gönderim onaya bağlı)
create or replace function public.bulten_abone_ol(p_email text) returns json language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email));
begin
  if e !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(e) > 120 then raise exception 'Geçerli bir e-posta gir'; end if;
  if (select count(*) from public.bulten_abone where created_at > now() - interval '1 hour') >= 300 then raise exception 'Çok fazla istek, sonra tekrar dene'; end if;
  insert into public.bulten_abone(email, user_id) values (e, auth.uid()) on conflict (email) do nothing;
  return json_build_object('ok', true);
end $$;
revoke all on function public.bulten_abone_ol(text) from public;
grant execute on function public.bulten_abone_ol(text) to anon, authenticated;
