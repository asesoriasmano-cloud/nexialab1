-- H4: caja (PIN, sesión, sumar, canjear, anular), inmutabilidad, invitaciones y último dueño.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'duena@cafe.cl'),
  ('00000000-0000-0000-0000-0000000000d2', 'javiera@cafe.cl'),
  ('00000000-0000-0000-0000-0000000000d3', 'afuera@otro.cl'),
  ('00000000-0000-0000-0000-0000000000d4', 'nueva@correo.cl');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

-- Dueña crea el negocio A (sellos) y el negocio P (puntos) ----------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
set local role authenticated;
insert into ctx select 'biz', id::text from create_business('Café A', 'cafe-a');
insert into ctx select 'bizp', id::text from create_business('Tienda Puntos', 'tienda-puntos');
reset role;
update businesses set plan = 'pro';  -- los límites del plan gratis se prueban en h6.sql

insert into memberships (business_id, user_id, role)
  select v::uuid, '00000000-0000-0000-0000-0000000000d2', 'staff' from ctx where k = 'biz';
insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
  select v::uuid, 'stamps', 'Club', 8, 0, 30 from ctx where k = 'biz';
insert into programs (business_id, type, name, points_per_1000, cooldown_minutes)
  select v::uuid, 'points', 'Puntos', 3, 0 from ctx where k = 'bizp';
insert into rewards (business_id, program_id, name, cost)
  select business_id, id, 'Café gratis', 2 from programs where type = 'stamps';
insert into rewards (business_id, program_id, name, cost)
  select business_id, id, 'Postre', 5 from programs where type = 'stamps';
insert into rewards (business_id, program_id, name, cost)
  select business_id, id, 'Premio puntos', 10 from programs where type = 'points';
insert into customers (business_id, name, phone, consent_at)
  select v::uuid, 'Camila Rojas', '+56987654321', now() from ctx where k = 'biz';
insert into customers (business_id, name, phone, consent_at)
  select v::uuid, 'Cliente Puntos', '+56911112222', now() from ctx where k = 'bizp';
insert into cards (business_id, customer_id, program_id)
  select cu.business_id, cu.id, p.id from customers cu join programs p on p.business_id = cu.business_id;
insert into ctx select 'card', id::text from cards where business_id = (select v::uuid from ctx where k = 'biz');
insert into ctx select 'cardp', id::text from cards where business_id = (select v::uuid from ctx where k = 'bizp');
insert into ctx select 'token', token from cards where id = (select v::uuid from ctx where k = 'card');

-- A. PIN ---------------------------------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); bp uuid := (select v::uuid from ctx where k = 'bizp');
        r json;
begin
  begin perform set_pin(b, '12'); raise exception 'PIN corto debería fallar';
  exception when others then if sqlerrm <> 'pin_invalido' then raise; end if; end;
  begin perform set_pin(b, 'abcd'); raise exception 'PIN no numérico debería fallar';
  exception when others then if sqlerrm <> 'pin_invalido' then raise; end if; end;

  r := unlock_caja(b, '1234');
  if r->>'error' <> 'pin_no_configurado' then raise exception 'sin PIN configurado: %', r; end if;

  perform set_pin(b, '1234');
  perform set_pin(bp, '1234');

  -- el hash del PIN no se lee ni se escribe desde el cliente
  begin perform count(pin_hash) from memberships; raise exception 'pin_hash no debería ser legible';
  exception when insufficient_privilege then null; end;
  begin perform * from memberships limit 1; raise exception 'select * no debería permitirse con pin_hash';
  exception when insufficient_privilege then null; end;
  begin update memberships set pin_hash = 'x'; raise exception 'pin_hash no debería ser escribible';
  exception when insufficient_privilege then null; end;
  begin update memberships set pin_failed_attempts = 0; raise exception 'contadores no deberían ser escribibles';
  exception when insufficient_privilege then null; end;

  insert into ctx values ('s_owner', (unlock_caja(b, '1234')->>'session'));
  insert into ctx values ('sp_owner', (unlock_caja(bp, '1234')->>'session'));
  if (select v from ctx where k = 's_owner') is null then raise exception 'unlock con PIN correcto debe dar sesión'; end if;
