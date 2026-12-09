-- Humo de H0: el esquema inicial quedó aplicado y toda tabla de negocio tiene RLS activo.
do $$
declare t text; missing text[];
begin
  foreach t in array array['businesses','memberships','programs','rewards','customers','cards','transactions','redemptions','campaigns']
  loop
    if to_regclass('public.' || t) is null then raise exception 'falta la tabla %', t; end if;
    if not (select relrowsecurity from pg_class where oid = ('public.' || t)::regclass) then
      raise exception 'RLS desactivado en %', t;
    end if;
  end loop;

  foreach t in array array['add_transaction','redeem_reward','get_card','is_member']
  loop
    if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                   where n.nspname = 'public' and p.proname = t) then
      raise exception 'falta la función %', t;
    end if;
  end loop;

  if not exists (select 1 from pg_constraint where conname = 'customers_business_id_phone_key') then
    raise exception 'falta unique (business_id, phone) en customers';
  end if;
end $$;
select 'ok: esquema inicial verificado' as resultado;
