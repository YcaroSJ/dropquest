-- Testa as regras com três pessoas falsas e desfaz tudo no fim (rollback).
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a','a@teste.test','{"name":"Ana"}'),
 ('00000000-0000-0000-0000-00000000000b','b@teste.test','{"name":"Bia"}'),
 ('00000000-0000-0000-0000-00000000000c','c@teste.test','{"name":"Caio"}');
create temp table t (q uuid, inv uuid, car uuid); grant all on t to authenticated;
create function pg_temp.eu(u text) returns void language sql as $$ select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-00000000000' || u, 'role', 'authenticated')::text, true) $$;
-- roda um comando que TEM de falhar
create function pg_temp.nega(cmd text) returns void language plpgsql as $$
declare n int := 0; begin
  begin execute cmd; get diagnostics n = row_count; exception when others then return; end;
  if n > 0 then raise exception 'FALHOU, deveria negar: %', cmd; end if;
end $$;
set local role authenticated;
select pg_temp.eu('a');
insert into quests (name, place, date, time, goal) values ('Lago', 'Rua 1', '2027-01-16', '09:00', 30000);
insert into t (q, inv) select id, invite from quests;
insert into cars (quest_id, seats) select q, 2 from t;
update t set car = (select id from cars);

select pg_temp.eu('b');
do $$ begin assert (select count(*) from quests) = 0, 'estranho vê rolê'; assert (select count(*) from members) = 0, 'estranho vê membros'; assert (select count(*) from profiles) = 1, 'estranho vê perfis'; end $$;
select pg_temp.nega('insert into items (quest_id, kind, n, who) select q, ''buy'', ''x'', ''00000000-0000-0000-0000-00000000000b'' from t');
select pg_temp.nega('select join_quest(gen_random_uuid())');
select join_quest(inv) from t;
do $$ begin assert (select count(*) from quests) = 1, 'convidado não vê'; end $$;
select pg_temp.nega('insert into riders (quest_id, car_id) select q, car from t'); -- ainda não confirmou presença
update members set r = 'sim', x = 1 where user_id = auth.uid();
select pg_temp.nega('insert into riders (quest_id, car_id) select q, car from t'); -- dois não cabem em uma vaga
update members set x = 0 where user_id = auth.uid();
insert into riders (quest_id, car_id) select q, car from t;
select pg_temp.nega('update quests set goal = 1');
select pg_temp.nega('update quests set boss = auth.uid()');
select pg_temp.nega('update members set r = ''nao'' where user_id <> auth.uid()');
select pg_temp.nega('insert into payments (quest_id, v, s) select q, 100, ''ok'' from t'); -- não confirma o próprio Pix
insert into payments (quest_id, v) select q, 15000 from t;
select pg_temp.nega('update payments set s = ''ok''');
select pg_temp.nega('insert into expenses (quest_id, n, who, v, parts) select q, ''x'', auth.uid(), 100, ''{"00000000-0000-0000-0000-00000000000c":1}'' from t');
insert into expenses (quest_id, n, who, v, parts) select q, 'Gelo', '00000000-0000-0000-0000-00000000000a', 1000, '{"00000000-0000-0000-0000-00000000000a":1,"00000000-0000-0000-0000-00000000000b":1}' from t;
select pg_temp.nega('insert into log (quest_id, kind) select q, ''x'' from t');

select pg_temp.eu('a');
update payments set s = 'ok';
do $$ begin assert (select s from payments) = 'ok', 'organizador não confirma'; assert (select count(*) from log) = 3, 'histórico incompleto'; end $$;
select pg_temp.eu('b');
select pg_temp.nega('delete from payments'); -- já confirmado
update members set r = 'nao' where user_id = auth.uid();
do $$ begin assert (select count(*) from riders) = 0, 'carona ficou presa'; end $$;
select pg_temp.eu('c');
do $$ begin assert (select count(*) from expenses) + (select count(*) from payments) + (select count(*) from log) = 0, 'estranho vê dinheiro'; end $$;
select pg_temp.nega('insert into locations (quest_id, lat, lng) select q, -16.7, -49.2 from t'); -- de fora do rolê
select pg_temp.eu('b');
insert into locations (quest_id, lat, lng, acc) select q, -16.7, -49.2, 10 from t;
select pg_temp.nega('update locations set until = now() + interval ''9 days''');
select pg_temp.nega('insert into locations (quest_id, user_id, lat, lng) select q, ''00000000-0000-0000-0000-00000000000a'', 1, 1 from t');
select pg_temp.nega('select ligar_avisos(''https://mal.example/x'', ''p'', ''a'')'); -- só serviços de aviso conhecidos
select pg_temp.nega('select ligar_avisos(''https://fcm.googleapis.com.mal.example/x'', ''p'', ''a'')');
select pg_temp.nega('select * from push_subs'); select pg_temp.nega('select * from segredos'); select pg_temp.nega('select avisa(q, array[auth.uid()], ''x'', ''x'', ''x'') from t');
select pg_temp.nega('select ligar_avisos(''https://fcm.googleapis.com/x'', ''p'', ''a'', ''{outro}'')'); select pg_temp.nega('update quests set simbolo = ''copo''');
select pg_temp.eu('a'); update quests set simbolo = 'praia', cor = 2; do $$ begin assert (select simbolo from quests) = 'praia', 'dono não troca símbolo'; end $$;
select ligar_avisos('https://fcm.googleapis.com/fcm/send/teste', 'p', 'a'); select ligar_avisos('https://fcm.googleapis.com/fcm/send/teste', 'p', 'a', '{contas}'); select pg_temp.eu('b');
update locations set lost = true, meet = 'Bar'; update locations set lat = -16.71, lost = true; -- andar perdido não repete o aviso
reset role;
do $$ begin assert (select count(*) from net.http_request_queue where convert_from(body, 'utf8') like '%Bia se perdeu: Bar%') = 1, 'aviso de perdido errado'; end $$;
set local role authenticated;
select pg_temp.eu('a');
do $$ begin assert (select count(*) from locations where lost) = 1, 'rolê não vê quem se perdeu'; end $$;
select pg_temp.nega('update locations set lat = 0, lng = 0'); select pg_temp.nega('delete from locations');
select pg_temp.eu('c');
do $$ begin assert (select count(*) from locations) = 0, 'estranho vê localização'; end $$;
reset role; update locations set until = now() - interval '1 minute' where quest_id = (select q from t); set local role authenticated;
select pg_temp.eu('a');
do $$ begin assert (select count(*) from locations) = 0, 'localização vencida aparece'; end $$;
select pg_temp.eu('b');
select pg_temp.nega('update locations set lat = 0, lng = 0'); -- vencida não anda
delete from locations; insert into locations (quest_id) select q from t; -- religar funciona, mesmo sem GPS
reset role;
set local role anon;
select pg_temp.nega('select * from quests'); select pg_temp.nega('select * from locations');
reset role;
rollback;
select 'TODAS AS REGRAS PASSARAM' as resultado;
