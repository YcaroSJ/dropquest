-- DropQuest: tabelas, regras de acesso (RLS) e fotos. Valores sempre em centavos.
begin;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (length(trim(name)) between 1 and 30)
);
create table quests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 50),
  place text not null check (length(trim(place)) between 1 and 90),
  date date not null, time time not null,
  goal int not null default 0 check (goal between 0 and 100000000),
  boss uuid not null default auth.uid() references profiles,
  pix_key text check (length(pix_key) <= 77), pix_name text check (length(pix_name) <= 25), pix_city text check (length(pix_city) <= 15),
  invite uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table members (
  quest_id uuid references quests on delete cascade, user_id uuid references profiles,
  r text not null default '' check (r in ('', 'sim', 'talvez', 'nao')),
  x int not null default 0 check (x between 0 and 6),
  joined_at timestamptz not null default now(),
  primary key (quest_id, user_id)
);
create table cars (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null, driver uuid not null default auth.uid(),
  seats int not null check (seats between 2 and 9),
  unique (quest_id, driver), unique (id, quest_id),
  foreign key (quest_id, driver) references members on delete cascade
);
create table riders (
  quest_id uuid, user_id uuid default auth.uid(), car_id uuid not null,
  primary key (quest_id, user_id),
  foreign key (quest_id, user_id) references members on delete cascade,
  foreign key (car_id, quest_id) references cars (id, quest_id) on delete cascade
);
create table items (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null, kind text not null check (kind in ('buy', 'bring')),
  n text not null check (length(trim(n)) between 1 and 60), q text not null default '' check (length(q) <= 20),
  who uuid not null, ok boolean not null default false,
  created_by uuid not null default auth.uid(), created_at timestamptz not null default now(),
  unique (id, quest_id),
  foreign key (quest_id, who) references members on delete cascade
);
create table payments (
  quest_id uuid, user_id uuid default auth.uid(),
  v int not null check (v between 1 and 100000000), s text not null default 'wait' check (s in ('wait', 'ok')),
  primary key (quest_id, user_id),
  foreign key (quest_id, user_id) references members on delete cascade
);
create table expenses (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null, n text not null check (length(trim(n)) between 1 and 60),
  who uuid not null, v int not null check (v between 1 and 100000000),
  parts jsonb not null, -- {pessoa: peso}, congelado na hora do gasto
  item_id uuid unique, photo text,
  created_by uuid not null default auth.uid(), created_at timestamptz not null default now(),
  check (photo is null or photo like quest_id::text || '/%'),
  foreign key (quest_id, who) references members on delete cascade,
  foreign key (item_id, quest_id) references items (id, quest_id) on delete set null (item_id)
);
create table log (
  id bigint generated always as identity primary key,
  quest_id uuid not null references quests on delete cascade,
  actor uuid, kind text not null, label text, target uuid, v int, at timestamptz not null default now()
);
create index on members (user_id);
create index on items (quest_id);
create index on expenses (quest_id);
create index on log (quest_id, id desc);

-- quem pode ver
create function is_member(q uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where quest_id = q and user_id = (select auth.uid())) $$;
create function is_boss(q uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.quests where id = q and boss = (select auth.uid())) $$;
create function shares_quest(u uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members a join public.members b using (quest_id) where a.user_id = (select auth.uid()) and b.user_id = u) $$;

create function join_quest(code uuid) returns uuid language plpgsql security definer set search_path = '' as $$
declare q uuid;
begin
  if auth.uid() is null then raise exception 'entre na sua conta primeiro'; end if;
  select id into q from public.quests where invite = code;
  if q is null then raise exception 'convite inválido'; end if;
  insert into public.members (quest_id, user_id) values (q, auth.uid()) on conflict do nothing;
  return q;
end $$;

-- automações
create function on_signup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), 'Sem nome'), 30));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function on_signup();

create function on_quest() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.members (quest_id, user_id, r) values (new.id, new.boss, 'sim');
  return new;
end $$;
create trigger on_quest after insert on quests for each row execute function on_quest();

create function on_rsvp() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.r <> 'sim' then
    new.x := 0;
    delete from public.riders where quest_id = new.quest_id and user_id = new.user_id;
    delete from public.cars where quest_id = new.quest_id and driver = new.user_id;
  end if;
  return new;
end $$;
create trigger on_rsvp before update on members for each row execute function on_rsvp();

create function on_car() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.members where quest_id = new.quest_id and user_id = new.driver and r = 'sim') then raise exception 'confirme presença primeiro'; end if;
  delete from public.riders where quest_id = new.quest_id and user_id = new.driver;
  return new;
