"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import type { Person } from "@/hooks/useGlobalPerson";
import { cn } from "@/lib/utils";
import { isActivePath, NAV_GROUPS } from "./navigation";
import { PENDING_HREF, PendingCountBadge } from "./PendingCountBadge";
import { PersonSwitcher } from "./PersonSwitcher";
import { BrandMark, PrivacyToggle, ThemeToggle } from "./ShellControls";

type Props = {
  pathname: string;
  pendingCount: number;
  people: Person[];
  personId: string;
  onPersonChange: (id: string) => void;
  onOpenSearch: () => void;
};

/** Desktop navigation rail (lg and up). */
export function Sidebar({
  pathname,
  pendingCount,
  people,
  personId,
  onPersonChange,
  onOpenSearch,
}: Props) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border bg-surface-2 px-3.5 py-5 lg:flex">
      <Link
        href="/dashboard"
        className="flex items-center gap-2.5 rounded-lg px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <BrandMark />
        <span className="text-[15px] font-semibold tracking-tight">HomeLedger</span>
      </Link>

      <button
        type="button"
        onClick={onOpenSearch}
        className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Search className="h-[15px] w-[15px]" aria-hidden="true" />
        <span className="flex-1 text-left">Buscar ou ir para…</span>
        <kbd className="rounded border border-border px-1.5 font-mono text-[11px]">⌘K</kbd>
      </button>

      <PersonSwitcher people={people} value={personId} onChange={onPersonChange} />

      <nav aria-label="Principal" className="flex flex-col gap-4 text-sm">
        {NAV_GROUPS.map((group) => (
          <div key={group.label ?? "home"} className="flex flex-col gap-0.5">
            {group.label && (
              <span className="px-2.5 pb-1 text-xs font-medium text-muted-foreground">
                {group.label}
              </span>
            )}
            {group.items.map(({ href, label, icon: Icon }) => {
              const active = isActivePath(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-[34px] items-center gap-2.5 rounded-lg px-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-foreground hover:bg-card",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  {href === PENDING_HREF && <PendingCountBadge count={pendingCount} />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-1.5 border-t border-border pt-3.5">
        <span className="flex-1" />
        <PrivacyToggle />
        <ThemeToggle />
      </div>
    </aside>
  );
}
