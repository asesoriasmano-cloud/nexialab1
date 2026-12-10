-- H4 (3/3): has_pin, quitar staff e invitaciones desde el dueño.
\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'duena@cafe.cl'),
  ('00000000-0000-0000-0000-0000000000e2', 'javiera@cafe.cl');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
insert into ctx select 'biz', id::text from create_business('Café E', 'cafe-e');
reset role;
update businesses set plan = 'pro';  -- los límites del plan gratis se prueban en h6.sql
insert into memberships (business_id, user_id, role)
  select v::uuid, '00000000-0000-0000-0000-0000000000e2', 'staff' from ctx where k = 'biz';

-- has_pin refleja solo mi propia membresía
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz');
begin
  if has_pin(b) then raise exception 'sin PIN al inicio'; end if;
  perform set_pin(b, '4321');
  if not has_pin(b) then raise exception 'con PIN después de set_pin'; end if;
  if has_pin(gen_random_uuid()) then raise exception 'negocio ajeno no tiene PIN'; end if;
end $$;
reset role;

-- staff: su PIN es independiente y no puede invitar ni quitar gente
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e2', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz');
begin
  if has_pin(b) then raise exception 'el PIN de la dueña no es del staff'; end if;
  delete from memberships where business_id = b and user_id = '00000000-0000-0000-0000-0000000000e1';
  if not exists (select 1 from memberships where user_id = '00000000-0000-0000-0000-0000000000e1') then
    raise exception 'staff no puede quitar a la dueña'; end if;
end $$;
reset role;

-- dueña invita, revoca y quita al staff
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); inv invitations;
begin
  inv := invite_staff(b, 'nueva@correo.cl');
  if (select count(*) from invitations where business_id = b and accepted_at is null) <> 1 then raise exception 'una invitación pendiente'; end if;
  delete from invitations where id = inv.id;
  if exists (select 1 from invitations where id = inv.id) then raise exception 'dueña revoca invitación'; end if;
  delete from memberships where business_id = b and user_id = '00000000-0000-0000-0000-0000000000e2';
  if exists (select 1 from memberships where user_id = '00000000-0000-0000-0000-0000000000e2') then raise exception 'dueña quita staff'; end if;
end $$;
reset role;

-- anon no puede llamar has_pin
select set_config('request.jwt.claim.sub', '', true) \gset
set local role anon;
do $$ begin
  begin perform has_pin(gen_random_uuid()); raise exception 'anon has_pin'; exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select 'ok: has_pin y gestión de equipo verificados' as resultado;
