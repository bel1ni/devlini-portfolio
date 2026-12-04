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
  // Endereços antigos do painel.
  redirects: async () => [
    { source: "/:area(sobre|projetos|blog)/editar", destination: "/painel/:area", permanent: false },
    { source: "/admin", destination: "/painel/anuncios", permanent: false },
  ],
};

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
