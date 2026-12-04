"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BotaoMenu } from "@/components/botao-menu";
import { Marca } from "@/components/marca";
import { supabase } from "@/lib/supabase/client";
import { ehDona } from "@/lib/supabase/local";
import { signInWithGoogle, signOut } from "@/lib/supabase/sessao";

export const AREAS = [
  { id: "inicio", nome: "Página inicial", texto: "A apresentação, os sistemas e a sua experiência" },
  { id: "curriculo", nome: "Currículo", texto: "A página e os dois PDFs, em português e inglês" },
  { id: "sobre", nome: "Sobre", texto: "Sua história, no que você é boa e o que está aprendendo" },
  { id: "projetos", nome: "Projetos", texto: "O problema, a solução e o resultado de cada um" },
  { id: "blog", nome: "Blog", texto: "Escrever, guardar rascunhos e publicar" },
  { id: "anuncios", nome: "Anúncios", texto: "Pedidos, aprovação e o que está no ar" },
];

/** Entrada e menu do painel. Só a Mariane passa daqui. */
export function Casca({ children }: { children: ReactNode }) {
  const caminho = usePathname();
  const [email, setEmail] = useState<string | null>(); // indefinido enquanto confere o login

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, sessao) => setEmail(sessao?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (email === undefined) return <p className="vazio-painel">Abrindo...</p>;

  if (!ehDona(email)) {
    return (
      <div className="entrada">
        <div className="marca">
          <Marca />
        </div>
        <h1>{email ? "Esta conta não edita o site" : "Painel do site"}</h1>
        {email && <p>Você entrou com {email}.</p>}
        <button type="button" onClick={() => (email ? signOut() : signInWithGoogle("/painel"))}>
          {email ? "Sair" : "Entrar com o Google"}
        </button>
      </div>
    );
  }

  const links = (
    <>
      {AREAS.map(({ id, nome }) => (
        <a
          key={id}
          href={`/painel/${id}`}
          aria-current={caminho.startsWith(`/painel/${id}`) ? "page" : undefined}
        >
          {nome}
        </a>
      ))}
      <a className="fim" href="/">
        Ver o site
      </a>
      <button type="button" onClick={signOut}>
        Sair
      </button>
    </>
  );

  return (
    <div className="painel">
      <header>
        <a className="marca" href="/painel" aria-label="Início do painel">
          <Marca />
        </a>
        <nav className="lateral">{links}</nav>
        <div className="menu">
          <BotaoMenu>{links}</BotaoMenu>
        </div>
      </header>
      <div className="miolo">{children}</div>
    </div>
  );
}
