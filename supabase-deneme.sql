do $test$
declare r text := ''; u uuid; y uuid := '3ce1d5d7-d228-41fd-829a-e3ac58c08d26'; k text; base jsonb; i uuid; n int; st record;
begin
  select id into u from auth.users a where id <> y and not is_anonymous and exists (select 1 from public.profiles where id = a.id) and not exists (select 1 from public.kb_engel where user_id = a.id) limit 1;
  k := 'https://nhftbsguwnpknksqmqni.supabase.co/storage/v1/object/public/photos/' || u || '/';
  select to_jsonb(l) into base from public.listings l where kind = 'kart' limit 1;
  base := base || jsonb_build_object('owner', u, 'status', 'active', 'created_at', now(), 'updated_at', now(), 'price', 300, 'photo_url', k || 'a.jpg', 'arka_url', null, 'orj', 'yok', 'orj_ozet', null, 'orj_foto', null, 'grade_co', null, 'grade', null, 'cert_no', null, 'grade_label', null);
  -- sayaç
  perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
  perform public.kb_say('ziyaret','instagram','telefon'); perform public.kb_say('ziyaret','instagram','telefon'); perform public.kb_say('yeni','<x>','tablet'); perform public.kb_say('sacma','a','b');
  begin perform public.kb_ziyaret_ozet(); r := r || 'anon ozet ACIK!; '; exception when others then r := r || 'anon ozet kapali; '; end;
  begin perform 1 from public.kb_ziyaret_sayac; r := r || 'anon tablo ACIK!; '; exception when others then r := r || 'anon tablo kapali; '; end;
  execute 'reset role'; perform set_config('request.jwt.claims', jsonb_build_object('sub', u, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  begin perform public.kb_ziyaret_ozet(); r := r || 'uye ozet ACIK!; '; exception when others then r := r || 'uye ozet kapali; '; end;
  begin perform 1 from public.kb_ziyaret_sayac; r := r || 'uye tablo ACIK!; '; exception when others then r := r || 'uye tablo kapali; '; end;
  execute 'reset role'; perform set_config('request.jwt.claims', jsonb_build_object('sub', y, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  r := r || 'sahip: ' || (public.kb_ziyaret_ozet() ->> 'satir') || '; ';
  -- orijinallik (normal üye)
  execute 'reset role'; perform set_config('request.jwt.claims', jsonb_build_object('sub', u, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  i := gen_random_uuid();
  begin insert into public.listings select * from jsonb_populate_record(null::public.listings, base || jsonb_build_object('id', i)); r := r || 'kontrolsuz ilan GECTI!; '; exception when others then r := r || 'kontrolsuz ilan engellendi; '; end;
  base := base || jsonb_build_object('orj', 'gecti', 'arka_url', k || 'b.jpg', 'orj_ozet', '{"on":{"iz":"0123456789abcdef"}}'::jsonb, 'orj_foto', jsonb_build_object('egik', k || 'c.jpg'));
  i := gen_random_uuid();
  insert into public.listings select * from jsonb_populate_record(null::public.listings, base || jsonb_build_object('id', i));
  select status, orj, orj_ozet -> 'neden' as nd into st from public.listings where id = i; r := r || 'ilk ilan ' || st.status || '/' || st.orj || st.nd || '; ';
  begin insert into public.listings select * from jsonb_populate_record(null::public.listings, base || jsonb_build_object('id', gen_random_uuid(), 'price', 1500)); r := r || '1500 eksik foto GECTI!; '; exception when others then r := r || '1500 eksik foto engellendi; '; end;
  update public.listings set status = 'active', orj = 'onay' where id = i; select status, orj into st from public.listings where id = i; r := r || 'uye kendi onaylarsa ' || st.status || '/' || st.orj || '; ';
  insert into public.listings select * from jsonb_populate_record(null::public.listings, base || jsonb_build_object('id', gen_random_uuid(), 'orj', 'yok', 'orj_ozet', null, 'arka_url', null, 'orj_foto', null, 'grade_co', 'PSA', 'grade', 9, 'cert_no', '12345678')) returning status, orj into st; r := r || 'dereceli ' || st.status || '/' || st.orj || '; ';
  r := r || 'kod ' || (public.kb_orj_kod_al() ~ '^KB-') || '; ';
  execute 'reset role'; perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
  select count(*) into n from public.listings where id = i; r := r || 'ziyaretci incelemedekini gorur: ' || n || '; '; select count(*) into n from public.listings; r := r || 'ziyaretci toplam ilan ' || n || '; ';
  execute 'reset role'; perform set_config('request.jwt.claims', jsonb_build_object('sub', y, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  select count(*) into n from public.listings where id = i; r := r || 'yonetici gorur: ' || n || '; ';
  update public.listings set orj = 'onay', status = 'active' where id = i; select status, orj, orj_ozet ? 'neden' as nd into st from public.listings where id = i; r := r || 'yonetici onayi ' || st.status || '/' || st.orj || ' neden kaldi=' || st.nd || '; ';
  update public.listings set price = price where owner = y and status = 'active'; r := r || 'eski ilan duzenleme tamam; ';
  execute 'reset role'; perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
  select count(*) into n from public.listings where id = i; r := r || 'onaydan sonra ziyaretci gorur: ' || n;
  execute 'reset role';
  raise exception 'DENEME SONUCU (geri alindi): %', r;
end $test$;
