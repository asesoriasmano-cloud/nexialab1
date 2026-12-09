-- H4 (3/3): pantalla de equipo. El hash del PIN no es legible desde el cliente,
-- así que se expone solo si MI PIN ya está definido.
create or replace function has_pin(p_business uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select pin_hash is not null from memberships where business_id = p_business and user_id = auth.uid()),
    false);
$$;

revoke all on function has_pin(uuid) from public, anon, authenticated;
grant execute on function has_pin(uuid) to authenticated;
