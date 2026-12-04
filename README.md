# devlini.com

Portfólio de Mariane Ramalho Belini, desenvolvedora full stack. O mesmo projeto tem:

- **Portfólio** em português e inglês: experiência, currículo, projetos, blog e espaço para anúncios.
- **Painel** (`/painel`): todos os textos do site são editados ali, com prévia ao vivo, rascunho e publicação.
- **Currículo em PDF**: gerado no servidor com o mesmo texto da página.
- **BELAGRO** (`/agro`): portal que reúne notícias do agronegócio e as resume com IA.

Feito com Next.js, React, TypeScript, Tailwind CSS e PostgreSQL. Publicado na Vercel.

## Rodar no computador

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sem nenhuma chave preenchida, o site abre com os textos de `content/`.

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `app/(hub)` | Páginas do portfólio |
| `app/(painel)` | Painel de edição |
| `app/(agro)` | Páginas do BELAGRO |
| `app/api` | Tarefas agendadas, chat das notícias e aviso de pagamento |
| `components/paginas` | O corpo de cada página, usado no site e na prévia do painel |
| `content` | Textos de reserva, usados quando nada foi salvo no painel |
| `lib` | Banco, e-mail, datas, anúncios e tudo do BELAGRO |
| `supabase` | Tabelas e regras de acesso do banco |
