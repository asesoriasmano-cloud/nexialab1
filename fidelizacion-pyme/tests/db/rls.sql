-- H1: aislamiento multi-tenant (RLS) y permisos por rol. Todo corre en una transacción que se revierte.
\set ON_ERROR_STOP on
begin;

-- Datos de prueba como superusuario ------------------------------------------------------------
insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'),  -- dueña del negocio A
  ('00000000-0000-0000-0000-00000000000b'),  -- dueño del negocio B
  ('00000000-0000-0000-0000-00000000000c');  -- staff del negocio A

create temp table ctx (k text primary key, v uuid);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true) \gset
set local role authenticated;
insert into ctx select 'biz_a', id from create_business('Café Peñuelas', 'cafe-penuelas');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true) \gset
insert into ctx select 'biz_b', id from create_business('Peluquería Sol', 'peluqueria-sol');
reset role;

insert into memberships (business_id, user_id, role)
  select v, '00000000-0000-0000-0000-00000000000c', 'staff' from ctx where k = 'biz_a';

insert into programs (business_id, type, name, stamps_goal)
  select v, 'stamps', 'Club A', 8 from ctx where k = 'biz_a';
insert into programs (business_id, type, name, stamps_goal)
  select v, 'stamps', 'Club B', 8 from ctx where k = 'biz_b';
insert into customers (business_id, name, phone, consent_at)
  select v, 'Camila Rojas', '+56987654321', now() from ctx where k = 'biz_a';
insert into customers (business_id, name, phone, consent_at)
  select v, 'Cliente de B', '+56911112222', now() from ctx where k = 'biz_b';
insert into cards (business_id, customer_id, program_id)
  select c.business_id, c.id, p.id from customers c join programs p on p.business_id = c.business_id;

-- 1. Cada dueño ve solo lo suyo -----------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true) \gset
set local role authenticated;
do $$
begin
  if (select count(*) from businesses) <> 1 then raise exception 'A debe ver solo su negocio'; end if;
  if (select count(*) from programs) <> 1 then raise exception 'A debe ver solo su programa'; end if;
  if (select count(*) from customers) <> 1 then raise exception 'A debe ver solo sus clientes'; end if;
  if (select count(*) from cards) <> 1 then raise exception 'A debe ver solo sus tarjetas'; end if;
  if (select count(*) from memberships) <> 2 then raise exception 'A debe ver su equipo (dueña + staff)'; end if;
  if exists (select 1 from customers where name = 'Cliente de B') then raise exception 'fuga entre negocios'; end if;
end $$;

-- 2. A no puede escribir en B (ni mover datos entre negocios) -----------------------------------
do $$
declare biz_b uuid := (select v from ctx where k = 'biz_b'); n int;
begin
  begin
    insert into programs (business_id, type, name, stamps_goal) values (biz_b, 'stamps', 'Intruso', 5);
    raise exception 'A pudo insertar un programa en B';
  exception when insufficient_privilege then null; end;

  update programs set name = 'Hackeado' where business_id = biz_b;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'A pudo actualizar un programa de B'; end if;

  delete from customers where business_id = biz_b;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'A pudo borrar clientes de B'; end if;

  update businesses set name = 'Hackeado' where id = biz_b;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'A pudo editar el negocio B'; end if;
end $$;

-- 3. Escrituras directas a tablas operativas están cerradas (solo vía RPC) -----------------------
do $$
declare biz_a uuid := (select v from ctx where k = 'biz_a'); c uuid := (select id from cards limit 1);
begin
  begin
    insert into transactions (business_id, card_id, kind, delta) values (biz_a, c, 'earn', 99);
    raise exception 'insert directo a transactions debería fallar';
  exception when insufficient_privilege then null; end;
  begin
    update cards set balance = 99 where id = c;
    if (select balance from cards where id = c) = 99 then raise exception 'update directo a cards debería fallar'; end if;
  exception when insufficient_privilege then null; end;
end $$;

-- 4. El staff lee pero no administra --------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true) \gset
do $$
declare biz_a uuid := (select v from ctx where k = 'biz_a'); n int;
begin
  if (select count(*) from customers) <> 1 then raise exception 'staff debe ver los clientes de su negocio'; end if;
  begin
    insert into rewards (business_id, program_id, name, cost)
      values (biz_a, (select id from programs limit 1), 'Premio staff', 5);
    raise exception 'staff no debe crear premios';
  exception when insufficient_privilege then null; end;
  begin
    insert into memberships (business_id, user_id, role)
      values (biz_a, '00000000-0000-0000-0000-00000000000c', 'owner');
    raise exception 'staff no debe crearse membresía de dueño';
  exception when insufficient_privilege then null; end;
  update memberships set role = 'owner' where user_id = '00000000-0000-0000-0000-00000000000c';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'staff no debe ascenderse a dueño'; end if;
  delete from customers;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'staff no debe borrar clientes'; end if;
end $$;

-- 5. create_business: validaciones ------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true) \gset
do $$
begin
  begin perform create_business('Otro', 'cafe-penuelas'); raise exception 'slug repetido debería fallar';
  exception when others then if sqlerrm <> 'slug_en_uso' then raise; end if; end;
  begin perform create_business('Otro', 'Mal Slug!'); raise exception 'slug inválido debería fallar';
  exception when others then if sqlerrm <> 'slug_invalido' then raise; end if; end;
  begin perform create_business('   ', 'buen-slug'); raise exception 'nombre vacío debería fallar';
  exception when others then if sqlerrm <> 'nombre_invalido' then raise; end if; end;
end $$;

-- 6. Sin sesión (anon): nada se lee y no se puede operar ---------------------------------------------
reset role;
select set_config('request.jwt.claim.sub', '', true) \gset
set local role anon;
do $$
begin
  if (select count(*) from businesses) <> 0 then raise exception 'anon no debe leer businesses'; end if;
  if (select count(*) from customers) <> 0 then raise exception 'anon no debe leer customers'; end if;
  begin perform create_business('Anon', 'anon-biz'); raise exception 'anon no debe crear negocios';
  exception when insufficient_privilege then null; end;
  begin perform add_transaction(gen_random_uuid(), gen_random_uuid(), 1000); raise exception 'anon no debe sumar';
  exception when insufficient_privilege then null; end;
  begin perform redeem_reward(gen_random_uuid(), gen_random_uuid(), gen_random_uuid()); raise exception 'anon no debe canjear';
  exception when insufficient_privilege then null; end;
  -- get_card sí es público: con un token inexistente responde vacío, sin error.
  if get_card('token-inexistente') is not null then raise exception 'get_card debería devolver null'; end if;
end $$;

reset role;
rollback;
select 'ok: RLS y permisos por rol verificados' as resultado;
