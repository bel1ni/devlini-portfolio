import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // O PDF do currículo é feito no servidor, com estas fontes.
  serverExternalPackages: ["pdfkit"],
  outputFileTracingIncludes: { "/*.pdf": ["./app/fontes/*.ttf"] },
  images: {
    // Ícones das fontes de notícias do BELAGRO.
    remotePatterns: [{ protocol: "https", hostname: "www.google.com", pathname: "/s2/favicons" }],
  },
  redirects: async () => [
    // Anúncios guardados. Para voltar a vender, apague estas duas linhas e reponha os links.
    { source: "/anuncie", destination: "/", permanent: false },
    { source: "/en/anuncie", destination: "/en", permanent: false },
    // Endereços antigos do painel.
    { source: "/:area(sobre|projetos|blog)/editar", destination: "/painel/:area", permanent: false },
    { source: "/admin", destination: "/painel", permanent: false },
  ],
};

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
