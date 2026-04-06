-- Enable UUID extension
create extension if not exists "pgcrypto";

-- profiles: RPG columns added on top of existing auth-linked profiles
alter table profiles
  add column if not exists name text,
  add column if not exists gold integer not null default 0,
  add column if not exists xp integer not null default 0;

-- bounties
create table if not exists bounties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  gold_reward integer not null default 10,
  xp_reward integer not null default 5,
  category text not null check (category in ('Sanity','Fortitude','Harmony')),
  is_completed boolean not null default false,
  completed_by uuid references profiles(id),
  pause_until timestamptz,
  expires_at timestamptz,
  is_encounter boolean not null default false,
  created_at timestamptz default now()
);
alter table bounties enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='bounties' and policyname='Anyone can view bounties') then
    create policy "Anyone can view bounties" on bounties for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='bounties' and policyname='Anyone can insert bounties') then
    create policy "Anyone can insert bounties" on bounties for insert with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='bounties' and policyname='Anyone can update bounties') then
    create policy "Anyone can update bounties" on bounties for update using (true);
  end if;
end $$;

-- house_stats: single-row table
create table if not exists house_stats (
  id integer primary key default 1 check (id = 1),
  current_sanity numeric(5,2) not null default 100 check (current_sanity between 0 and 100),
  current_fortitude numeric(5,2) not null default 100 check (current_fortitude between 0 and 100),
  current_harmony numeric(5,2) not null default 100 check (current_harmony between 0 and 100),
  last_decay_tick timestamptz default now()
);
alter table house_stats enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='house_stats' and policyname='Anyone can view house_stats') then
    create policy "Anyone can view house_stats" on house_stats for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='house_stats' and policyname='Anyone can update house_stats') then
    create policy "Anyone can update house_stats" on house_stats for update using (true);
  end if;
end $$;
insert into house_stats (id) values (1) on conflict (id) do nothing;

-- market_state: single-row table
create table if not exists market_state (
  id integer primary key default 1 check (id = 1),
  market_type text not null default 'Merchant' check (market_type in ('Black','Merchant')),
  opens_at timestamptz,
  closes_at timestamptz,
  is_active boolean not null default false
);
alter table market_state enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='market_state' and policyname='Anyone can view market_state') then
    create policy "Anyone can view market_state" on market_state for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='market_state' and policyname='Anyone can update market_state') then
    create policy "Anyone can update market_state" on market_state for update using (true);
  end if;
end $$;
insert into market_state (id) values (1) on conflict (id) do nothing;

-- Seed sample bounties if table is empty
insert into bounties (title, description, gold_reward, xp_reward, category)
select * from (values
  ('Vanquish the Dish Dragon', 'The sink overflows with cursed vessels of past feasts. Cleanse them all.', 15, 10, 'Sanity'),
  ('Tame the Laundry Beast', 'A pile of cloth creatures blocks the path. Sort, wash, and fold them into submission.', 20, 15, 'Fortitude'),
  ('Broker the Peace Treaty', 'Two factions argue over the remote. Mediate and restore harmony to the realm.', 10, 20, 'Harmony'),
  ('Sweep the Courtyard', 'Dust and debris have claimed the floors. Reclaim them with broom and mop.', 12, 8, 'Sanity'),
  ('Provision the Larder', 'The food stores run low. Journey to the market and return with supplies.', 25, 12, 'Fortitude'),
  ('Hold the Family Council', 'Gather all members for a weekly review of quests and grievances.', 10, 25, 'Harmony')
) as v(title, description, gold_reward, xp_reward, category)
where not exists (select 1 from bounties limit 1);
