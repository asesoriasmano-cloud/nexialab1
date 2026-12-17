-- H10: sin plan gratis permanente. Todo negocio nuevo parte con una PRUEBA de 14 días sin costo (con las
-- capacidades del plan de entrada) y después necesita un plan de pago.
-- TODO(decisión): hasta elegir pasarela, el plan lo cambia la plataforma (service_role / panel de Supabase):
--   update businesses set plan = 'pro' where slug = '...';
-- TODO(decisión): al vencer la prueba el negocio queda en PAUSA: no suma sellos ni puntos, no inscribe clientes
--   nuevos ni guarda campañas; los clientes siguen viendo su tarjeta y pueden CANJEAR lo ya ganado, y el dueño
--   conserva el panel y sus datos. Se reactiva al pasar a un plan de pago.

-- ---------------------------------------------------------------------------
-- 1. Plan «trial» con fecha de término; los negocios que estaban en «free» reciben 14 días desde hoy
-- ---------------------------------------------------------------------------
alter table businesses add column trial_ends_at timestamptz not null default (now() + interval '14 days');
alter table businesses drop constraint businesses_plan_check;
update businesses set plan = 'trial', trial_ends_at = now() + interval '14 days' where plan = 'free';
alter table businesses add constraint businesses_plan_check check (plan in ('trial', 'pro', 'plus'));
alter table businesses alter column plan set default 'trial';

-- Límites: la prueba tiene los del plan de entrada (Pro), para que el dueño pruebe lo mismo que va a pagar.
alter table plan_limits drop constraint plan_limits_plan_check;
delete from plan_limits where plan = 'free';
insert into plan_limits values ('trial', 1000, 5, true);
alter table plan_limits add constraint plan_limits_plan_check check (plan in ('trial', 'pro', 'plus'));

-- ¿El negocio puede operar? Los planes de pago siempre; la prueba, hasta su fecha de término.
create or replace function business_plan_active(p_business uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select b.plan <> 'trial' or b.trial_ends_at > now() from businesses b where b.id = p_business), false)
$$;
revoke all on function business_plan_active(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Uso del plan: agrega días de prueba restantes y si el negocio está activo
-- ---------------------------------------------------------------------------
create or replace function plan_usage(p_business uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare l plan_limits; b businesses;
begin
  if not is_member(p_business) then raise exception 'forbidden'; end if;
  select * into b from businesses where id = p_business;
  select * into l from plan_limits where plan = b.plan;
  return json_build_object(
    'plan', b.plan,
    'customers', (select count(*) from customers where business_id = p_business),
    'max_customers', l.max_customers,
    'members', (select count(*) from memberships where business_id = p_business)
             + (select count(*) from invitations where business_id = p_business and accepted_at is null),
    'max_members', l.max_members,
    'campaigns_enabled', l.campaigns_enabled,
    'active', business_plan_active(p_business),
    'trial_days_left', case when b.plan = 'trial'
      then greatest(0, ceil(extract(epoch from (b.trial_ends_at - now())) / 86400))::int end
  );
end $$;

-- ---------------------------------------------------------------------------
-- 3. Prueba vencida: no se inscribe, no se suma, no se guardan campañas (canjear sigue permitido)
-- ---------------------------------------------------------------------------
create or replace function enroll_customer(
  p_slug text, p_name text, p_phone text, p_birthday date, p_consent boolean
) returns text language plpgsql security definer set search_path = public as $$
declare b businesses; p programs; c customers; v_token text; v_name text := trim(coalesce(p_name, ''));
        v_max int;
begin
  if p_consent is not true then raise exception 'consentimiento_requerido'; end if;
  if v_name = '' or length(v_name) > 80 then raise exception 'nombre_invalido'; end if;
  if p_phone is null or p_phone !~ '^\+569[0-9]{8}$' then raise exception 'telefono_invalido'; end if;
  if p_birthday is not null and (p_birthday > current_date or p_birthday < date '1900-01-01') then
    raise exception 'cumpleanos_invalido';
  end if;

  select * into b from businesses where slug = lower(p_slug) for update;
  if not found then raise exception 'negocio_no_disponible'; end if;
  select * into p from programs where business_id = b.id and active;
  if not found then raise exception 'negocio_no_disponible'; end if;
  if b.plan = 'trial' and b.trial_ends_at <= now() then raise exception 'prueba_vencida'; end if;

  select max_customers into v_max from plan_limits where plan = b.plan;
  if (select count(*) from customers where business_id = b.id) >= v_max then raise exception 'limite_clientes'; end if;

  begin
    insert into customers (business_id, name, phone, birthday, consent_at)
      values (b.id, v_name, p_phone, p_birthday, now()) returning * into c;
  exception when unique_violation then
    raise exception 'telefono_registrado';
  end;
  insert into cards (business_id, customer_id, program_id) values (b.id, c.id, p.id) returning token into v_token;
  return v_token;
end $$;

create or replace function add_transaction(p_session uuid, p_card uuid, p_amount_clp int default null)
returns json language plpgsql security definer set search_path = public as $$
declare v_biz uuid; v_staff uuid; c cards; p programs; v_delta int; v_remaining int;
begin
  select business_id into v_biz from cards where id = p_card;
  if v_biz is null then raise exception 'tarjeta_no_encontrada'; end if;
  v_staff := caja_membership(p_session, v_biz);
  if not business_plan_active(v_biz) then raise exception 'prueba_vencida'; end if;

  select * into c from cards where id = p_card for update;   -- serializa operaciones sobre la misma tarjeta
  select * into p from programs where id = c.program_id;
  if not p.active then raise exception 'programa_inactivo'; end if;

  if p_amount_clp is not null and (p_amount_clp < 0 or p_amount_clp > 100000000) then raise exception 'monto_invalido'; end if;
  if p.type = 'stamps' then
    if coalesce(p_amount_clp, 0) < coalesce(p.min_amount_per_stamp, 0) then raise exception 'monto_minimo'; end if;
    v_delta := 1;
  else
    v_delta := (coalesce(p_amount_clp, 0)::bigint * p.points_per_1000 / 1000)::int;  -- floor en enteros
    if v_delta <= 0 then raise exception 'monto_invalido'; end if;
  end if;

  -- El monto se valida antes que el cooldown: es el error más accionable para el cajero.
  if c.last_earn_at is not null and p.cooldown_minutes > 0
     and c.last_earn_at > clock_timestamp() - make_interval(mins => p.cooldown_minutes) then
    v_remaining := ceil(extract(epoch from (c.last_earn_at + make_interval(mins => p.cooldown_minutes) - clock_timestamp())))::int;
    raise exception 'cooldown' using detail = v_remaining::text;
  end if;

  update cards set balance = balance + v_delta, lifetime = lifetime + v_delta, last_earn_at = clock_timestamp()
    where id = c.id;
  insert into transactions (business_id, card_id, staff_id, kind, amount_clp, delta, source, created_at)
    values (c.business_id, c.id, v_staff, 'earn', p_amount_clp, v_delta, 'caja', clock_timestamp());
  return caja_card_json(c.id);
end $$;

create or replace function campaigns_require_plan() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not business_plan_active(new.business_id) then raise exception 'prueba_vencida'; end if;
  if not coalesce((select pl.campaigns_enabled from businesses b join plan_limits pl on pl.plan = b.plan
                   where b.id = new.business_id), false) then
    raise exception 'plan_sin_campanas';
  end if;
  return new;
end $$;
