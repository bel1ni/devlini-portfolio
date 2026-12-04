import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // O BELAGRO (/agro) e o painel só existem em português e têm layout próprio.
  matcher: ["/((?!api|agro|painel|_next|_vercel|.*\\..*).*)"],
};
