-- H3 — Cliente: inscripción pública, tarjeta por token, y derechos sobre los datos personales
-- (acceso/exportación y eliminación, Ley 19.628 y Ley 21.719). Todo el acceso anónimo es por RPC.

alter table customers
  add constraint customers_phone_check check (phone ~ '^\+569[0-9]{8}$'),
  add constraint customers_name_check check (length(trim(name)) between 1 and 80),
  add constraint customers_birthday_check check (birthday is null or (birthday between date '1900-01-01' and current_date));

-- Datos públicos del negocio para la pantalla de inscripción. null si no existe o no tiene programa activo.
create or replace function get_public_business(p_slug text)
returns json language sql security definer stable set search_path = public as $$
  select json_build_object(
    'name', b.name, 'slug', b.slug, 'brand_color', b.brand_color, 'logo_url', b.logo_url,
    'program', json_build_object(
      'name', p.name, 'type', p.type, 'stamps_goal', p.stamps_goal,
      'min_amount_per_stamp', p.min_amount_per_stamp, 'points_per_1000', p.points_per_1000
    )
  )
  from businesses b join programs p on p.business_id = b.id and p.active
  where b.slug = lower(p_slug);
$$;

-- Inscripción: crea cliente + tarjeta y devuelve el token. Sin consentimiento explícito no se guarda nada.
-- Si el celular ya está inscrito NO se devuelve su token (cualquiera podría escribir un número ajeno).
-- TODO(decisión): recuperación de tarjeta perdida (reenvío por WhatsApp desde caja).
create or replace function enroll_customer(
  p_slug text, p_name text, p_phone text, p_birthday date, p_consent boolean
) returns text language plpgsql security definer set search_path = public as $$
declare b businesses; p programs; c customers; v_token text; v_name text := trim(coalesce(p_name, ''));
begin
  if p_consent is not true then raise exception 'consentimiento_requerido'; end if;
  if v_name = '' or length(v_name) > 80 then raise exception 'nombre_invalido'; end if;
  if p_phone is null or p_phone !~ '^\+569[0-9]{8}$' then raise exception 'telefono_invalido'; end if;
  if p_birthday is not null and (p_birthday > current_date or p_birthday < date '1900-01-01') then
    raise exception 'cumpleanos_invalido';
  end if;

  select * into b from businesses where slug = lower(p_slug);
  if not found then raise exception 'negocio_no_disponible'; end if;
  select * into p from programs where business_id = b.id and active;
  if not found then raise exception 'negocio_no_disponible'; end if;
  -- TODO(H6): aplicar el límite de clientes del plan aquí.

  begin
    insert into customers (business_id, name, phone, birthday, consent_at)
      values (b.id, v_name, p_phone, p_birthday, now()) returning * into c;
  exception when unique_violation then
    raise exception 'telefono_registrado';
  end;
  insert into cards (business_id, customer_id, program_id) values (b.id, c.id, p.id) returning token into v_token;
  return v_token;
end $$;

-- Tarjeta del cliente por token (reemplaza la versión inicial: sin ids internos, con marca y premios ordenados).
create or replace function get_card(p_token text)
returns json language sql security definer stable set search_path = public as $$
  select json_build_object(
    'business', json_build_object('name', b.name, 'slug', b.slug, 'color', b.brand_color, 'logo_url', b.logo_url),
    'customer', cu.name,
    'balance', c.balance,
    'lifetime', c.lifetime,
    'program', json_build_object(
      'name', p.name, 'type', p.type, 'stamps_goal', p.stamps_goal,
      'min_amount_per_stamp', p.min_amount_per_stamp, 'points_per_1000', p.points_per_1000
    ),
    'rewards', (
      select coalesce(json_agg(json_build_object('id', r.id, 'name', r.name, 'cost', r.cost) order by r.cost, r.name), '[]'::json)
      from rewards r where r.program_id = p.id and r.active
    )
  )
  from cards c
  join customers cu on cu.id = c.customer_id
  join businesses b on b.id = c.business_id
  join programs p on p.id = c.program_id
  where c.token = p_token;
$$;

-- Derecho de acceso: todo lo que el negocio guarda de esta persona.
create or replace function export_card_data(p_token text)
returns json language sql security definer stable set search_path = public as $$
  select json_build_object(
    'business', b.name,
    'customer', json_build_object('name', cu.name, 'phone', cu.phone, 'birthday', cu.birthday,
                                  'consent_at', cu.consent_at, 'created_at', cu.created_at),
    'balance', c.balance,
    'lifetime', c.lifetime,
    'transactions', (
      select coalesce(json_agg(json_build_object('kind', t.kind, 'delta', t.delta, 'amount_clp', t.amount_clp,
                                                 'reason', t.reason, 'created_at', t.created_at) order by t.created_at), '[]'::json)
      from transactions t where t.card_id = c.id
    )
  )
  from cards c join customers cu on cu.id = c.customer_id join businesses b on b.id = c.business_id
  where c.token = p_token;
$$;

-- Derecho de supresión: borra al cliente y, en cascada, su tarjeta, movimientos y canjes.
create or replace function delete_card_data(p_token text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_customer uuid;
begin
  select customer_id into v_customer from cards where token = p_token;
  if v_customer is null then return false; end if;
  delete from customers where id = v_customer;
  return true;
end $$;

revoke all on function get_public_business(text), enroll_customer(text, text, text, date, boolean),
  get_card(text), export_card_data(text), delete_card_data(text) from public, anon, authenticated;
grant execute on function get_public_business(text), enroll_customer(text, text, text, date, boolean),
  get_card(text), export_card_data(text), delete_card_data(text) to anon, authenticated;
