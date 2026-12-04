import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

// Os textos ficam nas próprias páginas e em content/. Aqui só se define o idioma.
export default getRequestConfig(async ({ requestLocale }) => {
  const pedido = await requestLocale;
  return { locale: hasLocale(routing.locales, pedido) ? pedido : routing.defaultLocale, messages: {} };
});
