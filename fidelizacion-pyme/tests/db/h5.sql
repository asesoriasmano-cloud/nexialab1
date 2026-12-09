-- H5 (1/3): KPIs del dashboard y segmentos de campañas (solo dueño, ignorando operaciones anuladas).
\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'duena@cafe.cl'),
  ('00000000-0000-0000-0000-0000000000f2', 'javiera@cafe.cl'),
  ('00000000-0000-0000-0000-0000000000f3', 'otra@tienda.cl');
create temp table ctx (k text primary key, v text);
grant all on ctx to anon, authenticated;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f1', true) \gset
set local role authenticated;
insert into ctx select 'biz', id::text from create_business('Café H5', 'cafe-h5');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f3', true) \gset
set local role authenticated;
insert into ctx select 'biz2', id::text from create_business('Otra Tienda', 'otra-tienda');
reset role;

insert into memberships (business_id, user_id, role)
  select v::uuid, '00000000-0000-0000-0000-0000000000f2', 'staff' from ctx where k = 'biz';
insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
  select v::uuid, 'stamps', 'Club', 8, 0, 0 from ctx where k = 'biz';
insert into rewards (business_id, program_id, name, cost)
  select business_id, id, 'Postre', 5 from programs;

-- Clientes: A (activa, vuelve, cumple este mes), B (una visita hace 40 días), C (sin actividad, inscrita hace 40 días),
-- D (su única suma fue anulada)
insert into customers (business_id, name, phone, birthday, consent_at, created_at)
  select v::uuid, n, p, bd, now(), cr from ctx, (values
    ('Ana',   '+56911110001', make_date(1990, extract(month from (now() at time zone 'America/Santiago'))::int, 10),          now() - interval '90 days'),
    ('Beto',  '+56911110002', make_date(1990, (extract(month from (now() at time zone 'America/Santiago'))::int % 12) + 1, 10), now() - interval '90 days'),
    ('Carla', '+56911110003', null::date,                                                                    now() - interval '40 days'),
    ('Diego', '+56911110004', null::date,                                                                    now() - interval '2 days')
  ) as t(n, p, bd, cr) where k = 'biz';
insert into cards (business_id, customer_id, program_id, balance, lifetime)
  select cu.business_id, cu.id, p.id,
         case cu.name when 'Ana' then 4 when 'Beto' then 1 else 0 end,
         case cu.name when 'Ana' then 8 when 'Beto' then 1 else 0 end
  from customers cu join programs p on p.business_id = cu.business_id where cu.name in ('Ana','Beto','Carla','Diego');

create or replace function pg_temp.card_of(p_name text) returns uuid language sql as
  $$ select ca.id from cards ca join customers cu on cu.id = ca.customer_id where cu.name = p_name $$;

insert into transactions (id, business_id, card_id, kind, amount_clp, delta, created_at)
  select gen_random_uuid(), b.v::uuid, pg_temp.card_of(x.n), 'earn', x.amt, 1, now() - x.ago
  from ctx b, (values
    ('Ana',  4000, interval '2 days'), ('Ana', 6000, interval '5 days'),
    ('Beto', 9000, interval '40 days'),
    ('Diego', 8000, interval '3 days')
  ) as x(n, amt, ago) where b.k = 'biz';
-- anulación de la suma de Diego
insert into transactions (business_id, card_id, kind, amount_clp, delta, reason, voids_tx)
  select t.business_id, t.card_id, 'void', t.amount_clp, -t.delta, 'error de digitación', t.id
  from transactions t where t.card_id = pg_temp.card_of('Diego') and t.kind = 'earn';
-- dos canjes de Ana: uno vigente y otro anulado
insert into transactions (id, business_id, card_id, kind, delta, created_at)
  select gen_random_uuid(), b.v::uuid, pg_temp.card_of('Ana'), 'redeem', -5, now() - interval '5 days' + (n || ' minutes')::interval
  from ctx b, generate_series(1, 2) n where b.k = 'biz';
insert into redemptions (business_id, card_id, reward_id, transaction_id, created_at)
  select t.business_id, t.card_id, (select id from rewards limit 1), t.id, t.created_at
  from transactions t where t.kind = 'redeem';
insert into transactions (business_id, card_id, kind, delta, reason, voids_tx)
  select t.business_id, t.card_id, 'void', 5, 'se equivocó', t.id
  from (select * from transactions where kind = 'redeem' order by created_at desc limit 1) t;

-- Dueña ---------------------------------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f1', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz'); k json;
begin
  k := dashboard_kpis(b);
  if (k->>'customers')::int <> 4 then raise exception 'clientes: %', k; end if;
  if (k->>'active_30d')::int <> 1 then raise exception 'activos (solo Ana; Diego anulado): %', k; end if;
  if (k->>'visits_per_week')::numeric <> 0.5 then raise exception 'visitas por semana: %', k; end if;
  if (k->>'return_rate')::int <> 50 then raise exception 'tasa de retorno (Ana vuelve, Beto no): %', k; end if;
  if (k->>'redeemed_30d')::int <> 1 then raise exception 'canjes (uno anulado no cuenta): %', k; end if;
  if (k->>'near_reward')::int <> 1 then raise exception 'cerca del premio (Ana, 4 de 5): %', k; end if;
  if (k->>'avg_ticket_clp')::int <> 5000 then raise exception 'ticket promedio (sin anuladas ni antiguas): %', k; end if;

  if (select array_agg(name order by name) from campaign_segment(b, 'all')) <> array['Ana','Beto','Carla','Diego'] then
    raise exception 'segmento all'; end if;
  if (select array_agg(name order by name) from campaign_segment(b, 'inactive_30d')) <> array['Beto','Carla'] then
    raise exception 'inactivos: %', (select array_agg(name) from campaign_segment(b, 'inactive_30d')); end if;
  if (select array_agg(name) from campaign_segment(b, 'near_reward')) <> array['Ana'] then raise exception 'near_reward'; end if;
  if (select array_agg(name) from campaign_segment(b, 'birthday_month')) <> array['Ana'] then raise exception 'cumpleaños'; end if;
  begin perform * from campaign_segment(b, 'otro'); raise exception 'segmento inválido debería fallar';
  exception when others then if sqlerrm <> 'segmento_invalido' then raise; end if; end;
end $$;

-- el negocio ajeno no se puede consultar
do $$
declare b2 uuid := (select v::uuid from ctx where k = 'biz2');
begin
  begin perform dashboard_kpis(b2); raise exception 'KPIs de otro negocio'; exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
  begin perform * from campaign_segment(b2, 'all'); raise exception 'segmento de otro negocio'; exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
end $$;
reset role;

-- Cajera (staff) y anónimo ---------------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', true) \gset
set local role authenticated;
do $$
declare b uuid := (select v::uuid from ctx where k = 'biz');
begin
  begin perform dashboard_kpis(b); raise exception 'staff no ve KPIs'; exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
  begin perform * from campaign_segment(b, 'all'); raise exception 'staff no ve segmentos'; exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub', '', true) \gset
set local role anon;
do $$ begin
  begin perform dashboard_kpis(gen_random_uuid()); raise exception 'anon KPIs'; exception when insufficient_privilege then null; end;
  begin perform * from campaign_segment(gen_random_uuid(), 'all'); raise exception 'anon segmento'; exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select 'ok: KPIs del dashboard y segmentos de campañas verificados' as resultado;
