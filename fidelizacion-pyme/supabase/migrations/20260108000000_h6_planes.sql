-- H6 (1/3): límites por plan aplicados en el servidor (SPEC §9) y cierre de un hueco de seguridad:
-- el dueño podía editar `businesses.plan` (la política de UPDATE no limita columnas) y regalarse el plan Plus.
-- El plan solo lo cambia la plataforma (service_role / panel de Supabase) hasta decidir la pasarela de pago.

-- ---------------------------------------------------------------------------
-- 1. El dueño solo edita marca y nombre; plan y slug quedan fuera
-- ---------------------------------------------------------------------------
revoke update on businesses from anon, authenticated;
grant update (name, brand_color, logo_url) on businesses to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Límites por plan (datos, no código: ajustables con una migración)
--    TODO(decisión): "Staff 1" del plan Gratis se interpreta como 1 persona en total (solo la dueña).
-- ---------------------------------------------------------------------------
create table plan_limits (
  plan text primary key check (plan in ('free', 'pro', 'plus')),
  max_customers int not null check (max_customers > 0),
  max_members int not null check (max_members > 0),
  campaigns_enabled boolean not null
);
insert into plan_limits values ('free', 50, 1, false), ('pro', 1000, 5, true), ('plus', 5000, 15, true);
alter table plan_limits enable row level security;
create policy "plan_limits_select" on plan_limits for select to authenticated using (true);
revoke all on plan_limits from anon, authenticated;
grant select on plan_limits to authenticated;

-- Uso actual vs. límites, para el aviso de upgrade del panel. Lo puede pedir cualquier miembro.
create or replace function plan_usage(p_business uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare l plan_limits; v_plan text;
begin
  if not is_member(p_business) then raise exception 'forbidden'; end if;
  select plan into v_plan from businesses where id = p_business;
  select * into l from plan_limits where plan = v_plan;
  return json_build_object(
    'plan', v_plan,
    'customers', (select count(*) from customers where business_id = p_business),
    'max_customers', l.max_customers,
    'members', (select count(*) from memberships where business_id = p_business)
             + (select count(*) from invitations where business_id = p_business and accepted_at is null),
    'max_members', l.max_members,
    'campaigns_enabled', l.campaigns_enabled
  );
end $$;

-- ---------------------------------------------------------------------------
-- 3. Inscripción de clientes: tope por plan (el negocio se bloquea para que dos altas simultáneas no lo superen)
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

-- ---------------------------------------------------------------------------
-- 4. Equipo: tope de personas (miembros + invitaciones pendientes)
-- ---------------------------------------------------------------------------
create or replace function invite_staff(p_business uuid, p_email text)
returns invitations language plpgsql security definer set search_path = public as $$
declare i invitations; v_email text := lower(trim(coalesce(p_email, ''))); v_max int; v_used int;
begin
  if not is_owner(p_business) then raise exception 'forbidden'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'correo_invalido'; end if;
  if exists (select 1 from memberships m join auth.users u on u.id = m.user_id
             where m.business_id = p_business and lower(u.email) = v_email) then
    raise exception 'ya_es_miembro';
  end if;
  if exists (select 1 from invitations where business_id = p_business and lower(email) = v_email and accepted_at is null) then
    raise exception 'invitacion_pendiente';
  end if;

  select pl.max_members into v_max from businesses b join plan_limits pl on pl.plan = b.plan
    where b.id = p_business for update of b;
  select (select count(*) from memberships where business_id = p_business)
       + (select count(*) from invitations where business_id = p_business and accepted_at is null) into v_used;
  if v_used >= v_max then raise exception 'limite_equipo'; end if;

  begin
    insert into invitations (business_id, email) values (p_business, v_email) returning * into i;
  exception when unique_violation then raise exception 'invitacion_pendiente'; end;
  return i;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Campañas: solo planes con campañas (Pro y Plus)
-- ---------------------------------------------------------------------------
create or replace function campaigns_require_plan() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce((select pl.campaigns_enabled from businesses b join plan_limits pl on pl.plan = b.plan
                   where b.id = new.business_id), false) then
    raise exception 'plan_sin_campanas';
  end if;
  return new;
end $$;
create trigger campaigns_plan before insert on campaigns for each row execute function campaigns_require_plan();

revoke all on function plan_usage(uuid), campaigns_require_plan() from public, anon, authenticated;
grant execute on function plan_usage(uuid) to authenticated;
revoke all on function enroll_customer(text, text, text, date, boolean), invite_staff(uuid, text) from public, anon, authenticated;
grant execute on function enroll_customer(text, text, text, date, boolean) to anon, authenticated;
grant execute on function invite_staff(uuid, text) to authenticated;
