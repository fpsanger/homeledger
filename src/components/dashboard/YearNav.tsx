"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

type Props = {
  year: number;
};

export function YearNav({ year }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function navigate(newYear: number) {
    const params = new URLSearchParams(window.location.search);
    params.set("annualYear", String(newYear));
    // The month section follows the year, so "Gastos mensais" never shows another year.
    params.set("monthYear", String(newYear));
    startTransition(() => {
      router.push(`/dashboard?${params.toString()}`, { scroll: false });
    });
  }

  return (
    <div
      className={`flex items-center gap-1 transition-opacity duration-200 ${isPending ? "opacity-50" : ""}`}
      aria-busy={isPending}
    >
      <button
        type="button"
        onClick={() => navigate(year - 1)}
        disabled={isPending}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none sm:h-8 sm:w-8 sm:rounded-lg"
        aria-label="Ano anterior"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span className="sr-only">Ano</span>
      <span className="w-14 select-none text-center text-base font-semibold tabular-nums">
        {year}
      </span>
      <button
        type="button"
        onClick={() => navigate(year + 1)}
        disabled={isPending}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none sm:h-8 sm:w-8 sm:rounded-lg"
        aria-label="Próximo ano"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