end $$;

-- Cajera: bloqueo tras 5 intentos fallidos
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d2', true) \gset
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); r json; i int;
begin
  perform set_pin(b, '4321');
  for i in 1..4 loop
    r := unlock_caja(b, '0000');
    if r->>'error' <> 'pin_incorrecto' or (r->>'attempts_left')::int <> 5 - i then raise exception 'intento % : %', i, r; end if;
  end loop;
  r := unlock_caja(b, '0000');
  if r->>'error' <> 'pin_bloqueado' then raise exception 'quinto intento debe bloquear: %', r; end if;
  r := unlock_caja(b, '4321');
  if r->>'error' <> 'pin_bloqueado' then raise exception 'con la cuenta bloqueada ni el PIN correcto entra: %', r; end if;
end $$;
reset role;
update memberships set pin_locked_until = clock_timestamp() - interval '1 second'
  where user_id = '00000000-0000-0000-0000-0000000000d2';  -- pasan los 15 minutos
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); r json;
begin
  r := unlock_caja(b, '4321');
  if (r->>'ok')::boolean is not true then raise exception 'tras el bloqueo debe poder entrar: %', r; end if;
  insert into ctx values ('s_staff', r->>'session');
  -- las sesiones de caja no se pueden leer directamente (solo vía funciones)
  begin perform count(*) from caja_sessions; raise exception 'caja_sessions no debería ser legible';
  exception when insufficient_privilege then null; end;
end $$;

-- Ajena (no es miembro) no puede abrir caja
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d3', true) \gset
do $$
begin
  begin perform unlock_caja((select v::uuid from ctx where k = 'biz'), '1234'); raise exception 'ajena no debería abrir caja';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
end $$;

-- B. Sesión de caja: atada a usuario, negocio y vigencia --------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d2', true) \gset
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); bp uuid := (select v::uuid from ctx where k = 'bizp');
        so uuid := (select v::uuid from ctx where k = 's_owner'); ss uuid := (select v::uuid from ctx where k = 's_staff');
begin
  begin perform find_card(so, b, '987654321'); raise exception 'sesión de otro usuario debería fallar';
  exception when others then if sqlerrm <> 'sesion_caja_invalida' then raise; end if; end;
  begin perform find_card(ss, bp, '987654321'); raise exception 'sesión de otro negocio debería fallar';
  exception when others then if sqlerrm <> 'sesion_caja_invalida' then raise; end if; end;
  begin perform find_card(gen_random_uuid(), b, '987654321'); raise exception 'sesión inventada debería fallar';
  exception when others then if sqlerrm <> 'sesion_caja_invalida' then raise; end if; end;
end $$;

-- C. Buscar --------------------------------------------------------------------------------------------
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); ss uuid := (select v::uuid from ctx where k = 's_staff');
        tk text := (select v from ctx where k = 'token'); j json; q text;
begin
  foreach q in array array['+56 9 8765 4321', '987654321', '87654321', '56987654321', tk, 'https://puntofiel.cl/t/' || tk]
  loop
    j := find_card(ss, b, q);
    if j is null or j->>'customer' <> 'Camila Rojas' then raise exception 'búsqueda "%" no encontró a Camila: %', q, j; end if;
  end loop;
  if find_card(ss, b, '+56 9 1111 2222') is not null then raise exception 'cliente de otro negocio no debe aparecer'; end if;
  if find_card(ss, b, '12345') is not null then raise exception 'consulta corta debe dar null'; end if;
  if find_card(ss, b, '   ') is not null then raise exception 'consulta vacía debe dar null'; end if;
  j := find_card(ss, b, '987654321');
  if j->'rewards'->0->>'name' <> 'Café gratis' or (j->'rewards'->0->>'affordable')::boolean then raise exception 'premios: %', j->'rewards'; end if;
  if j->>'phone' <> '+56987654321' or (j->>'balance')::int <> 0 then raise exception 'ficha: %', j; end if;
end $$;

-- D. Sumar -----------------------------------------------------------------------------------------------
do $$
declare ss uuid := (select v::uuid from ctx where k = 's_staff'); c uuid := (select v::uuid from ctx where k = 'card');
        j json;
