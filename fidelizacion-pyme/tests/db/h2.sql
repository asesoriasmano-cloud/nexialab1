-- H2: reglas del programa, premios y branding. Transacción revertida al final.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a1'),
  ('00000000-0000-0000-0000-0000000000b1');
create temp table ctx (k text primary key, v uuid);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) \gset
set local role authenticated;
insert into ctx select 'biz_a', id from create_business('Negocio A', 'negocio-a');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', true) \gset
insert into ctx select 'biz_b', id from create_business('Negocio B', 'negocio-b');
insert into programs (business_id, type, name, stamps_goal)
  select v, 'stamps', 'Club B', 8 from ctx where k = 'biz_b';
insert into ctx select 'prog_b', id from programs;  -- B solo ve el suyo
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) \gset

-- 1. Programas: configuración válida y rechazos
do $$
declare a uuid := (select v from ctx where k = 'biz_a'); pid uuid;
begin
  insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
    values (a, 'stamps', 'Club A', 8, 0, 30) returning id into pid;

  begin insert into programs (business_id, type, name, stamps_goal) values (a, 'stamps', 'Otro', 5);
    raise exception 'dos programas activos deberían fallar';
  exception when unique_violation then null; end;

  update programs set active = false where id = pid;
  begin insert into programs (business_id, type, name, stamps_goal) values (a, 'stamps', '', 5);
    raise exception 'nombre vacío debería fallar';
  exception when check_violation then null; end;
  begin insert into programs (business_id, type, name, stamps_goal) values (a, 'stamps', 'Sin meta', null);
    raise exception 'sellos sin meta debería fallar';
  exception when check_violation then null; end;
  begin insert into programs (business_id, type, name, points_per_1000) values (a, 'points', 'Puntos', 0);
    raise exception 'puntos por mil = 0 debería fallar';
  exception when check_violation then null; end;
  begin insert into programs (business_id, type, name, stamps_goal, cooldown_minutes) values (a, 'stamps', 'X', 5, -1);
    raise exception 'cooldown negativo debería fallar';
  exception when check_violation then null; end;
  update programs set active = true where id = pid;
  insert into ctx values ('prog_a', pid);
end $$;

-- 2. Premios: propio sí; colgar de un programa de otro negocio no (aunque se conozca su id)
do $$
declare a uuid := (select v from ctx where k = 'biz_a'); pa uuid := (select v from ctx where k = 'prog_a');
        pb uuid := (select v from ctx where k = 'prog_b');
begin
  insert into rewards (business_id, program_id, name, cost) values (a, pa, 'Café grande gratis', 8);
  begin insert into rewards (business_id, program_id, name, cost) values (a, pa, 'Gratis', 0);
    raise exception 'costo 0 debería fallar';
  exception when check_violation then null; end;
  if exists (select 1 from programs where id = pb) then raise exception 'A no debería ver el programa de B'; end if;
  begin insert into rewards (business_id, program_id, name, cost) values (a, pb, 'Cruzado', 1);
    raise exception 'premio con programa de otro negocio debería fallar';
  exception when others then if sqlerrm <> 'programa_de_otro_negocio' then raise; end if; end;
end $$;

reset role;
-- 3. El tipo se bloquea cuando existen tarjetas
insert into customers (business_id, name, phone, consent_at)
  select v, 'Camila', '+56987654321', now() from ctx where k = 'biz_a';
insert into cards (business_id, customer_id, program_id)
  select c.business_id, c.id, p.id from customers c join programs p on p.business_id = c.business_id where c.business_id = (select v from ctx where k = 'biz_a');
do $$
declare pa uuid := (select v from ctx where k = 'prog_a');
begin
  begin update programs set type = 'points', points_per_1000 = 1, stamps_goal = null where id = pa;
    raise exception 'cambiar tipo con tarjetas debería fallar';
  exception when others then if sqlerrm <> 'tipo_bloqueado' then raise; end if; end;
  update programs set name = 'Club Peñuelas', stamps_goal = 10 where id = pa;  -- lo demás sí se edita
end $$;

-- 4. Branding
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) \gset
set local role authenticated;
do $$
declare a uuid := (select v from ctx where k = 'biz_a');
begin
  update businesses set brand_color = '#0F766E', logo_url = 'https://cdn.ejemplo.cl/logo.png' where id = a;
  begin update businesses set brand_color = 'rojo' where id = a; raise exception 'color inválido debería fallar';
  exception when check_violation then null; end;
  begin update businesses set logo_url = 'javascript:alert(1)' where id = a; raise exception 'logo no https debería fallar';
  exception when check_violation then null; end;
end $$;

reset role;
rollback;
select 'ok: programa, premios y branding verificados' as resultado;
