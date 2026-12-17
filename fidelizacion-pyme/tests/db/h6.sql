-- H6 (1/3): límites por plan en el servidor, plan no editable por el dueño, campañas solo con plan.
-- Desde H10 el plan inicial es la prueba (`trial`); para ejercitar los topes sin 1.000 altas se bajan los de la
-- prueba dentro de la transacción (los valores reales se verifican en h10.sql).
\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'duena@cafe.cl'),
  ('00000000-0000-0000-0000-0000000000a2', 'otra@tienda.cl');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) \gset
set local role authenticated;
insert into ctx select 'biz', id::text from create_business('Café Planes', 'cafe-planes');
reset role;
insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
  select v::uuid, 'stamps', 'Club', 8, 0, 0 from ctx where k = 'biz';

-- A. El dueño no puede cambiarse el plan, pero sí la marca --------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz');
begin
  begin update businesses set plan = 'plus' where id = b; raise exception 'el dueño no debe poder cambiar el plan';
  exception when insufficient_privilege then null; end;
  begin update businesses set slug = 'otro' where id = b; raise exception 'el slug no se edita';
  exception when insufficient_privilege then null; end;
  update businesses set name = 'Café Planes SpA', brand_color = '#112233' where id = b;
  if (select name from businesses where id = b) <> 'Café Planes SpA' then raise exception 'la marca sí se edita'; end if;
  if (select plan from businesses where id = b) <> 'trial' then raise exception 'el plan sigue en prueba'; end if;
end $$;
reset role;

-- B. Tope de clientes (se simula uno bajo: 50) -----------------------------------------------------------
update plan_limits set max_customers = 50, max_members = 1, campaigns_enabled = false where plan = 'trial';
set local role anon;
do $$
declare i int;
begin
  for i in 1..50 loop
    perform enroll_customer('cafe-planes', 'Cliente ' || i, '+5691000' || lpad(i::text, 4, '0'), null, true);
  end loop;
  begin perform enroll_customer('cafe-planes', 'Uno de más', '+56910009999', null, true); raise exception 'el cliente 51 debería fallar';
  exception when others then if sqlerrm <> 'limite_clientes' then raise; end if; end;
  -- un celular ya inscrito sigue respondiendo lo mismo que antes cuando hay cupo; al tope manda el límite
end $$;
reset role;

-- uso del plan visible para la dueña, no para ajenos
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); u json;
begin
  u := plan_usage(b);
  if u->>'plan' <> 'trial' or (u->>'customers')::int <> 50 or (u->>'max_customers')::int <> 50
     or (u->>'members')::int <> 1 or (u->>'max_members')::int <> 1 or (u->>'campaigns_enabled')::boolean then
    raise exception 'plan_usage con topes bajos: %', u; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a2', true) \gset
set local role authenticated;
do $$ begin
  begin perform plan_usage((select v::uuid from ctx where k = 'biz')); raise exception 'ajeno no ve el uso';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
end $$;
reset role;

-- C. Equipo de 1 persona y sin campañas (topes simulados) ---------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz');
begin
  begin perform invite_staff(b, 'cajera@cafe.cl'); raise exception 'sin cupo no invita';
  exception when others then if sqlerrm <> 'limite_equipo' then raise; end if; end;
  begin insert into campaigns (business_id, name, segment, message) values (b, 'x', 'all', 'Hola');
    raise exception 'sin campañas no guarda';
  exception when others then if sqlerrm <> 'plan_sin_campanas' then raise; end if; end;
end $$;
reset role;

-- D. Pasa a Pro (lo hace la plataforma): se levantan los topes --------------------------------------------
update businesses set plan = 'pro' where id = (select v::uuid from ctx where k = 'biz');
set local role anon;
do $$ begin
  perform enroll_customer('cafe-planes', 'Cliente 51', '+56910009999', null, true);
end $$;
reset role;
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); i int;
begin
  -- Pro: 5 personas (la dueña + 4 invitaciones pendientes)
  for i in 1..4 loop perform invite_staff(b, 'c' || i || '@cafe.cl'); end loop;
  begin perform invite_staff(b, 'c5@cafe.cl'); raise exception 'la 5.ª invitación debería fallar';
  exception when others then if sqlerrm <> 'limite_equipo' then raise; end if; end;
  -- los errores previos siguen mandando sobre el límite
  begin perform invite_staff(b, 'c1@cafe.cl'); raise exception 'repetida';
  exception when others then if sqlerrm <> 'invitacion_pendiente' then raise; end if; end;
  -- cancelar una invitación libera el cupo
  delete from invitations where business_id = b and email = 'c4@cafe.cl';
  perform invite_staff(b, 'c5@cafe.cl');
  insert into campaigns (business_id, name, segment, message) values (b, 'Reactivación', 'inactive_30d', 'Hola {nombre}');
  if (plan_usage(b)->>'campaigns_enabled')::boolean is not true then raise exception 'campañas en Pro'; end if;
end $$;
reset role;

-- E. Plus: topes más altos; anónimo no puede ver el uso -----------------------------------------------------
update businesses set plan = 'plus' where id = (select v::uuid from ctx where k = 'biz');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) \gset
set local role authenticated;
do $$ begin
  if (plan_usage((select v::uuid from ctx where k = 'biz'))->>'max_customers')::int <> 5000 then raise exception 'plus 5000'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub', '', true) \gset
set local role anon;
do $$ begin
  begin perform plan_usage(gen_random_uuid()); raise exception 'anon plan_usage'; exception when insufficient_privilege then null; end;
  begin perform * from plan_limits; raise exception 'anon plan_limits'; exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select 'ok: límites por plan, plan protegido y campañas por plan verificados' as resultado;
