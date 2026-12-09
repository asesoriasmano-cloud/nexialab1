-- H5 (1/3): métricas del dashboard y segmentos de campañas. Solo el dueño las puede pedir.
-- Una operación anulada (existe una transacción `void` que la referencia) no cuenta para nada.

-- ---------------------------------------------------------------------------
-- Segmentos para campañas por WhatsApp (envío manual con wa.me)
--   inactive_30d    sin sumar ni canjear en 30 días (o sin actividad y inscrito hace más de 30 días)
--   near_reward     le falta poco (≤ 25 % del costo, mínimo 1) para el premio activo más barato
--   birthday_month  cumple años este mes (hora de Santiago)
--   all             todos los clientes
-- ---------------------------------------------------------------------------
create or replace function campaign_segment(p_business uuid, p_segment text)
returns table (customer_id uuid, name text, phone text, balance int, birthday date, last_visit timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare v_min_cost int;
begin
  if not is_owner(p_business) then raise exception 'forbidden'; end if;
  if p_segment not in ('inactive_30d', 'near_reward', 'birthday_month', 'all') then
    raise exception 'segmento_invalido';
  end if;

  select min(r.cost) into v_min_cost
    from rewards r join programs p on p.id = r.program_id
    where r.business_id = p_business and r.active and p.active;

  return query
  with visits as (
    select c.customer_id as cid, max(t.created_at) as last_visit
    from transactions t join cards c on c.id = t.card_id
    where t.business_id = p_business and t.kind in ('earn', 'redeem')
      and not exists (select 1 from transactions v where v.voids_tx = t.id)
    group by c.customer_id
  ), base as (
    select cu.id, cu.name, cu.phone, cu.birthday, cu.created_at,
           coalesce(max(ca.balance), 0)::int as balance, vi.last_visit
    from customers cu
    left join cards ca on ca.customer_id = cu.id
    left join visits vi on vi.cid = cu.id
    where cu.business_id = p_business
    group by cu.id, vi.last_visit
  )
  select b.id, b.name, b.phone, b.balance, b.birthday, b.last_visit
  from base b
  where case p_segment
    when 'all' then true
    when 'inactive_30d' then coalesce(b.last_visit, b.created_at) < now() - interval '30 days'
    when 'near_reward' then v_min_cost is not null and b.balance > 0 and b.balance < v_min_cost
                            and v_min_cost - b.balance <= greatest(1, ceil(v_min_cost * 0.25))
    else b.birthday is not null
         and extract(month from b.birthday) = extract(month from (now() at time zone 'America/Santiago'))
  end
  order by b.name;
end $$;

-- ---------------------------------------------------------------------------
-- KPIs del dashboard (SPEC §11)
-- ---------------------------------------------------------------------------
create or replace function dashboard_kpis(p_business uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare
  v_customers int; v_active int; v_visits int; v_first int; v_again int; v_redeemed int; v_near int;
  v_ticket numeric;
begin
  if not is_owner(p_business) then raise exception 'forbidden'; end if;

  select count(*) into v_customers from customers where business_id = p_business;
  select count(*) into v_active from campaign_segment(p_business, 'all') s
    where s.last_visit >= now() - interval '30 days';
  select count(*) into v_near from campaign_segment(p_business, 'near_reward');

  select count(*) into v_visits from transactions t
    where t.business_id = p_business and t.kind = 'earn' and t.created_at >= now() - interval '28 days'
      and not exists (select 1 from transactions v where v.voids_tx = t.id);

  select count(*) filter (where n >= 1), count(*) filter (where n >= 2) into v_first, v_again
  from (select c.customer_id, count(*) as n
        from transactions t join cards c on c.id = t.card_id
        where t.business_id = p_business and t.kind = 'earn'
          and not exists (select 1 from transactions v where v.voids_tx = t.id)
        group by c.customer_id) x;

  select count(*) into v_redeemed from redemptions r
    where r.business_id = p_business and r.created_at >= now() - interval '30 days'
      and not exists (select 1 from transactions v where v.voids_tx = r.transaction_id);

  select avg(t.amount_clp) into v_ticket from transactions t
    where t.business_id = p_business and t.kind = 'earn' and t.amount_clp is not null
      and t.created_at >= now() - interval '30 days'
      and not exists (select 1 from transactions v where v.voids_tx = t.id);

  return json_build_object(
    'customers', v_customers,
    'active_30d', v_active,
    'visits_per_week', round(v_visits / 4.0, 1),
    'return_rate', case when v_first = 0 then null else round(100.0 * v_again / v_first)::int end,
    'redeemed_30d', v_redeemed,
    'near_reward', v_near,
    'avg_ticket_clp', case when v_ticket is null then null else round(v_ticket)::int end
  );
end $$;

revoke all on function campaign_segment(uuid, text), dashboard_kpis(uuid) from public, anon, authenticated;
grant execute on function campaign_segment(uuid, text), dashboard_kpis(uuid) to authenticated;
