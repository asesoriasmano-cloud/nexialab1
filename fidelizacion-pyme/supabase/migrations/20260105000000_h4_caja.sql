-- H4 — Caja: PIN de cajero con bloqueo, sesión de caja, sumar / canjear / anular con reglas antifraude,
-- transacciones inmutables, equipo (invitaciones) y protección del último dueño.
-- Reemplaza add_transaction / redeem_reward de la migración inicial (no verificaban PIN, tarjeta ni premio).

-- ---------------------------------------------------------------------------
-- Esquema
-- ---------------------------------------------------------------------------
alter table memberships
  add column pin_failed_attempts int not null default 0,
  add column pin_locked_until timestamptz;

alter table transactions
  add column source text not null default 'caja' check (source in ('caja','sistema')),
  add column voids_tx uuid references transactions(id) on delete cascade;
create unique index transactions_one_void_per_tx on transactions (voids_tx) where voids_tx is not null;
create index transactions_card_created on transactions (card_id, created_at desc);

create table caja_sessions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  membership_id uuid not null references memberships on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
alter table caja_sessions enable row level security;  -- sin políticas: solo las funciones security definer

create table invitations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);
create unique index invitations_pending_email on invitations (business_id, lower(email)) where accepted_at is null;
alter table invitations enable row level security;
create policy "invitations_select" on invitations for select to authenticated using (is_owner(business_id));
create policy "invitations_delete" on invitations for delete to authenticated using (is_owner(business_id));

-- ---------------------------------------------------------------------------
-- Columnas sensibles de memberships: el hash del PIN y los contadores no se leen ni se escriben desde el cliente
-- ---------------------------------------------------------------------------
revoke all on memberships from anon, authenticated;
grant select (id, business_id, user_id, role, display_name) on memberships to authenticated;
grant insert (business_id, user_id, role, display_name) on memberships to authenticated;
grant update (role, display_name) on memberships to authenticated;
grant delete on memberships to authenticated;
revoke all on caja_sessions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Inmutabilidad de transacciones y último dueño
-- ---------------------------------------------------------------------------
create or replace function transactions_immutable() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then raise exception 'transaccion_inmutable'; end if;
  -- Solo se permite el borrado en cascada (supresión de datos del cliente, Ley 21.719).
  if tg_op = 'DELETE' and pg_trigger_depth() <= 1 then raise exception 'transaccion_inmutable'; end if;
  return old;
end $$;
create trigger transactions_immutable before update or delete on transactions
  for each row execute function transactions_immutable();

create or replace function memberships_keep_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return coalesce(new, old); end if;  -- cascada (borrado del negocio)
  if old.role = 'owner' and (tg_op = 'DELETE' or new.role <> 'owner')
     and not exists (select 1 from memberships m where m.business_id = old.business_id and m.role = 'owner' and m.id <> old.id) then
    raise exception 'ultimo_dueno';
  end if;
  return coalesce(new, old);
end $$;
create trigger memberships_keep_owner before delete or update of role on memberships
  for each row execute function memberships_keep_owner();

