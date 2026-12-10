-- Datos de demostración para mostrar PuntoFiel (NO es una migración ni se aplica solo).
-- Uso: crea tu cuenta en /registro, y ejecuta este script UNA vez en el editor SQL de Supabase
-- cambiando __EMAIL__ por el correo con el que ingresaste. Deja un negocio «Café Peñuelas» (plan Pro) con
-- programa de 8 sellos, 2 premios, 10 clientes y operaciones de los últimos 60 días. PIN de caja: 1234.
-- Es seguro repetirlo: si el negocio ya existe, no hace nada.
do $$
declare
  v_email constant text := '__EMAIL__';
  v_user uuid; v_biz uuid; v_prog uuid; v_card uuid; v_cust uuid; v_reward uuid;
  r record; i int;
begin
  perform set_config('search_path', 'public, extensions', true);  -- pgcrypto vive en `extensions` en Supabase
  select id into v_user from auth.users where lower(email) = lower(v_email);
  if v_user is null then raise exception 'No existe un usuario con el correo %: ingresa primero por /registro', v_email; end if;
  if exists (select 1 from businesses where slug = 'cafe-penuelas') then
    raise notice 'El negocio de demostración ya existe; no se hizo nada.'; return;
  end if;

  insert into businesses (slug, name, brand_color, plan) values ('cafe-penuelas', 'Café Peñuelas', '#0F766E', 'pro')
    returning id into v_biz;
  insert into memberships (business_id, user_id, role, display_name, pin_hash)
    values (v_biz, v_user, 'owner', 'Dueña', crypt('1234', gen_salt('bf')));
  insert into programs (business_id, type, name, stamps_goal, min_amount_per_stamp, cooldown_minutes)
    values (v_biz, 'stamps', 'Club Peñuelas', 8, 0, 2) returning id into v_prog;
  insert into rewards (business_id, program_id, name, cost) values
    (v_biz, v_prog, 'Galleta de cortesía', 4), (v_biz, v_prog, 'Café grande gratis', 8);

  -- Clientes: (nombre, celular, cumpleaños, sellos actuales, días desde la última visita, visitas totales)
  for r in select * from (values
    ('Camila Rojas',    '+56911000001', make_date(1991, extract(month from now() at time zone 'America/Santiago')::int, 12), 6, 2, 14),
    ('Matías Soto',     '+56911000002', null::date, 7, 1, 9),
    ('Javiera Pérez',   '+56911000003', null::date, 3, 5, 6),
    ('Diego Fuentes',   '+56911000004', null::date, 8, 0, 16),
    ('Valentina Mora',  '+56911000005', null::date, 2, 40, 3),
    ('Sebastián Díaz',  '+56911000006', null::date, 1, 55, 2),
    ('Francisca Núñez', '+56911000007', make_date(1988, (extract(month from now() at time zone 'America/Santiago')::int % 12) + 1, 3), 5, 9, 8),
    ('Tomás Araya',     '+56911000008', null::date, 4, 3, 5),
    ('Constanza Vera',  '+56911000009', null::date, 0, 20, 4),
    ('Ignacio Bravo',   '+56911000010', null::date, 6, 28, 7)
  ) as t(name, phone, bday, stamps, last_days, visits)
  loop
    insert into customers (business_id, name, phone, birthday, consent_at, created_at)
      values (v_biz, r.name, r.phone, r.bday, now() - interval '70 days', now() - interval '70 days') returning id into v_cust;
    insert into cards (business_id, customer_id, program_id, balance, lifetime, last_earn_at)
      values (v_biz, v_cust, v_prog, r.stamps, r.visits, now() - make_interval(days => r.last_days)) returning id into v_card;
    -- una suma por visita, repartidas entre hoy-last_days y hace ~60 días
    for i in 0..r.visits - 1 loop
      insert into transactions (business_id, card_id, kind, delta, created_at)
        values (v_biz, v_card, 'earn', 1,
                now() - make_interval(days => r.last_days + (i * greatest(1, (60 - r.last_days) / greatest(r.visits, 1)))::int));
    end loop;
  end loop;

  -- Dos canjes de ejemplo (Diego ya canjeó una vez; Matías canjeó la galleta)
  select id into v_reward from rewards where business_id = v_biz and cost = 8;
  insert into transactions (business_id, card_id, kind, delta, created_at)
    select v_biz, c.id, 'redeem', -8, now() - interval '12 days' from cards c join customers cu on cu.id = c.customer_id where cu.name = 'Diego Fuentes';
  insert into redemptions (business_id, card_id, reward_id, transaction_id, created_at)
    select t.business_id, t.card_id, v_reward, t.id, t.created_at from transactions t where t.business_id = v_biz and t.kind = 'redeem';
  raise notice 'Listo: negocio de demostración creado. PIN de caja 1234.';
end $$;
