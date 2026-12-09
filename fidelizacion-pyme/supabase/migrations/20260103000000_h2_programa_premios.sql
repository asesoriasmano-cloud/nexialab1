-- H2 — Programa y premios: validez de la configuración, un programa activo por negocio,
-- premios que no pueden apuntar al programa de otro negocio, y branding validado.

-- Configuración coherente con el tipo de programa (SPEC §3 y §7)
alter table programs
  -- coalesce: un CHECK con NULL "pasa", así que la meta/puntos obligatorios se exigen explícitamente.
  add constraint programs_config_check check (coalesce(
    (type = 'stamps' and stamps_goal between 1 and 100 and coalesce(min_amount_per_stamp, 0) >= 0)
    or (type = 'points' and points_per_1000 between 1 and 1000),
    false
  )),
  add constraint programs_cooldown_check check (cooldown_minutes between 0 and 1440),
  add constraint programs_expire_check check (points_expire_months is null or points_expire_months between 1 and 60),
  add constraint programs_name_check check (length(trim(name)) between 1 and 60);

-- MVP: un programa activo por negocio
create unique index programs_one_active_per_business on programs (business_id) where active;

-- El tipo (sellos/puntos) no cambia una vez que hay tarjetas: los saldos dejarían de tener sentido.
create or replace function programs_lock_type() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.type <> old.type and exists (select 1 from cards where program_id = old.id) then
    raise exception 'tipo_bloqueado';
  end if;
  return new;
end $$;
create trigger programs_lock_type before update of type on programs
  for each row execute function programs_lock_type();

-- Un premio solo puede colgar de un programa de su mismo negocio (evita referencias cruzadas entre tenants).
create or replace function rewards_same_business() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from programs p where p.id = new.program_id and p.business_id = new.business_id) then
    raise exception 'programa_de_otro_negocio';
  end if;
  return new;
end $$;
create trigger rewards_same_business before insert or update of program_id, business_id on rewards
  for each row execute function rewards_same_business();
alter table rewards add constraint rewards_name_check check (length(trim(name)) between 1 and 80);

-- Branding
alter table businesses
  add constraint businesses_brand_color_check check (brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  add constraint businesses_logo_url_check check (logo_url is null or logo_url ~ '^https://[^\s]+$'),
  add constraint businesses_name_check check (length(trim(name)) between 1 and 80);

revoke all on function programs_lock_type(), rewards_same_business() from public, anon, authenticated;