begin
  j := add_transaction(ss, c, null);
  if (j->>'balance')::int <> 1 then raise exception 'primer sello: %', j; end if;
  if (j->>'cooldown_remaining_seconds')::int <= 0 then raise exception 'debe informar el cooldown: %', j; end if;

  begin perform add_transaction(ss, c, null); raise exception 'segundo sello inmediato debería fallar';
  exception when others then if sqlerrm <> 'cooldown' then raise; end if; end;
  begin perform add_transaction(ss, gen_random_uuid(), null); raise exception 'tarjeta inexistente debería fallar';
  exception when others then if sqlerrm <> 'tarjeta_no_encontrada' then raise; end if; end;
  begin perform add_transaction(ss, c, -5); raise exception 'monto negativo debería fallar';
  exception when others then if sqlerrm <> 'monto_invalido' then raise; end if; end;
end $$;
reset role;
update cards set last_earn_at = clock_timestamp() - interval '31 minutes' where id = (select v::uuid from ctx where k = 'card');
update programs set min_amount_per_stamp = 1000 where business_id = (select v::uuid from ctx where k = 'biz');
set local role authenticated;
do $$
declare ss uuid := (select v::uuid from ctx where k = 's_staff'); c uuid := (select v::uuid from ctx where k = 'card'); j json;
begin
  begin perform add_transaction(ss, c, null); raise exception 'sin monto bajo mínimo debería fallar';
  exception when others then if sqlerrm <> 'monto_minimo' then raise; end if; end;
  begin perform add_transaction(ss, c, 999); raise exception '999 bajo mínimo debería fallar';
  exception when others then if sqlerrm <> 'monto_minimo' then raise; end if; end;
  j := add_transaction(ss, c, 1500);
  if (j->>'balance')::int <> 2 or (j->'last_transaction'->>'delta')::int <> 1 then raise exception 'sello con monto: %', j; end if;
end $$;
reset role;
update programs set min_amount_per_stamp = 0 where business_id = (select v::uuid from ctx where k = 'biz');
do $$
declare t transactions;
begin
  select * into t from transactions where card_id = (select v::uuid from ctx where k = 'card') and kind = 'earn' order by created_at desc limit 1;
  if t.source <> 'caja' or t.amount_clp <> 1500 or t.staff_id is distinct from
     (select id from memberships where user_id = '00000000-0000-0000-0000-0000000000d2') then
    raise exception 'la transacción debe registrar staff, fuente y monto: %', t;
  end if;
end $$;

-- Puntos (negocio P): floor en enteros, montos inválidos, sesión de otro negocio
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
set local role authenticated;
do $$
declare spo uuid := (select v::uuid from ctx where k = 'sp_owner'); so uuid := (select v::uuid from ctx where k = 's_owner');
        cp uuid := (select v::uuid from ctx where k = 'cardp'); j json;
begin
  j := add_transaction(spo, cp, 2500);                      -- 2500/1000*3 = 7,5 -> 7
  if (j->>'balance')::int <> 7 then raise exception 'puntos con floor: %', j; end if;
  j := add_transaction(spo, cp, 999);                       -- 2,997 -> 2
  if (j->>'balance')::int <> 9 then raise exception 'puntos 999: %', j; end if;
  begin perform add_transaction(spo, cp, 100); raise exception 'monto que da 0 puntos debería fallar';
  exception when others then if sqlerrm <> 'monto_invalido' then raise; end if; end;
  begin perform add_transaction(spo, cp, null); raise exception 'puntos sin monto debería fallar';
  exception when others then if sqlerrm <> 'monto_invalido' then raise; end if; end;
  begin perform add_transaction(so, cp, 2500); raise exception 'sesión del negocio A en tarjeta de P debería fallar';
  exception when others then if sqlerrm <> 'sesion_caja_invalida' then raise; end if; end;
end $$;

-- E. Programa inactivo y canje ----------------------------------------------------------------------------
reset role;
update programs set active = false where business_id = (select v::uuid from ctx where k = 'biz');
update cards set last_earn_at = null where id = (select v::uuid from ctx where k = 'card');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d2', true) \gset
set local role authenticated;
do $$
begin
  begin perform add_transaction((select v::uuid from ctx where k = 's_staff'), (select v::uuid from ctx where k = 'card'), null);
    raise exception 'programa inactivo debería fallar';
  exception when others then if sqlerrm <> 'programa_inactivo' then raise; end if; end;
