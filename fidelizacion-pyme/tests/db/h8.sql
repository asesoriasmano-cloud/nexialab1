-- H8: el dueño decide si el cliente ve el monto de cada compra. Transacción revertida al final.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000e1');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
select create_business('Café Montos', 'cafe-montos') \gset
reset role;
insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
  select id, 'stamps', 'Club', 8, 0, 0 from businesses where slug = 'cafe-montos';

set local role anon;
insert into ctx values ('token', enroll_customer('cafe-montos', 'Camila Rojas', '+56987654321', null, true));
reset role;

-- Historial: 12 sumas con monto, un canje con premio y una anulación con motivo interno.
do $$
declare c cards; i int;
begin
  select * into c from cards where token = (select v from ctx where k = 'token');
  for i in 1..12 loop
    insert into transactions (business_id, card_id, kind, amount_clp, delta, source, created_at)
      values (c.business_id, c.id, 'earn', 4500 + i, 1, 'caja', now() - make_interval(mins => 100 - i));
  end loop;
  insert into transactions (business_id, card_id, kind, delta, reason, source, created_at)
    values (c.business_id, c.id, 'redeem', -8, 'Café grande gratis', 'caja', now() - interval '5 minutes');
  insert into transactions (business_id, card_id, kind, amount_clp, delta, reason, source, created_at)
    values (c.business_id, c.id, 'void', 4512, -1, 'error interno de la cajera', 'caja', now() - interval '1 minute');
end $$;


-- Por defecto el monto NO se muestra.
set local role anon;
do $$
declare m json := get_card((select v from ctx where k = 'token'))->'movements';
begin
  if exists (select 1 from json_array_elements(m) e where e->>'amount_clp' is not null) then
    raise exception 'sin activar, ningún movimiento trae monto: %', m;
  end if;
end $$;
reset role;

-- La dueña lo activa desde su sesión (la política de UPDATE de programs la deja).
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
update programs set show_amounts = true where business_id = (select id from businesses where slug = 'cafe-montos');
reset role;
select set_config('request.jwt.claim.sub', '', true) \gset

set local role anon;
do $$
declare m json := get_card((select v from ctx where k = 'token'))->'movements';
begin
  -- más reciente primero: anulación, canje, y luego sumas
  if (m->0->>'kind') <> 'void' or (m->0->>'amount_clp')::int <> 4512 then
    raise exception 'la corrección muestra el monto de la suma anulada: %', m->0; end if;
  if m->1->>'kind' <> 'redeem' or m->1->>'amount_clp' is not null then
    raise exception 'un canje no muestra monto: %', m->1; end if;
  if m->2->>'kind' <> 'earn' or (m->2->>'amount_clp')::int <> 4512 then
    raise exception 'la suma muestra su monto: %', m->2; end if;
  if m::text like '%staff%' or m::text like '%cajera%' or m::text like '%error interno%' then
    raise exception 'aun mostrando montos no se expone quién ni el motivo interno: %', m; end if;
end $$;
reset role;

-- Y puede volver a ocultarlo.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
update programs set show_amounts = false where business_id = (select id from businesses where slug = 'cafe-montos');
reset role;
select set_config('request.jwt.claim.sub', '', true) \gset
set local role anon;
do $$
declare m json := get_card((select v from ctx where k = 'token'))->'movements';
begin
  if exists (select 1 from json_array_elements(m) e where e->>'amount_clp' is not null) then
    raise exception 'al apagarlo vuelve a ocultarse: %', m; end if;
end $$;
reset role;

rollback;
select 'ok: monto visible para el cliente solo si el dueño lo activa' as resultado;
