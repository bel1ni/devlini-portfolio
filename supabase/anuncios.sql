-- Anúncios comprados no site. Fica no banco apontado por DATABASE_URL.
-- Pode rodar de novo sem perder nada. Só o servidor do site acessa.

create table if not exists public.ads (
  id serial primary key,
  stripe_session_id text unique not null,
  email text not null,
  plan text not null,
  duration_days int not null,
  token text unique not null,
  title text,
  description text,
  url text,
  image_url text,
  slot int,
  status text not null default 'pendente_arte', -- pendente_arte, em_revisao, ativo, expirado ou rejeitado
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ads_active_idx on public.ads (status, ends_at);
alter table public.ads enable row level security;