end $$;
reset role;
update programs set active = true where business_id = (select v::uuid from ctx where k = 'biz');
set local role authenticated;
do $$
declare ss uuid := (select v::uuid from ctx where k = 's_staff'); c uuid := (select v::uuid from ctx where k = 'card');
        r_cafe uuid := (select id from rewards where name = 'Café gratis'); r_postre uuid := (select id from rewards where name = 'Postre');
        r_puntos uuid := (select id from rewards where name = 'Premio puntos'); j json;
begin
  begin perform redeem_reward(ss, c, r_postre); raise exception 'saldo 2 < costo 5 debería fallar';
  exception when others then if sqlerrm <> 'saldo_insuficiente' then raise; end if; end;
  begin perform redeem_reward(ss, c, gen_random_uuid()); raise exception 'premio inexistente debería fallar';
  exception when others then if sqlerrm <> 'premio_invalido' then raise; end if; end;
  begin perform redeem_reward(ss, c, r_puntos); raise exception 'premio de otro negocio debería fallar';
  exception when others then if sqlerrm <> 'premio_invalido' then raise; end if; end;
  begin perform redeem_reward(ss, gen_random_uuid(), r_cafe); raise exception 'tarjeta inexistente debería fallar';
  exception when others then if sqlerrm <> 'tarjeta_no_encontrada' then raise; end if; end;

  j := redeem_reward(ss, c, r_cafe);
  if (j->>'balance')::int <> 0 then raise exception 'canje: %', j; end if;
  begin perform redeem_reward(ss, c, r_cafe); raise exception 'saldo 0 debería fallar';
  exception when others then if sqlerrm <> 'saldo_insuficiente' then raise; end if; end;
end $$;
reset role;
do $$
begin
  if (select count(*) from redemptions) <> 1 then raise exception 'debe existir un canje'; end if;
  update rewards set active = false where name = 'Café gratis';
end $$;
set local role authenticated;
do $$
begin
  begin perform redeem_reward((select v::uuid from ctx where k = 's_staff'), (select v::uuid from ctx where k = 'card'), (select id from rewards where name = 'Café gratis'));
    raise exception 'premio inactivo debería fallar';
  exception when others then if sqlerrm <> 'premio_invalido' then raise; end if; end;
end $$;
reset role;
update rewards set active = true where name = 'Café gratis';
set local role authenticated;

-- F. Anular --------------------------------------------------------------------------------------------------
-- Estado: balance 0; transacciones: earn(1), earn(1), redeem(-2). Última = canje.
do $$
declare ss uuid := (select v::uuid from ctx where k = 's_staff'); c uuid := (select v::uuid from ctx where k = 'card');
        t_redeem uuid; t_first_earn uuid; j json;
begin
  select id into t_redeem from transactions where card_id = c and kind = 'redeem';
  select id into t_first_earn from transactions where card_id = c and kind = 'earn' order by created_at limit 1;

  begin perform void_transaction(ss, t_redeem, 'ab'); raise exception 'motivo corto debería fallar';
  exception when others then if sqlerrm <> 'motivo_requerido' then raise; end if; end;
  begin perform void_transaction(ss, t_first_earn, 'error de digitación'); raise exception 'cajera no anula una operación antigua';
  exception when others then if sqlerrm <> 'solo_ultima_operacion' then raise; end if; end;

  j := void_transaction(ss, t_redeem, 'canje por error');   -- anula el canje: devuelve los sellos
  if (j->>'balance')::int <> 2 then raise exception 'anular canje: %', j; end if;
  if j->'last_transaction'->>'kind' <> 'void' or (j->'last_transaction'->>'voidable')::boolean then raise exception 'la anulación no es anulable: %', j; end if;

  begin perform void_transaction(ss, t_redeem, 'otra vez'); raise exception 'doble anulación debería fallar';
  exception when others then if sqlerrm <> 'ya_anulada' then raise; end if; end;
  begin perform void_transaction(ss, (select id from transactions where kind = 'void' limit 1), 'anular anulación'); raise exception 'anular una anulación debería fallar';
  exception when others then if sqlerrm <> 'no_anulable' then raise; end if; end;
  begin perform void_transaction(ss, gen_random_uuid(), 'no existe'); raise exception 'transacción inexistente debería fallar';
  exception when others then if sqlerrm <> 'transaccion_no_encontrada' then raise; end if; end;
