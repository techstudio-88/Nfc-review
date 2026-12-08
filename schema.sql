create table if not exists public.shops (id text primary key, data jsonb not null);
create table if not exists public.events (n bigserial primary key, shop text not null, kind text not null, msg text, at timestamptz default now());
alter table public.shops enable row level security;
alter table public.events enable row level security;
grant select, insert, update on public.shops to service_role;
grant select, insert on public.events to service_role;
grant usage, select on sequence public.events_n_seq to service_role;
