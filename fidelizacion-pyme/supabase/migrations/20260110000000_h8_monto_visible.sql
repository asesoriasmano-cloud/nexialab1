-- H8: el dueño puede mostrar al cliente el monto de cada compra en «Mis movimientos».
-- Es una opción del programa (apagada por defecto): sin ella el cliente solo ve sellos o puntos, como en H7.
-- Aunque esté activa, solo se muestra el monto de las sumas y de sus correcciones; nunca quién atendió
-- ni el motivo interno de una anulación.
alter table programs add column show_amounts boolean not null default false;

create or replace function get_card(p_token text)
returns json language sql security definer stable set search_path = public as $$
  select json_build_object(
    'business', json_build_object('name', b.name, 'slug', b.slug, 'color', b.brand_color, 'logo_url', b.logo_url),
    'customer', cu.name,
    'balance', c.balance,
    'lifetime', c.lifetime,
    'program', json_build_object(
      'name', p.name, 'type', p.type, 'stamps_goal', p.stamps_goal,
      'min_amount_per_stamp', p.min_amount_per_stamp, 'points_per_1000', p.points_per_1000
    ),
    'rewards', (
      select coalesce(json_agg(json_build_object('id', r.id, 'name', r.name, 'cost', r.cost) order by r.cost, r.name), '[]'::json)
      from rewards r where r.program_id = p.id and r.active
    ),
    'movements', (
      select coalesce(json_agg(m order by m.created_at desc), '[]'::json)
      from (
        select t.kind::text as kind, t.delta,
               case when t.kind = 'redeem' then t.reason end as reward,
               case when p.show_amounts and t.kind in ('earn', 'void') then t.amount_clp end as amount_clp,
               t.created_at
        from transactions t
        where t.card_id = c.id
        order by t.created_at desc, t.id desc
        limit 10
      ) m
    )
  )
  from cards c
  join customers cu on cu.id = c.customer_id
  join businesses b on b.id = c.business_id
  join programs p on p.id = c.program_id
  where c.token = p_token;
$$;
