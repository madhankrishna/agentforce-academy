"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, BarChart3 } from "lucide-react";
import { NAV } from "@/lib/nav";
import { ThemeToggle } from "./theme-toggle";
import { SearchPalette } from "./search-palette";
import { Logo } from "./logo";
import clsx from "clsx";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <button className="btn-ghost -ml-2 p-2 lg:hidden" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link href="/" className="flex items-center gap-2.5 font-semibold" aria-label="Agentforce & Data Cloud Academy home">
          <Logo />
          <span className="hidden leading-tight sm:block">
            <span className="block text-[15px]">Agentforce &amp; Data Cloud</span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.18em] muted">Academy</span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-1.5">
          <SearchPalette />
          <ThemeToggle />
          <Link href="/progress" className="btn-primary hidden px-3 py-2 sm:inline-flex"><BarChart3 size={16} /> My progress</Link>
        </div>
      </div>
      <nav aria-label="Main" className="hidden border-t border-[var(--border)] lg:block">
        <ul className="mx-auto flex max-w-7xl items-center gap-0.5 overflow-x-auto px-4 sm:px-6">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={active(n.href) ? "page" : undefined}
                className={clsx("relative block whitespace-nowrap px-2 py-2.5 text-[12.5px] font-medium transition hover:text-brand-600",
                  active(n.href) ? "text-brand-600 dark:text-brand-400" : "muted")}>
                {n.label}
                {active(n.href) && <span className="absolute inset-x-1.5 -bottom-px h-0.5 rounded bg-brand-600 dark:bg-brand-400" />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {open && (
        <nav aria-label="Main mobile" className="border-t border-[var(--border)] bg-[var(--surface)] lg:hidden">
          <ul className="grid grid-cols-2 gap-1 p-3">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={clsx("block rounded-lg px-3 py-2 text-sm", active(n.href) ? "bg-brand-600 text-white" : "hover:bg-[var(--surface-2)]")}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