end $$;
reset role;
-- La dueña (no la cajera) puede anular una operación antigua; el saldo ya gastado no se puede anular.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
set local role authenticated;
do $$
declare so uuid := (select v::uuid from ctx where k = 's_owner'); c uuid := (select v::uuid from ctx where k = 'card');
        t_first uuid; t_second uuid; j json;
begin
  select id into t_first from transactions where card_id = c and kind = 'earn' order by created_at limit 1;
  select id into t_second from transactions where card_id = c and kind = 'earn' order by created_at desc limit 1;

  -- balance 2 (dos sellos): anular el segundo
  j := void_transaction(so, t_second, 'sello duplicado');
  if (j->>'balance')::int <> 1 or (select lifetime from cards where id = c) <> 1 then
    raise exception 'anular sello: % lifetime=%', j, (select lifetime from cards where id = c);
  end if;
  -- el antifraude pasa a mirar la última suma vigente (el primer sello)
  if (select last_earn_at from cards where id = c) is distinct from (select created_at from transactions where id = t_first) then
    raise exception 'last_earn_at debe volver a la suma vigente anterior';
  end if;
  -- anular también el primero: ya no hay sumas vigentes
  j := void_transaction(so, t_first, 'prueba');
  if (j->>'balance')::int <> 0 or (select last_earn_at from cards where id = c) is not null then
    raise exception 'sin sumas vigentes last_earn_at debe ser null: %', j;
  end if;
end $$;

-- Con last_earn_at nulo la cajera puede sumar de inmediato
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d2', true) \gset
do $$
declare j json;
begin
  j := add_transaction((select v::uuid from ctx where k = 's_staff'), (select v::uuid from ctx where k = 'card'), null);
  if (j->>'balance')::int <> 1 then raise exception 'sumar tras anular: %', j; end if;
end $$;
reset role;
update cards set balance = 0 where id = (select v::uuid from ctx where k = 'card');   -- simula saldo ya gastado
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
set local role authenticated;
do $$
begin
  begin
    perform void_transaction((select v::uuid from ctx where k = 's_owner'),
      (select id from transactions where card_id = (select v::uuid from ctx where k = 'card') and kind = 'earn' and not exists (select 1 from transactions v where v.voids_tx = transactions.id) limit 1),
      'ya gastado');
    raise exception 'anular un sello ya gastado debería fallar';
  exception when others then if sqlerrm <> 'saldo_insuficiente_para_anular' then raise; end if; end;
end $$;

-- G. Inmutabilidad -------------------------------------------------------------------------------------------
reset role;
do $$
declare t uuid := (select id from transactions limit 1);
begin
  begin update transactions set delta = 99 where id = t; raise exception 'update de transacción debería fallar';
  exception when others then if sqlerrm <> 'transaccion_inmutable' then raise; end if; end;
  begin delete from transactions where id = t; raise exception 'delete directo de transacción debería fallar';
  exception when others then if sqlerrm <> 'transaccion_inmutable' then raise; end if; end;
end $$;
-- ...pero borrar al cliente (supresión de datos) sí elimina su historial en cascada
delete from customers where id = (select customer_id from cards where id = (select v::uuid from ctx where k = 'cardp'));
do $$
begin
  if exists (select 1 from transactions where card_id = (select v::uuid from ctx where k = 'cardp')) then
    raise exception 'la supresión del cliente debe borrar su historial';
  end if;
end $$;

