-- H7: «Mis movimientos» en get_card. Transacción revertida al final.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000d1');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
set local role authenticated;
select create_business('Café Movimientos', 'cafe-movimientos') \gset
reset role;
insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
  select id, 'stamps', 'Club', 8, 0, 0 from businesses where slug = 'cafe-movimientos';

set local role anon;
insert into ctx values ('token', enroll_customer('cafe-movimientos', 'Camila Rojas', '+56987654321', null, true));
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

set local role anon;
do $$
declare j json; m json; txt text;
begin
  j := get_card((select v from ctx where k = 'token'));
  m := j->'movements';
  if json_array_length(m) <> 10 then raise exception 'debe traer solo las últimas 10 operaciones: %', json_array_length(m); end if;
  if m->0->>'kind' <> 'void' then raise exception 'la más reciente va primero (anulación): %', m->0; end if;
  if m->1->>'kind' <> 'redeem' or m->1->>'reward' <> 'Café grande gratis' or (m->1->>'delta')::int <> -8 then
    raise exception 'el canje muestra el premio y el descuento: %', m->1;
  end if;
  if m->2->>'kind' <> 'earn' or m->2->>'reward' is not null then raise exception 'una suma no lleva premio: %', m->2; end if;
  txt := m::text;
  if exists (select 1 from json_array_elements(m) e where e->>'amount_clp' is not null) then
    raise exception 'el cliente no debe ver el monto de la compra si el dueño no lo activó: %', txt;
  end if;
  if txt like '%staff%' or txt like '%cajera%' or txt like '%error interno%' then
    raise exception 'el cliente no debe ver quién registró ni el motivo interno: %', txt;
  end if;
end $$;

-- Tarjeta nueva: sin movimientos (lista vacía, no null); token falso sigue dando null.
reset role;
set local role anon;
do $$
declare t2 text; j json;
begin
  t2 := enroll_customer('cafe-movimientos', 'Pedro Soto', '+56911112222', null, true);
  j := get_card(t2);
  if j->'movements' is null or json_array_length(j->'movements') <> 0 then raise exception 'sin operaciones: lista vacía: %', j->'movements'; end if;
  if get_card('token-falso') is not null then raise exception 'token inexistente debe dar null'; end if;
end $$;

rollback;
select 'ok: Mis movimientos en get_card verificado' as resultado;
