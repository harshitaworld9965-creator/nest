-- Nest: run this once in Supabase → SQL Editor → New query

create table if not exists expenses (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  note text not null default '',
  date date not null,
  created_at timestamptz not null default now()
);

create table if not exists wishlist_items (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null,
  price numeric(12, 2) not null default 0,
  wait_days int not null default 7,
  added_at timestamptz not null default now(),
  status text not null default 'waiting' check (status in ('waiting', 'ready', 'bought', 'let_go')),
  saved numeric(12, 2) not null default 0,
  resolved_at timestamptz
);

create table if not exists brave_things (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  title text not null,
  status text not null default 'box' check (status in ('box', 'active', 'done')),
  steps jsonb not null default '[]',
  snooze_until date,
  created_at timestamptz not null default now(),
  done_at timestamptz
);

alter table expenses enable row level security;
alter table wishlist_items enable row level security;
alter table brave_things enable row level security;

create policy "own expenses" on expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own wishlist" on wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own brave things" on brave_things
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