-- H. Invitaciones --------------------------------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz');
begin
  perform invite_staff(b, '  Nueva@Correo.cl ');
  begin perform invite_staff(b, 'nueva@correo.cl'); raise exception 'invitación repetida debería fallar';
  exception when others then if sqlerrm <> 'invitacion_pendiente' then raise; end if; end;
  begin perform invite_staff(b, 'no-es-correo'); raise exception 'correo inválido debería fallar';
  exception when others then if sqlerrm <> 'correo_invalido' then raise; end if; end;
  begin perform invite_staff(b, 'javiera@cafe.cl'); raise exception 'ya es miembro debería fallar';
  exception when others then if sqlerrm <> 'ya_es_miembro' then raise; end if; end;
  if (select count(*) from invitations) <> 1 then raise exception 'la dueña ve sus invitaciones'; end if;
end $$;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d2', true) \gset
do $$
begin
  begin perform invite_staff((select v::uuid from ctx where k = 'biz'), 'otra@correo.cl'); raise exception 'staff no invita';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
  if (select count(*) from invitations) <> 0 then raise exception 'staff no ve invitaciones'; end if;
end $$;
-- Un usuario con OTRO correo no hereda la invitación
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d3', true) \gset
select set_config('request.jwt.claims', '{"email":"afuera@otro.cl"}', true) \gset
do $$ begin if accept_invitations() <> 0 then raise exception 'correo distinto no debe aceptar'; end if; end $$;
-- La persona invitada entra como staff, una sola vez
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d4', true) \gset
select set_config('request.jwt.claims', '{"email":"Nueva@correo.cl"}', true) \gset
do $$
begin
  if accept_invitations() <> 1 then raise exception 'debe aceptar la invitación'; end if;
  if accept_invitations() <> 0 then raise exception 'la invitación se usa una sola vez'; end if;
  if (select role from memberships where user_id = '00000000-0000-0000-0000-0000000000d4') <> 'staff' then
    raise exception 'debe quedar como staff';
  end if;
end $$;

-- I. Último dueño ---------------------------------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', true) \gset
select set_config('request.jwt.claims', '', true) \gset
do $$
declare m uuid := (select id from memberships where user_id = '00000000-0000-0000-0000-0000000000d1' and business_id = (select v::uuid from ctx where k = 'biz'));
begin
  begin delete from memberships where id = m; raise exception 'borrar al último dueño debería fallar';
  exception when others then if sqlerrm <> 'ultimo_dueno' then raise; end if; end;
  begin update memberships set role = 'staff' where id = m; raise exception 'degradar al último dueño debería fallar';
  exception when others then if sqlerrm <> 'ultimo_dueno' then raise; end if; end;
end $$;
reset role;
-- con un segundo dueño sí se puede
update memberships set role = 'owner' where user_id = '00000000-0000-0000-0000-0000000000d2';
set local role authenticated;
do $$
declare m uuid := (select id from memberships where user_id = '00000000-0000-0000-0000-0000000000d1' and business_id = (select v::uuid from ctx where k = 'biz'));
begin
  update memberships set role = 'staff' where id = m;
  if (select role from memberships where id = m) <> 'staff' then raise exception 'con otro dueño se puede degradar'; end if;
end $$;

-- J. Sin sesión (anon) no puede usar nada de la caja ------------------------------------------------------------
reset role;
select set_config('request.jwt.claim.sub', '', true) \gset
set local role anon;
do $$
begin
  begin perform unlock_caja(gen_random_uuid(), '1234'); raise exception 'anon unlock'; exception when insufficient_privilege then null; end;
  begin perform find_card(gen_random_uuid(), gen_random_uuid(), '987654321'); raise exception 'anon find'; exception when insufficient_privilege then null; end;
  begin perform void_transaction(gen_random_uuid(), gen_random_uuid(), 'abc'); raise exception 'anon void'; exception when insufficient_privilege then null; end;
  begin perform invite_staff(gen_random_uuid(), 'a@b.cl'); raise exception 'anon invite'; exception when insufficient_privilege then null; end;
  begin perform set_pin(gen_random_uuid(), '1234'); raise exception 'anon set_pin'; exception when insufficient_privilege then null; end;
  begin perform caja_card_json(gen_random_uuid()); raise exception 'anon helper'; exception when insufficient_privilege then null; end;
end $$;

reset role;
rollback;
select 'ok: caja, PIN, antifraude, anulación, inmutabilidad y equipo verificados' as resultado;