end $$;
create trigger on_car before insert on cars for each row execute function on_car();

create function on_ride() returns trigger language plpgsql security definer set search_path = '' as $$
declare c public.cars; used int; need int;
begin
  select * into c from public.cars where id = new.car_id for update; -- trava: dois não pegam a última vaga
  select 1 + x into need from public.members where quest_id = new.quest_id and user_id = new.user_id and r = 'sim';
  if need is null then raise exception 'confirme presença primeiro'; end if;
  if exists (select 1 from public.cars where quest_id = new.quest_id and driver = new.user_id) then raise exception 'tire o seu carro primeiro'; end if;
  select coalesce(sum(1 + m.x), 0) into used from public.members m where m.quest_id = new.quest_id and m.user_id <> new.user_id
    and (m.user_id = c.driver or m.user_id in (select user_id from public.riders where car_id = c.id));
  if used + need > c.seats then raise exception 'não cabe mais gente neste carro'; end if;
  return new;
end $$;
create trigger on_ride before insert or update on riders for each row execute function on_ride();

create function on_expense() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if jsonb_typeof(new.parts) <> 'object' or new.parts = '{}' then raise exception 'escolha quem divide o gasto'; end if;
  if exists (select 1 from jsonb_each(new.parts) p left join public.members m on m.quest_id = new.quest_id and m.user_id::text = p.key
    where m.user_id is null or p.value not in ('1','2','3','4','5','6','7')) then raise exception 'divisão inválida'; end if;
  return new;
end $$;
create trigger on_expense before insert on expenses for each row execute function on_expense();

create function on_money() returns trigger language plpgsql security definer set search_path = '' as $$
declare row jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  if not exists (select 1 from public.quests where id = (row ->> 'quest_id')::uuid) then return null; end if;
  insert into public.log (quest_id, actor, kind, label, target, v) values ((row ->> 'quest_id')::uuid, auth.uid(),
    tg_table_name || ' ' || lower(tg_op), row ->> 'n', coalesce(row ->> 'user_id', row ->> 'who')::uuid, (row ->> 'v')::int);
  return null;
end $$;
create trigger on_money after insert or delete on expenses for each row execute function on_money();
create trigger on_money after insert or update or delete on payments for each row execute function on_money();

-- permissões: nada para quem não entrou
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function is_member, is_boss, shares_quest, join_quest to authenticated;
grant select on profiles, quests, members, cars, riders, items, payments, expenses, log to authenticated;
grant update (name) on profiles to authenticated;
grant insert (name, place, date, time, goal, pix_key, pix_name, pix_city), update (name, place, date, time, goal, pix_key, pix_name, pix_city) on quests to authenticated;
grant update (r, x) on members to authenticated;
grant insert (quest_id, seats), delete on cars to authenticated;
grant insert (quest_id, car_id), delete on riders to authenticated;
grant insert (quest_id, kind, n, q, who), update (ok), delete on items to authenticated;
grant insert (quest_id, v, s), update (s), delete on payments to authenticated;
grant insert (quest_id, n, who, v, parts, item_id, photo), delete on expenses to authenticated;

alter table profiles enable row level security; alter table quests enable row level security; alter table members enable row level security;
alter table cars enable row level security; alter table riders enable row level security; alter table items enable row level security;
alter table payments enable row level security; alter table expenses enable row level security; alter table log enable row level security;

create policy ver on profiles for select to authenticated using (id = (select auth.uid()) or shares_quest(id));
create policy editar on profiles for update to authenticated using (id = (select auth.uid()));
create policy ver on quests for select to authenticated using (boss = (select auth.uid()) or is_member(id));
create policy criar on quests for insert to authenticated with check (boss = (select auth.uid()));
create policy editar on quests for update to authenticated using (boss = (select auth.uid()));
create policy ver on members for select to authenticated using (is_member(quest_id));
create policy editar on members for update to authenticated using (user_id = (select auth.uid()));
create policy ver on cars for select to authenticated using (is_member(quest_id));
create policy criar on cars for insert to authenticated with check (driver = (select auth.uid()));
create policy tirar on cars for delete to authenticated using (driver = (select auth.uid()));
create policy ver on riders for select to authenticated using (is_member(quest_id));
create policy criar on riders for insert to authenticated with check (user_id = (select auth.uid()));
create policy tirar on riders for delete to authenticated using (user_id = (select auth.uid()));
create policy ver on items for select to authenticated using (is_member(quest_id));
create policy criar on items for insert to authenticated with check (is_member(quest_id));
create policy marcar on items for update to authenticated using (is_member(quest_id));
create policy tirar on items for delete to authenticated using (created_by = (select auth.uid()) or is_boss(quest_id));
create policy ver on payments for select to authenticated using (is_member(quest_id));
create policy avisar on payments for insert to authenticated with check (user_id = (select auth.uid()) and (s = 'wait' or is_boss(quest_id)));
create policy confirmar on payments for update to authenticated using (is_boss(quest_id));
create policy tirar on payments for delete to authenticated using ((user_id = (select auth.uid()) and s = 'wait') or is_boss(quest_id));
create policy ver on expenses for select to authenticated using (is_member(quest_id));
create policy criar on expenses for insert to authenticated with check (is_member(quest_id));
create policy tirar on expenses for delete to authenticated using (who = (select auth.uid()) or created_by = (select auth.uid()) or is_boss(quest_id));
create policy ver on log for select to authenticated using (is_member(quest_id));

