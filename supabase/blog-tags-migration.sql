-- Tags do blog (estilo AkitaOnRails: #hashtags por post, filtro por tag).
-- Rodar no projeto Supabase xbdfxifdfepxnvunyupd (o mesmo do blog).

alter table public.posts
    add column if not exists tags text[] not null default '{}';

-- Índice GIN para filtrar por tag rápido (contains).
create index if not exists posts_tags_idx on public.posts using gin (tags);
