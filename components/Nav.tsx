"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const items = [
  { href: "/", label: "home" },
  { href: "/projects", label: "projects" },
  { href: "/about", label: "about" },
];

export function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 bg-bg/90">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-[1600px] items-center justify-end gap-1 px-3 font-mono text-sm sm:px-6">
        {items.map(({ href, label }) => {
          const here = href === "/" ? path === "/" : path.startsWith(href) || (href === "/projects" && /^\/(notes|simulations)/.test(path));
          return (
            <Link
              key={href}
              href={href}
              aria-current={here ? "page" : undefined}
              className={`flex items-center gap-2 border-b-2 px-2.5 py-2.5 hover:text-copper sm:px-3 ${here ? "border-current text-text" : "border-transparent text-muted"}`}
            >
              <Icon name={label} className="size-[18px]" />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