-- comprovantes: pasta = id do rolê
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('recibos', 'recibos', false, 5242880, '{image/jpeg}');
create policy recibos_ver on storage.objects for select to authenticated using (bucket_id = 'recibos' and exists (select 1 from public.members m where m.user_id = (select auth.uid()) and m.quest_id::text = split_part(name, '/', 1)));
create policy recibos_criar on storage.objects for insert to authenticated with check (bucket_id = 'recibos' and exists (select 1 from public.members m where m.user_id = (select auth.uid()) and m.quest_id::text = split_part(name, '/', 1)));

-- tempo real
alter publication supabase_realtime add table quests, members, cars, riders, items, payments, expenses;

-- localização: cada um liga a sua, só o rolê vê e some sozinha em 6 horas, sem histórico
create table locations (
  quest_id uuid, user_id uuid default auth.uid(),
  lat double precision check (lat between -90 and 90), lng double precision check (lng between -180 and 180), acc int check (acc >= 0),
  lost boolean not null default false, meet text not null default '' check (length(meet) <= 80),
  at timestamptz not null default now(), until timestamptz not null default now() + interval '6 hours',
  primary key (quest_id, user_id), check ((lat is null) = (lng is null)),
  foreign key (quest_id, user_id) references members on delete cascade
);
create function on_location() returns trigger language plpgsql set search_path = '' as $$ begin new.at := now(); return new; end $$;
create trigger on_location before update on locations for each row execute function on_location();
revoke all on locations from anon, authenticated;
revoke execute on function on_location from public, anon, authenticated;
grant select, insert (quest_id, lat, lng, acc, lost, meet), update (lat, lng, acc, lost, meet), delete on locations to authenticated;
alter table locations enable row level security;
create policy ver on locations for select to authenticated using (user_id = (select auth.uid()) or (until > now() and is_member(quest_id)));
create policy ligar on locations for insert to authenticated with check (user_id = (select auth.uid()));
create policy andar on locations for update to authenticated using (user_id = (select auth.uid()) and until > now());
create policy desligar on locations for delete to authenticated using (user_id = (select auth.uid()));
alter publication supabase_realtime add table locations;
create extension if not exists pg_cron;
select cron.schedule('apagar-localizacoes', '*/10 * * * *', 'delete from public.locations where until < now()');

-- avisos no celular: o banco percebe a novidade e chama a função "avisar"
create extension if not exists pg_net;
create table segredos (id boolean primary key default true check (id), gancho uuid not null default gen_random_uuid(), publica text, privada text);
insert into segredos default values;
create table push_subs (
  -- só endereços dos serviços de aviso do Google, Apple, Mozilla e Microsoft
  endpoint text primary key check (length(endpoint) < 1000 and endpoint ~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com)/'),
  user_id uuid not null references profiles on delete cascade, p256dh text not null check (length(p256dh) < 200), auth text not null check (length(auth) < 100)
);
create index on push_subs (user_id);
alter table segredos enable row level security; alter table push_subs enable row level security;
revoke all on segredos, push_subs from anon, authenticated;
grant select, update on segredos to service_role; grant select, delete on push_subs to service_role;

