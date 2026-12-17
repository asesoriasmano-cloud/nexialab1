-- H10: prueba de 14 días. Mientras dura, el negocio opera; al vencer queda en pausa (no suma ni inscribe,
-- sí canjea); al pasar a un plan de pago vuelve a operar. Transacción revertida al final.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e1', 'duena@cafe10.cl');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
insert into ctx select 'biz', id::text from create_business('Café Diez', 'cafe-diez');
reset role;
insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
  select v::uuid, 'stamps', 'Club', 2, 0, 0 from ctx where k = 'biz';
insert into rewards (business_id, program_id, name, cost)
  select b.id, p.id, 'Café gratis', 2 from businesses b join programs p on p.business_id = b.id where b.slug = 'cafe-diez';

-- 1. Negocio nuevo: en prueba, 14 días, con los topes y capacidades del plan de entrada -----------------
do $$
declare b businesses := (select b from businesses b where slug = 'cafe-diez');
begin
  if b.plan <> 'trial' then raise exception 'el negocio nuevo debe partir en prueba: %', b.plan; end if;
  if b.trial_ends_at < now() + interval '13 days 23 hours' or b.trial_ends_at > now() + interval '14 days 1 hour' then
    raise exception 'la prueba dura 14 días: %', b.trial_ends_at; end if;
  if (select (max_customers, max_members, campaigns_enabled) from plan_limits where plan = 'trial') is distinct from (1000, 5, true) then
    raise exception 'topes de la prueba'; end if;
  if exists (select 1 from plan_limits where plan = 'free') then raise exception 'ya no existe el plan gratis'; end if;
end $$;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
do $$
declare u json := plan_usage((select v::uuid from ctx where k = 'biz'));
begin
  if u->>'plan' <> 'trial' or (u->>'active')::boolean is not true or (u->>'trial_days_left')::int <> 14
     or (u->>'max_customers')::int <> 1000 or (u->>'campaigns_enabled')::boolean is not true then
    raise exception 'plan_usage en prueba: %', u; end if;
end $$;
select set_pin((select v::uuid from ctx where k = 'biz'), '1234');
insert into ctx values ('sesion', unlock_caja((select v::uuid from ctx where k = 'biz'), '1234')->>'session');
reset role;

-- 2. Mientras dura la prueba se inscribe, se suma y se guardan campañas ----------------------------------
set local role anon;
insert into ctx values ('token', enroll_customer('cafe-diez', 'Camila Rojas', '+56987654321', null, true));
reset role;
insert into ctx select 'card', c.id::text from cards c where c.token = (select v from ctx where k = 'token');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
select add_transaction((select v::uuid from ctx where k = 'sesion'), (select v::uuid from ctx where k = 'card'), null);
select add_transaction((select v::uuid from ctx where k = 'sesion'), (select v::uuid from ctx where k = 'card'), null);
insert into campaigns (business_id, name, segment, message)
  select v::uuid, 'Prueba', 'all', 'Hola {nombre}' from ctx where k = 'biz';
reset role;

-- 3. Prueba vencida: no inscribe, no suma, no guarda campañas; sí canjea lo ya ganado -------------------
update businesses set trial_ends_at = now() - interval '1 minute' where slug = 'cafe-diez';
set local role anon;
do $$ begin
  begin perform enroll_customer('cafe-diez', 'Otra Persona', '+56911112222', null, true);
    raise exception 'vencida no debe inscribir';
  exception when others then if sqlerrm <> 'prueba_vencida' then raise; end if; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
do $$
declare s uuid := (select v::uuid from ctx where k = 'sesion'); c uuid := (select v::uuid from ctx where k = 'card');
        biz uuid := (select v::uuid from ctx where k = 'biz'); u json;
begin
  begin perform add_transaction(s, c, null); raise exception 'vencida no debe sumar';
  exception when others then if sqlerrm <> 'prueba_vencida' then raise; end if; end;
  begin insert into campaigns (business_id, name, segment, message) values (biz, 'x', 'all', 'Hola');
    raise exception 'vencida no guarda campañas';
  exception when others then if sqlerrm <> 'prueba_vencida' then raise; end if; end;
  u := plan_usage(biz);
  if (u->>'active')::boolean is not false or (u->>'trial_days_left')::int <> 0 then raise exception 'plan_usage vencido: %', u; end if;
  -- canjear lo ya ganado sigue funcionando
  perform redeem_reward(s, c, (select id from rewards where name = 'Café gratis'));
  if (select balance from cards where id = c) <> 0 then raise exception 'el canje debía descontar el saldo'; end if;
end $$;
reset role;

-- 4. Pasa a un plan de pago (lo hace la plataforma): vuelve a operar ---------------------------------------
update businesses set plan = 'pro' where slug = 'cafe-diez';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
do $$
declare u json;
begin
  perform add_transaction((select v::uuid from ctx where k = 'sesion'), (select v::uuid from ctx where k = 'card'), null);
  u := plan_usage((select v::uuid from ctx where k = 'biz'));
  if (u->>'active')::boolean is not true or u->>'trial_days_left' is not null then raise exception 'plan_usage pro: %', u; end if;
end $$;
reset role;
set local role anon;
select enroll_customer('cafe-diez', 'Otra Persona', '+56911112222', null, true);
reset role;

-- 5. El dueño no puede alargarse la prueba ------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
do $$ begin
  begin update businesses set trial_ends_at = now() + interval '5 years' where slug = 'cafe-diez';
    raise exception 'el dueño no debe tocar la fecha de la prueba';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select 'ok: prueba de 14 días, pausa al vencer (se canjea, no se suma) y reactivación con plan de pago' as resultado;
