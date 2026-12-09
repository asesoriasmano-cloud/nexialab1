-- H3: inscripción pública, tarjeta por token y derechos sobre los datos. Transacción revertida al final.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000c1'), ('00000000-0000-0000-0000-0000000000c2');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

-- Negocio A con programa y premios; negocio B sin programa.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', true) \gset
set local role authenticated;
select create_business('Café Peñuelas', 'cafe-penuelas') \gset
insert into programs (business_id, type, name, stamps_goal) select id, 'stamps', 'Club Peñuelas', 8 from businesses where slug = 'cafe-penuelas';
insert into rewards (business_id, program_id, name, cost)
  select business_id, id, 'Postre del día', 12 from programs;
insert into rewards (business_id, program_id, name, cost)
  select business_id, id, 'Café grande gratis', 8 from programs;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c2', true) \gset
select create_business('Peluquería Sol', 'peluqueria-sol') \gset
reset role;
select set_config('request.jwt.claim.sub', '', true) \gset

-- Todo lo que sigue es como visitante sin sesión
set local role anon;

-- 1. Datos públicos del negocio
do $$
declare j json;
begin
  j := get_public_business('Cafe-Penuelas');
  if j is null or j->>'name' <> 'Café Peñuelas' or j->'program'->>'type' <> 'stamps' then
    raise exception 'get_public_business debería devolver el negocio con su programa: %', j;
  end if;
  if get_public_business('no-existe') is not null then raise exception 'slug inexistente debería dar null'; end if;
  if get_public_business('peluqueria-sol') is not null then raise exception 'negocio sin programa no debería publicarse'; end if;
end $$;

-- 2. Inscripción: validaciones
do $$
begin
  begin perform enroll_customer('cafe-penuelas', 'Camila Rojas', '+56987654321', null, false);
    raise exception 'sin consentimiento debería fallar';
  exception when others then if sqlerrm <> 'consentimiento_requerido' then raise; end if; end;
  begin perform enroll_customer('cafe-penuelas', 'Camila Rojas', '+56987654321', null, null);
    raise exception 'consentimiento nulo debería fallar';
  exception when others then if sqlerrm <> 'consentimiento_requerido' then raise; end if; end;
  begin perform enroll_customer('cafe-penuelas', 'Camila', '987654321', null, true);
    raise exception 'teléfono sin +56 debería fallar';
  exception when others then if sqlerrm <> 'telefono_invalido' then raise; end if; end;
  begin perform enroll_customer('cafe-penuelas', '   ', '+56987654321', null, true);
    raise exception 'nombre vacío debería fallar';
  exception when others then if sqlerrm <> 'nombre_invalido' then raise; end if; end;
  begin perform enroll_customer('cafe-penuelas', 'Camila', '+56987654321', current_date + 1, true);
    raise exception 'cumpleaños futuro debería fallar';
  exception when others then if sqlerrm <> 'cumpleanos_invalido' then raise; end if; end;
  begin perform enroll_customer('peluqueria-sol', 'Camila', '+56987654321', null, true);
    raise exception 'negocio sin programa debería fallar';
  exception when others then if sqlerrm <> 'negocio_no_disponible' then raise; end if; end;
  begin perform enroll_customer('no-existe', 'Camila', '+56987654321', null, true);
    raise exception 'negocio inexistente debería fallar';
  exception when others then if sqlerrm <> 'negocio_no_disponible' then raise; end if; end;
end $$;
-- ninguna validación fallida dejó datos
reset role;
do $$ begin if (select count(*) from customers) <> 0 then raise exception 'no debe quedar ningún cliente tras errores'; end if; end $$;
set local role anon;

-- 3. Inscripción exitosa + tarjeta
do $$
declare t text; j json;
begin
  t := enroll_customer('cafe-penuelas', '  Camila Rojas ', '+56987654321', date '1990-05-17', true);
  if t !~ '^[0-9a-f]{24}$' then raise exception 'token inesperado: %', t; end if;
  insert into ctx values ('token', t);

  j := get_card(t);
  if j->>'customer' <> 'Camila Rojas' then raise exception 'nombre no normalizado: %', j; end if;
  if (j->>'balance')::int <> 0 then raise exception 'saldo inicial debe ser 0'; end if;
  if j->'business'->>'name' <> 'Café Peñuelas' then raise exception 'falta el negocio'; end if;
  if json_array_length(j->'rewards') <> 2 or j->'rewards'->0->>'name' <> 'Café grande gratis' then
    raise exception 'premios deben venir ordenados por costo: %', j->'rewards';
  end if;
  if j::text like '%business_id%' then raise exception 'get_card no debe exponer ids internos de negocio'; end if;
  if get_card('token-falso') is not null then raise exception 'token inexistente debe dar null'; end if;

  -- mismo celular: error, y sin filtrar el token existente
  begin perform enroll_customer('cafe-penuelas', 'Otra Persona', '+56987654321', null, true);
    raise exception 'celular repetido debería fallar';
  exception when others then if sqlerrm <> 'telefono_registrado' then raise; end if; end;
end $$;

-- 4. El visitante no puede leer tablas directamente
do $$
begin
  if (select count(*) from customers) <> 0 or (select count(*) from cards) <> 0 then
    raise exception 'anon no debe leer customers ni cards';
  end if;
end $$;

-- 5. Mismo celular en otro negocio es otra inscripción distinta (si tuviera programa)
reset role;
insert into programs (business_id, type, name, points_per_1000) select id, 'points', 'Puntos Sol', 1 from businesses where slug = 'peluqueria-sol';
set local role anon;
do $$
declare t2 text;
begin
  t2 := enroll_customer('peluqueria-sol', 'Camila Rojas', '+56987654321', null, true);
  if t2 = (select v from ctx where k = 'token') then raise exception 'tokens deben ser distintos por negocio'; end if;
end $$;

-- 6. Exportación (acceso) y eliminación (supresión)
reset role;
insert into transactions (business_id, card_id, kind, delta, amount_clp)
  select c.business_id, c.id, 'earn', 1, 3500 from cards c where c.token = (select v from ctx where k = 'token');
set local role anon;
do $$
declare t text := (select v from ctx where k = 'token'); j json;
begin
  j := export_card_data(t);
  if j->'customer'->>'phone' <> '+56987654321' or j->'customer'->>'consent_at' is null then
    raise exception 'export incompleto: %', j;
  end if;
  if json_array_length(j->'transactions') <> 1 then raise exception 'export debe incluir movimientos'; end if;
  if export_card_data('token-falso') is not null then raise exception 'export con token falso debe dar null'; end if;

  if delete_card_data(t) is not true then raise exception 'delete debería devolver true'; end if;
  if get_card(t) is not null then raise exception 'la tarjeta debe desaparecer tras borrar'; end if;
  if delete_card_data(t) is not false then raise exception 'segundo delete debe devolver false'; end if;
end $$;
reset role;
do $$
begin
  if exists (select 1 from customers where phone = '+56987654321' and business_id = (select id from businesses where slug = 'cafe-penuelas')) then
    raise exception 'el cliente debe quedar eliminado';
  end if;
  if exists (select 1 from transactions) then raise exception 'los movimientos deben borrarse en cascada'; end if;
  -- y el cliente de OTRO negocio no se toca
  if (select count(*) from customers) <> 1 then raise exception 'solo debe quedar el cliente del otro negocio'; end if;
end $$;

rollback;
select 'ok: cliente, tarjeta y derechos sobre los datos verificados' as resultado;