create function ligar_avisos(e text, p text, a text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'entre na sua conta primeiro'; end if;
  insert into public.push_subs values (e, auth.uid(), p, a) on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;
create function desligar_avisos(e text) returns void language sql security definer set search_path = '' as
$$ delete from public.push_subs where endpoint = e and user_id = auth.uid() $$;

create function avisa(q uuid, quem uuid[], corpo text, tela text, tag text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if quem is null or not exists (select 1 from public.push_subs where user_id = any(quem)) then return; end if;
  perform net.http_post(url := 'https://iokttbkjhtcegcpwmzif.supabase.co/functions/v1/avisar',
    headers := jsonb_build_object('Content-Type', 'application/json', 'apikey', 'sb_publishable_A0hxSWTYxswX1bZ68n99Eg_AhJOna_X', 'x-gancho', (select gancho from public.segredos)),
    body := jsonb_build_object('para', to_jsonb(quem), 'titulo', (select name from public.quests where id = q), 'corpo', corpo, 'role', q, 'tela', tela, 'tag', tag));
exception when others then raise warning 'aviso falhou: %', sqlerrm; -- aviso nunca impede de salvar
end $$;
create function on_aviso() returns trigger language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); n text; chefe uuid; todos uuid[]; rid uuid := case when tg_table_name = 'quests' then (to_jsonb(new) ->> 'id')::uuid else (to_jsonb(new) ->> 'quest_id')::uuid end;
begin
  select name into n from public.profiles where id = eu;
  select boss into chefe from public.quests where id = rid;
  select array_agg(user_id) into todos from public.members where quest_id = rid and user_id is distinct from eu and members.r <> 'nao';
  if tg_table_name = 'locations' then
    if new.lost and (tg_op = 'INSERT' or not (to_jsonb(old) ->> 'lost')::boolean) then
      perform public.avisa(rid, todos, n || ' se perdeu' || case when new.meet <> '' then ': ' || new.meet else '' end || '. Toque para achar', 'radar', 'perdido-' || eu); end if;
  elsif tg_table_name = 'expenses' then
    perform public.avisa(rid, todos, n || ' registrou ' || new.n || ', R$ ' || replace(to_char(new.v / 100.0, 'FM999999990.00'), '.', ','), 'contas', null);
  elsif tg_table_name = 'payments' then
    if tg_op = 'INSERT' then if eu <> chefe then perform public.avisa(rid, array[chefe], n || ' avisou que fez o Pix. Confira e confirme', 'vaquinha', null); end if;
    elsif new.s = 'ok' and new.user_id <> eu then perform public.avisa(rid, array[new.user_id], 'Seu Pix foi confirmado', 'vaquinha', null); end if;
  elsif tg_table_name = 'members' then
    if new.user_id <> chefe then perform public.avisa(rid, array[chefe], n || ' entrou no rolê', 'galera', null); end if;
  elsif tg_table_name = 'quests' then
    perform public.avisa(rid, todos, 'Mudou: ' || to_char(new.date, 'DD/MM') || ' às ' || to_char(new.time, 'HH24:MI') || ', ' || new.place, 'resumo', 'mudou-' || rid);
  end if;
  return null;
end $$;
create trigger on_aviso after insert or update of lost on locations for each row execute function on_aviso();
create trigger on_aviso after insert on expenses for each row execute function on_aviso();
create trigger on_aviso after insert or update on payments for each row execute function on_aviso();
create trigger on_aviso after insert on members for each row execute function on_aviso();
create trigger on_aviso after update on quests for each row when ((old.date, old.time, old.place) is distinct from (new.date, new.time, new.place)) execute function on_aviso();
create function lembrar() returns void language sql security definer set search_path = '' as $$
  select public.avisa(q.id, (select array_agg(user_id) from public.members m where m.quest_id = q.id and m.r <> 'nao'), 'É amanhã às ' || to_char(q.time, 'HH24:MI') || '. Confira o que falta', 'resumo', 'amanha-' || q.id)
  from public.quests q where q.date = (now() at time zone 'America/Sao_Paulo')::date + 1 $$;
revoke execute on function ligar_avisos, desligar_avisos, avisa, on_aviso, lembrar from public, anon, authenticated;
grant execute on function ligar_avisos, desligar_avisos to authenticated;
select cron.schedule('lembrar-vespera', '0 13 * * *', 'select public.lembrar()'); -- 10h em Goiânia

-- personalização: símbolo e cor do rolê, e quais avisos cada celular quer
alter table quests add simbolo text not null default 'mapa' check (simbolo ~ '^[a-z]{2,10}$'), add cor int not null default 0 check (cor between 0 and 4);
grant insert (simbolo, cor), update (simbolo, cor) on quests to authenticated;
alter table push_subs add mudos text[] not null default '{}' check (mudos <@ '{radar,vaquinha,contas,galera,resumo}'::text[]);
drop function ligar_avisos(text, text, text);
create function ligar_avisos(e text, p text, a text, m text[] default '{}') returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'entre na sua conta primeiro'; end if;
  insert into public.push_subs values (e, auth.uid(), p, a, m) on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, mudos = excluded.mudos;
end $$;
revoke execute on function ligar_avisos from public, anon, authenticated;
grant execute on function ligar_avisos to authenticated;
commit;
