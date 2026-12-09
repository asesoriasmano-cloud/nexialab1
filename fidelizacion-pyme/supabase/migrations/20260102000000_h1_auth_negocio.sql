-- H1 — Auth y negocio: creación de negocio por RPC, RLS por rol y endurecimiento de funciones.
-- La migración inicial no se toca (es inmutable); esto la corrige y la completa.

-- ---------------------------------------------------------------------------
-- Helpers de pertenencia (con search_path fijo: son security definer)
-- ---------------------------------------------------------------------------
create or replace function is_member(b uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists(select 1 from memberships m where m.business_id = b and m.user_id = auth.uid());
$$;

create or replace function is_owner(b uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists(
    select 1 from memberships m
    where m.business_id = b and m.user_id = auth.uid() and m.role = 'owner'
  );
$$;

-- ---------------------------------------------------------------------------
-- RPC: crear negocio + membresía de dueño (businesses no tiene política de insert)
-- ---------------------------------------------------------------------------
create or replace function create_business(p_name text, p_slug text)
returns businesses language plpgsql security definer set search_path = public as $$
declare b businesses; v_slug text := lower(trim(p_slug)); v_name text := trim(p_name);
begin
  if auth.uid() is null then raise exception 'no_autenticado'; end if;
  if v_name = '' or length(v_name) > 80 then raise exception 'nombre_invalido'; end if;
  if v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(v_slug) not between 3 and 40 then
    raise exception 'slug_invalido';
  end if;
  if exists (select 1 from businesses where slug = v_slug) then raise exception 'slug_en_uso'; end if;

  insert into businesses (slug, name) values (v_slug, v_name) returning * into b;
  insert into memberships (business_id, user_id, role, display_name)
    values (b.id, auth.uid(), 'owner', v_name);
  return b;
end $$;

-- ---------------------------------------------------------------------------
-- Políticas por rol: reemplazan la política única "tenant_*" de la migración inicial
--   · lectura: cualquier miembro del negocio
--   · escritura de configuración: solo dueño
--   · transacciones/canjes/tarjetas/clientes: se escriben solo vía RPC (security definer)
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['programs','rewards','customers','cards','transactions','redemptions','campaigns','memberships']
  loop
    execute format('drop policy if exists "tenant_%1$s" on %1$I', t);
    execute format('create policy "%1$s_select" on %1$I for select to authenticated using (is_member(business_id))', t);
  end loop;
end $$;
drop policy if exists "tenant_businesses" on businesses;
create policy "businesses_select" on businesses for select to authenticated using (is_member(id));
create policy "businesses_update" on businesses for update to authenticated
  using (is_owner(id)) with check (is_owner(id));

do $$
declare t text;
begin
  -- Configuración del negocio: solo el dueño escribe.
  foreach t in array array['programs','rewards','campaigns','memberships']
  loop
    execute format('create policy "%1$s_insert" on %1$I for insert to authenticated with check (is_owner(business_id))', t);
    execute format('create policy "%1$s_update" on %1$I for update to authenticated using (is_owner(business_id)) with check (is_owner(business_id))', t);
    execute format('create policy "%1$s_delete" on %1$I for delete to authenticated using (is_owner(business_id))', t);
  end loop;
end $$;

-- Privacidad (Ley 21.719): el dueño puede corregir y borrar datos de un cliente.
create policy "customers_update" on customers for update to authenticated
  using (is_owner(business_id)) with check (is_owner(business_id));
create policy "customers_delete" on customers for delete to authenticated
  using (is_owner(business_id));

-- ---------------------------------------------------------------------------
-- Funciones existentes: search_path fijo y permisos explícitos
-- ---------------------------------------------------------------------------
alter function add_transaction(uuid, int) set search_path = public;
alter function redeem_reward(uuid, uuid) set search_path = public;
alter function get_card(text) set search_path = public;

revoke all on function is_member(uuid), is_owner(uuid), create_business(text, text),
  add_transaction(uuid, int), redeem_reward(uuid, uuid), get_card(text) from public, anon, authenticated;

grant execute on function is_member(uuid), is_owner(uuid), create_business(text, text),
  add_transaction(uuid, int), redeem_reward(uuid, uuid) to authenticated;
-- La tarjeta se lee con el token, sin sesión (SPEC §8).
grant execute on function get_card(text) to anon, authenticated;
