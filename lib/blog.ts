import { cache } from "react";
import { linhas, supabase } from "@/lib/supabase/client";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  body: string | null;
  published: boolean;
  published_at: string;
  tags: string[];
};

export type Comentario = {
  id: string;
  post_slug: string;
  author_name: string;
  body: string;
  created_at: string;
};

/** Posts publicados, do mais novo para o mais antigo. */
export const getPosts = cache(() =>
  linhas<Post>(
    supabase
      .from("posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false }),
  ),
);

export const getComentarios = (slug: string) =>
  linhas<Comentario>(
    supabase.from("post_comments").select("*").eq("post_slug", slug).order("created_at"),
  );
