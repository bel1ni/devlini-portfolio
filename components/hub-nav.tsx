"use client";

import { BotaoMenu } from "@/components/botao-menu";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Link, usePathname } from "@/i18n/navigation";

type Item = { href: string; label: string };

/** Menu do cabeçalho. Fica sempre na tela e marca a área em que a pessoa está. */
export function HubNav({ itens }: { itens: Item[] }) {
  const caminho = usePathname();

  const links = itens.map(({ href, label }) =>
    // O /agro tem outro layout e só existe em português: link comum, sem idioma.
    href === "/agro" ? (
      <a key={href} href={href}>
        {label}
      </a>
    ) : (
      <Link
        key={href}
        href={href}
        aria-current={caminho === href || caminho.startsWith(`${href}/`) ? "page" : undefined}
      >
        {label}
      </Link>
    ),
  );

  return (
    <div className="menu">
      <nav className="menu-largo">{links}</nav>
      <LocaleSwitcher />
      <BotaoMenu>{links}</BotaoMenu>
    </div>
  );
}
