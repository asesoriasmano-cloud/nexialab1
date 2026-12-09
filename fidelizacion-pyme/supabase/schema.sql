-- Esquema inicial — Programa de Fidelización PYME
create extension if not exists pgcrypto;

create type program_type as enum ('stamps','points');
create type member_role as enum ('owner','staff');
create type tx_kind as enum ('earn','redeem','void','adjust');

create table businesses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  logo_url text,
  brand_color text default '#0F766E',
  plan text not null default 'free' check (plan in ('free','pro','plus')),
  created_at timestamptz default now()
);

create table memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role member_role not null default 'staff',
  display_name text,
  pin_hash text,
  unique (business_id, user_id)
);

create table programs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  type program_type not null,
  name text not null,
  stamps_goal int,               -- sellos para premio
  min_amount_per_stamp int default 0,
  points_per_1000 int,           -- puntos por cada $1.000 CLP
  cooldown_minutes int not null default 30,
  points_expire_months int,
  active boolean default true
);

create table rewards (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  program_id uuid not null references programs on delete cascade,
  name text not null,
  cost int not null check (cost > 0),   -- sellos o puntos
  active boolean default true
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  name text not null,
  phone text not null,           -- E.164: +569XXXXXXXX
  birthday date,
  consent_at timestamptz not null,
  created_at timestamptz default now(),
  unique (business_id, phone)
);

create table cards (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  customer_id uuid not null references customers on delete cascade,
  program_id uuid not null references programs on delete cascade,
  token text unique not null default encode(gen_random_bytes(12),'hex'),
  balance int not null default 0 check (balance >= 0),
  lifetime int not null default 0,
  last_earn_at timestamptz,
  unique (customer_id, program_id)
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  card_id uuid not null references cards on delete cascade,
  staff_id uuid references memberships,
  kind tx_kind not null,
  amount_clp int,
  delta int not null,            -- + suma, - resta
  reason text,
  created_at timestamptz default now()
);

create table redemptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  card_id uuid not null references cards on delete cascade,
  reward_id uuid not null references rewards,
  transaction_id uuid references transactions,
  created_at timestamptz default now()
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses on delete cascade,
  name text not null,
  segment text not null,         -- inactive_30d | near_reward | birthday_month | all
  message text not null,
  created_at timestamptz default now()
);

create index on transactions (business_id, created_at desc);
create index on cards (business_id);
create index on customers (business_id, phone);

-- Helper RLS
create or replace function is_member(b uuid) returns boolean
language sql security definer stable as $$
  select exists(select 1 from memberships m where m.business_id = b and m.user_id = auth.uid());
$$;

-- Activar RLS y política base por tabla
do $$
declare t text;
begin
  foreach t in array array['programs','rewards','customers','cards','transactions','redemptions','campaigns','memberships']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "tenant_%1$s" on %1$I using (is_member(business_id)) with check (is_member(business_id))', t);
  end loop;
end $$;
alter table businesses enable row level security;
create policy "tenant_businesses" on businesses using (is_member(id));

-- RPC transaccional: sumar sellos/puntos
create or replace function add_transaction(p_card uuid, p_amount_clp int default null)
returns cards language plpgsql security definer as $$
declare c cards; p programs; v_delta int;
begin
  select * into c from cards where id = p_card for update;
  if not is_member(c.business_id) then raise exception 'forbidden'; end if;
  select * into p from programs where id = c.program_id;
  if c.last_earn_at is not null and c.last_earn_at > now() - make_interval(mins => p.cooldown_minutes) then
    raise exception 'cooldown';
  end if;
  if p.type = 'stamps' then
    if coalesce(p_amount_clp,0) < p.min_amount_per_stamp then raise exception 'monto_minimo'; end if;
    v_delta := 1;
  else
    v_delta := floor(coalesce(p_amount_clp,0) / 1000.0 * p.points_per_1000);
    if v_delta <= 0 then raise exception 'monto_invalido'; end if;
  end if;
  update cards set balance = balance + v_delta, lifetime = lifetime + v_delta, last_earn_at = now()
    where id = c.id returning * into c;
  insert into transactions(business_id, card_id, staff_id, kind, amount_clp, delta)
    values (c.business_id, c.id, (select id from memberships where business_id=c.business_id and user_id=auth.uid()), 'earn', p_amount_clp, v_delta);
  return c;
end $$;

-- RPC transaccional: canjear premio
create or replace function redeem_reward(p_card uuid, p_reward uuid)
returns cards language plpgsql security definer as $$
declare c cards; r rewards; t uuid;
begin
  select * into c from cards where id = p_card for update;
  if not is_member(c.business_id) then raise exception 'forbidden'; end if;
  select * into r from rewards where id = p_reward and active;
  if r.program_id <> c.program_id then raise exception 'premio_invalido'; end if;
  if c.balance < r.cost then raise exception 'saldo_insuficiente'; end if;
  update cards set balance = balance - r.cost where id = c.id returning * into c;
  insert into transactions(business_id, card_id, kind, delta, reason)
    values (c.business_id, c.id, 'redeem', -r.cost, r.name) returning id into t;
  insert into redemptions(business_id, card_id, reward_id, transaction_id)
    values (c.business_id, c.id, r.id, t);
  return c;
end $$;

-- Lectura pública de tarjeta por token (cliente sin login)
create or replace function get_card(p_token text)
returns json language sql security definer stable as $$
  select json_build_object(
    'business', b.name, 'color', b.brand_color, 'customer', cu.name,
    'balance', c.balance, 'program', row_to_json(p),
    'rewards', (select coalesce(json_agg(r),'[]') from rewards r where r.program_id = p.id and r.active)
  )
  from cards c join customers cu on cu.id=c.customer_id
  join businesses b on b.id=c.business_id join programs p on p.id=c.program_id
  where c.token = p_token;
$$;
