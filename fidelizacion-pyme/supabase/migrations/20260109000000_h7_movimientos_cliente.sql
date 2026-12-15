-- H7: «Mis movimientos». La tarjeta del cliente (get_card) incluye sus últimas 10 operaciones.
-- Solo se expone lo que el cliente necesita: tipo, cantidad, nombre del premio canjeado y fecha.
-- NO se exponen el monto de la compra, quién la registró ni el motivo interno de una anulación.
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