-- ---------------------------------------------------------------------------
-- PIN y sesión de caja
-- ---------------------------------------------------------------------------
create or replace function set_pin(p_business uuid, p_pin text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if auth.uid() is null then raise exception 'no_autenticado'; end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'pin_invalido'; end if;
  update memberships
    set pin_hash = crypt(p_pin, gen_salt('bf')), pin_failed_attempts = 0, pin_locked_until = null
    where business_id = p_business and user_id = auth.uid();
  if not found then raise exception 'forbidden'; end if;
  delete from caja_sessions s using memberships m  -- cambiar el PIN cierra las sesiones abiertas
    where s.membership_id = m.id and m.business_id = p_business and m.user_id = auth.uid();
end $$;

-- Devuelve json (no lanza error con PIN malo: el conteo de intentos debe persistir).
create or replace function unlock_caja(p_business uuid, p_pin text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare m memberships; v_session uuid; v_left int;
  c_max_attempts constant int := 5;
begin
  if auth.uid() is null then raise exception 'no_autenticado'; end if;
  select * into m from memberships where business_id = p_business and user_id = auth.uid() for update;
  if not found then raise exception 'forbidden'; end if;
  if m.pin_hash is null then return json_build_object('ok', false, 'error', 'pin_no_configurado'); end if;
  if m.pin_locked_until is not null and m.pin_locked_until > clock_timestamp() then
    return json_build_object('ok', false, 'error', 'pin_bloqueado',
      'retry_after_seconds', ceil(extract(epoch from (m.pin_locked_until - clock_timestamp())))::int);
  end if;

  if p_pin is null or p_pin !~ '^[0-9]{4}$' or crypt(p_pin, m.pin_hash) <> m.pin_hash then
    v_left := c_max_attempts - (m.pin_failed_attempts + 1);
    if v_left <= 0 then
      update memberships set pin_failed_attempts = 0, pin_locked_until = clock_timestamp() + interval '15 minutes' where id = m.id;
      return json_build_object('ok', false, 'error', 'pin_bloqueado', 'retry_after_seconds', 900);
    end if;
    update memberships set pin_failed_attempts = m.pin_failed_attempts + 1 where id = m.id;
    return json_build_object('ok', false, 'error', 'pin_incorrecto', 'attempts_left', v_left);
  end if;

  update memberships set pin_failed_attempts = 0, pin_locked_until = null where id = m.id;
  insert into caja_sessions (business_id, membership_id, expires_at)
    values (p_business, m.id, clock_timestamp() + interval '8 hours') returning id into v_session;
  return json_build_object('ok', true, 'session', v_session);
end $$;

create or replace function lock_caja(p_session uuid) returns void
language sql security definer set search_path = public as $$
  delete from caja_sessions s using memberships m
  where s.id = p_session and s.membership_id = m.id and m.user_id = auth.uid();
$$;

-- Sesión de caja vigente de ESTE usuario en ESTE negocio -> id de su membresía.
create or replace function caja_membership(p_session uuid, p_business uuid) returns uuid
language plpgsql security definer stable set search_path = public as $$
declare v uuid;
begin
  select s.membership_id into v
    from caja_sessions s join memberships m on m.id = s.membership_id
    where s.id = p_session and s.business_id = p_business and m.business_id = p_business
      and m.user_id = auth.uid() and s.expires_at > clock_timestamp();
  if v is null then raise exception 'sesion_caja_invalida'; end if;
  return v;
end $$;

-- ---------------------------------------------------------------------------
-- Tarjeta para la caja
-- ---------------------------------------------------------------------------
create or replace function caja_card_json(p_card uuid)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'card_id', c.id, 'customer', cu.name, 'phone', cu.phone, 'balance', c.balance, 'lifetime', c.lifetime,
    'program', json_build_object('name', p.name, 'type', p.type, 'stamps_goal', p.stamps_goal,
      'min_amount_per_stamp', p.min_amount_per_stamp, 'points_per_1000', p.points_per_1000,
      'cooldown_minutes', p.cooldown_minutes),
    'cooldown_remaining_seconds', case
      when c.last_earn_at is null or p.cooldown_minutes = 0 then 0
      else greatest(0, ceil(extract(epoch from (c.last_earn_at + make_interval(mins => p.cooldown_minutes) - clock_timestamp()))))::int end,
    'rewards', (select coalesce(json_agg(json_build_object('id', r.id, 'name', r.name, 'cost', r.cost,
                  'affordable', c.balance >= r.cost) order by r.cost, r.name), '[]'::json)
                from rewards r where r.program_id = p.id and r.active),
    'last_transaction', (select json_build_object('id', t.id, 'kind', t.kind, 'delta', t.delta, 'created_at', t.created_at,
                  'voidable', t.kind in ('earn', 'redeem'))
                from transactions t where t.card_id = c.id order by t.created_at desc, t.id desc limit 1)
  )
  from cards c join customers cu on cu.id = c.customer_id join programs p on p.id = c.program_id
  where c.id = p_card;
$$;

-- Busca por celular (cualquier formato; coincide por los últimos 8 dígitos) o por token / URL de la tarjeta.
create or replace function find_card(p_session uuid, p_business uuid, p_query text)
returns json language plpgsql security definer stable set search_path = public as $$
declare v_q text := trim(coalesce(p_query, '')); v_token text; v_digits text; v_card uuid;
begin
  perform caja_membership(p_session, p_business);
  v_token := substring(v_q from '([0-9a-f]{24})/?$');
  if v_token is not null then
    select id into v_card from cards where token = v_token and business_id = p_business;
  else
    v_digits := regexp_replace(v_q, '\D', '', 'g');
    if length(v_digits) >= 8 then
      select c.id into v_card from cards c join customers cu on cu.id = c.customer_id
        where c.business_id = p_business and right(cu.phone, 8) = right(v_digits, 8);
    end if;
  end if;
  if v_card is null then return null; end if;
  return caja_card_json(v_card);
end $$;

-- ---------------------------------------------------------------------------
-- Sumar / canjear / anular (reemplazan a las funciones iniciales)
-- ---------------------------------------------------------------------------
drop function add_transaction(uuid, int);
drop function redeem_reward(uuid, uuid);

create or replace function add_transaction(p_session uuid, p_card uuid, p_amount_clp int default null)
returns json language plpgsql security definer set search_path = public as $$
declare v_biz uuid; v_staff uuid; c cards; p programs; v_delta int; v_remaining int;
begin
  select business_id into v_biz from cards where id = p_card;
  if v_biz is null then raise exception 'tarjeta_no_encontrada'; end if;
  v_staff := caja_membership(p_session, v_biz);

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

create or replace function redeem_reward(p_session uuid, p_card uuid, p_reward uuid)
returns json language plpgsql security definer set search_path = public as $$
declare v_biz uuid; v_staff uuid; c cards; r rewards; v_tx uuid;
begin
  select business_id into v_biz from cards where id = p_card;
  if v_biz is null then raise exception 'tarjeta_no_encontrada'; end if;
  v_staff := caja_membership(p_session, v_biz);

  select * into c from cards where id = p_card for update;
  select * into r from rewards where id = p_reward and active;
  if not found or r.program_id <> c.program_id then raise exception 'premio_invalido'; end if;
  if c.balance < r.cost then raise exception 'saldo_insuficiente'; end if;

  update cards set balance = balance - r.cost where id = c.id;
  insert into transactions (business_id, card_id, staff_id, kind, delta, reason, source, created_at)
    values (c.business_id, c.id, v_staff, 'redeem', -r.cost, r.name, 'caja', clock_timestamp()) returning id into v_tx;
  insert into redemptions (business_id, card_id, reward_id, transaction_id) values (c.business_id, c.id, r.id, v_tx);
  return caja_card_json(c.id);
end $$;

-- Anular = transacción inversa con motivo. El cajero solo anula la última operación de la tarjeta;
-- el dueño puede anular cualquiera que siga vigente.
create or replace function void_transaction(p_session uuid, p_tx uuid, p_reason text)
returns json language plpgsql security definer set search_path = public as $$
declare t transactions; v_staff uuid; v_role member_role; c cards; v_reason text := trim(coalesce(p_reason, ''));
begin
  select * into t from transactions where id = p_tx;
  if not found then raise exception 'transaccion_no_encontrada'; end if;
  v_staff := caja_membership(p_session, t.business_id);
  select role into v_role from memberships where id = v_staff;

  if length(v_reason) < 3 then raise exception 'motivo_requerido'; end if;
  if t.kind not in ('earn', 'redeem') then raise exception 'no_anulable'; end if;

  select * into c from cards where id = t.card_id for update;
  if exists (select 1 from transactions v where v.voids_tx = t.id) then raise exception 'ya_anulada'; end if;
  if v_role <> 'owner' and t.id <> (select id from transactions where card_id = c.id order by created_at desc, id desc limit 1) then
    raise exception 'solo_ultima_operacion';
  end if;
  if c.balance - t.delta < 0 then raise exception 'saldo_insuficiente_para_anular'; end if;

  update cards set balance = balance - t.delta,
                   lifetime = lifetime - case when t.kind = 'earn' then t.delta else 0 end
    where id = c.id;
  insert into transactions (business_id, card_id, staff_id, kind, amount_clp, delta, reason, source, voids_tx, created_at)
    values (t.business_id, t.card_id, v_staff, 'void', t.amount_clp, -t.delta, v_reason, 'caja', t.id, clock_timestamp());

  -- Si se anuló un sello/puntos, el cliente puede volver a sumar: el antifraude mira la última suma vigente.
  update cards set last_earn_at = (
      select max(e.created_at) from transactions e
      where e.card_id = c.id and e.kind = 'earn'
        and not exists (select 1 from transactions v where v.voids_tx = e.id))
    where id = c.id;
  return caja_card_json(c.id);
end $$;

-- ---------------------------------------------------------------------------
-- Equipo: invitaciones por correo
-- ---------------------------------------------------------------------------
-- TODO(H6): aplicar el límite de cajeros del plan.
create or replace function invite_staff(p_business uuid, p_email text)
returns invitations language plpgsql security definer set search_path = public as $$
declare i invitations; v_email text := lower(trim(coalesce(p_email, '')));
begin
  if not is_owner(p_business) then raise exception 'forbidden'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'correo_invalido'; end if;
  if exists (select 1 from memberships m join auth.users u on u.id = m.user_id
             where m.business_id = p_business and lower(u.email) = v_email) then
    raise exception 'ya_es_miembro';
  end if;
  begin
    insert into invitations (business_id, email) values (p_business, v_email) returning * into i;
  exception when unique_violation then raise exception 'invitacion_pendiente'; end;
  return i;
end $$;

-- Se llama al iniciar sesión: convierte las invitaciones pendientes del correo verificado en membresías.
create or replace function accept_invitations() returns int
language plpgsql security definer set search_path = public as $$
declare v_email text := lower(coalesce(auth.jwt() ->> 'email', '')); v_count int := 0; i invitations;
begin
  if auth.uid() is null or v_email = '' then return 0; end if;
  for i in select * from invitations where accepted_at is null and lower(email) = v_email loop
    insert into memberships (business_id, user_id, role, display_name) values (i.business_id, auth.uid(), 'staff', split_part(v_email, '@', 1))
      on conflict (business_id, user_id) do nothing;
    update invitations set accepted_at = now() where id = i.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end $$;

-- ---------------------------------------------------------------------------
-- Permisos
-- ---------------------------------------------------------------------------
revoke all on function transactions_immutable(), memberships_keep_owner(), caja_membership(uuid, uuid), caja_card_json(uuid)
  from public, anon, authenticated;
revoke all on function set_pin(uuid, text), unlock_caja(uuid, text), lock_caja(uuid), find_card(uuid, uuid, text),
  add_transaction(uuid, uuid, int), redeem_reward(uuid, uuid, uuid), void_transaction(uuid, uuid, text),
  invite_staff(uuid, text), accept_invitations() from public, anon, authenticated;
grant execute on function set_pin(uuid, text), unlock_caja(uuid, text), lock_caja(uuid), find_card(uuid, uuid, text),
  add_transaction(uuid, uuid, int), redeem_reward(uuid, uuid, uuid), void_transaction(uuid, uuid, text),
  invite_staff(uuid, text), accept_invitations() to authenticated;
