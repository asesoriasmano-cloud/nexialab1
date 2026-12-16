-- H9: recuperar la tarjeta desde la caja. Transacción revertida al final.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'duena@cafe9.cl'),
  ('00000000-0000-0000-0000-0000000000f2', 'otra@local9.cl');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

-- Dos negocios, cada uno con su dueña y su sesión de caja ---------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f1', true) \gset
set local role authenticated;
insert into ctx select 'biz', id::text from create_business('Café Nueve', 'cafe-nueve');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', true) \gset
set local role authenticated;
insert into ctx select 'biz2', id::text from create_business('Local Dos', 'local-dos');
reset role;

insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
  select v::uuid, 'stamps', 'Club', 8, 0, 0 from ctx where k in ('biz', 'biz2');

set local role anon;
insert into ctx values ('token', enroll_customer('cafe-nueve', 'Camila Rojas', '+56987654321', null, true));
reset role;
insert into ctx select 'card', c.id::text from cards c where c.token = (select v from ctx where k = 'token');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f1', true) \gset
set local role authenticated;
select set_pin((select v::uuid from ctx where k = 'biz'), '1234');
insert into ctx values ('sesion', unlock_caja((select v::uuid from ctx where k = 'biz'), '1234')->>'session');
reset role;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', true) \gset
set local role authenticated;
select set_pin((select v::uuid from ctx where k = 'biz2'), '4321');
insert into ctx values ('sesion2', unlock_caja((select v::uuid from ctx where k = 'biz2'), '4321')->>'session');
reset role;

-- 1. Con su sesión de caja, la dueña obtiene el enlace de la tarjeta registrada ------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f1', true) \gset
set local role authenticated;
do $$
declare r json := card_recovery_link((select v::uuid from ctx where k = 'sesion'), (select v::uuid from ctx where k = 'card'));
begin
  if r->>'token' <> (select v from ctx where k = 'token') then raise exception 'token distinto: %', r; end if;
  if r->>'phone' <> '+56987654321' then raise exception 'debe ir al celular registrado: %', r; end if;
  if r->>'customer' <> 'Camila Rojas' or r->>'business' <> 'Café Nueve' then raise exception 'datos: %', r; end if;
end $$;

-- 2. Sin sesión de caja válida, no entrega nada ---------------------------------------------------------
do $$
begin
  begin perform card_recovery_link('00000000-0000-0000-0000-00000000dead', (select v::uuid from ctx where k = 'card'));
    raise exception 'una sesión inventada no debería servir';
  exception when others then if sqlerrm <> 'sesion_caja_invalida' then raise; end if; end;

  begin perform card_recovery_link(null, (select v::uuid from ctx where k = 'card'));
    raise exception 'sin sesión no debería servir';
  exception when others then if sqlerrm <> 'sesion_caja_invalida' then raise; end if; end;

  begin perform card_recovery_link((select v::uuid from ctx where k = 'sesion'), '00000000-0000-0000-0000-00000000beef');
    raise exception 'una tarjeta inexistente no debería devolver nada';
  exception when others then if sqlerrm <> 'tarjeta_no_encontrada' then raise; end if; end;
end $$;
reset role;

-- 3. La caja de OTRO negocio no puede pedir la tarjeta de este -----------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', true) \gset
set local role authenticated;
do $$
begin
  begin perform card_recovery_link((select v::uuid from ctx where k = 'sesion2'), (select v::uuid from ctx where k = 'card'));
    raise exception 'la caja de otro negocio no debería ver esta tarjeta';
  exception when others then if sqlerrm <> 'sesion_caja_invalida' then raise; end if; end;
end $$;
reset role;

-- 4. Un usuario sin sesión (anónimo) no puede ejecutar la función ----------------------------------------
select set_config('request.jwt.claim.sub', '', true) \gset
set local role anon;
do $$
begin
  begin perform card_recovery_link((select v::uuid from ctx where k = 'sesion'), (select v::uuid from ctx where k = 'card'));
    raise exception 'anon no debería poder ejecutarla';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- 5. enroll_customer sigue sin entregar el token de un celular ya inscrito ----------------------------
set local role anon;
do $$
begin
  begin perform enroll_customer('cafe-nueve', 'Impostor', '+56987654321', null, true);
    raise exception 'no debería devolver el token de un celular ya inscrito';
  exception when others then if sqlerrm <> 'telefono_registrado' then raise; end if; end;
end $$;
reset role;

rollback;
select 'ok: la caja recupera la tarjeta solo con sesión vigente y al celular registrado' as resultado;
