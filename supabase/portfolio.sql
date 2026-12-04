-- Banco do portfólio: textos das páginas, projetos, blog, comentários e pedidos de anúncio.
-- Pode rodar de novo sem perder nada. Todo mundo lê o que está publicado; só a dona grava.

-- Textos das páginas inicial, currículo e sobre, salvos em /painel
create table if not exists public.site_textos (
  chave text primary key,
  dados jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_textos enable row level security;

drop policy if exists "site_textos leitura pública" on public.site_textos;
create policy "site_textos leitura pública" on public.site_textos for select using (true);

drop policy if exists "site_textos escrita da dona" on public.site_textos;
create policy "site_textos escrita da dona" on public.site_textos for all to authenticated
  using ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

-- Projetos. A coluna "en" guarda os textos em inglês.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  summary text,
  cover_url text,
  tech text[] not null default '{}',
  status text not null default 'live', -- live, building ou paused
  live_url text,
  repo_url text,
  problem text,
  solution text,
  role text,
  result text,
  position int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.projects add column if not exists en jsonb;
create index if not exists projects_position_idx on public.projects (position);
alter table public.projects enable row level security;

drop policy if exists "projects leitura pública" on public.projects;
create policy "projects leitura pública" on public.projects for select using (published);

drop policy if exists "projects escrita da dona" on public.projects;
create policy "projects escrita da dona" on public.projects for all to authenticated
  using ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

-- Blog
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  cover_url text,
  body text,
  tags text[] not null default '{}',
  published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_published_at_idx on public.posts (published_at desc);
alter table public.posts enable row level security;

drop policy if exists "posts leitura pública" on public.posts;
create policy "posts leitura pública" on public.posts for select using (published);

drop policy if exists "posts escrita da dona" on public.posts;
create policy "posts escrita da dona" on public.posts for all to authenticated
  using ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

-- Comentários do blog: qualquer pessoa escreve, só a dona apaga
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_slug text not null,
  author_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists post_comments_slug_idx on public.post_comments (post_slug, created_at desc);
alter table public.post_comments enable row level security;

drop policy if exists "post_comments leitura pública" on public.post_comments;
create policy "post_comments leitura pública" on public.post_comments for select using (true);

drop policy if exists "post_comments comentar" on public.post_comments;
create policy "post_comments comentar" on public.post_comments for insert to anon, authenticated
  with check (
    char_length(author_name) between 1 and 60
    and char_length(body) between 1 and 2000
    and char_length(post_slug) between 1 and 200
  );

drop policy if exists "post_comments apagar da dona" on public.post_comments;
create policy "post_comments apagar da dona" on public.post_comments for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

-- Pedidos de anúncio: qualquer pessoa envia, só a dona lê e apaga
create table if not exists public.ad_requests (
  id uuid primary key default gen_random_uuid(),
  plan text,
  name text not null,
  contact text not null,
  ad_url text,
  message text,
  created_at timestamptz not null default now()
);
create index if not exists ad_requests_created_idx on public.ad_requests (created_at desc);
alter table public.ad_requests enable row level security;

drop policy if exists "ad_requests enviar" on public.ad_requests;
create policy "ad_requests enviar" on public.ad_requests for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 120
    and char_length(contact) between 1 and 200
    and char_length(coalesce(message, '')) <= 2000
    and char_length(coalesce(ad_url, '')) <= 500
  );

drop policy if exists "ad_requests leitura da dona" on public.ad_requests;
create policy "ad_requests leitura da dona" on public.ad_requests for select to authenticated
  using ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

drop policy if exists "ad_requests apagar da dona" on public.ad_requests;
create policy "ad_requests apagar da dona" on public.ad_requests for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

-- Quem pode tentar o quê. As regras acima decidem quais linhas.
grant select on public.site_textos, public.projects, public.posts, public.post_comments to anon;
grant insert on public.post_comments, public.ad_requests to anon;
grant select, insert, update, delete
  on public.site_textos, public.projects, public.posts, public.post_comments, public.ad_requests
  to authenticated, service_role;

-- Imagens dos projetos e do blog
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do nothing;

drop policy if exists "project-images leitura pública" on storage.objects;
create policy "project-images leitura pública" on storage.objects for select
  using (bucket_id = 'project-images');

drop policy if exists "project-images escrita da dona" on storage.objects;
create policy "project-images escrita da dona" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

drop policy if exists "project-images update da dona" on storage.objects;
create policy "project-images update da dona" on storage.objects for update to authenticated
  using (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');

drop policy if exists "project-images delete da dona" on storage.objects;
create policy "project-images delete da dona" on storage.objects for delete to authenticated
  using (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'mariane.r.belini@gmail.com');
