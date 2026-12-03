"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";

export type NavItem = {
  href: string;
  label: string;
  external?: boolean;
};

function ItemLink({
  item,
  onClick,
  block,
}: {
  item: NavItem;
  onClick?: () => void;
  block?: boolean;
}) {
  const cls = `flex min-h-11 items-center text-base font-medium transition ${
    block ? "rounded-lg px-4 text-zinc-900 hover:bg-zinc-100" : "hover:text-[#7bbadb]"
  }`;

  if (item.external) {
    return (
      <a href={item.href} onClick={onClick} className={cls}>
        {item.label}
      </a>
    );
  }
  return (
    <Link href={item.href} onClick={onClick} className={cls}>
      {item.label}
    </Link>
  );
}

export function HubNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex shrink-0 items-center gap-2 sm:gap-3">
      {/* Desktop */}
      <nav className="hidden items-center gap-7 md:flex">
        {items.map((item) => (
          <ItemLink key={item.href} item={item} />
        ))}
        <LocaleSwitcher />
      </nav>

      {/* Mobile: idioma + hambúrguer */}
      <div className="flex items-center gap-2 md:hidden">
        <LocaleSwitcher />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
          aria-expanded={open}
          className="flex size-11 items-center justify-center rounded-full bg-white text-zinc-900 transition active:scale-95"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Dropdown mobile */}
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg md:hidden">
          {items.map((item) => (
            <ItemLink
              key={item.href}
              item={item}
              block
              onClick={() => setOpen(false)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
