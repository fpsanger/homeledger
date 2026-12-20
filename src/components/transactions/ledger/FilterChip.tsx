"use client";

import { X } from "lucide-react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";

export type ChipOption = { value: string; label: string };

/**
 * One filter as a chip: dashed "+ Categoria" while unset (opens the options), a filled chip with
 * the chosen value and an ✕ once set (clicking clears it).
 */
export function FilterChip({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  const selected = options.find((o) => o.value === value);
  if (selected) {
    return (
      <button
        type="button"
        onClick={() => onChange("")}
        aria-label={`Remover filtro ${label}: ${selected.label}`}
        className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-primary bg-accent px-3 text-[13px] font-semibold text-accent-foreground lg:h-[34px] lg:rounded-lg"
      >
        {selected.label}
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    );
  }
  if (options.length === 0) return null;
  return (
    <DropdownMenu
      align="left"
      items={options.map((o) => ({ label: o.label, onClick: () => onChange(o.value) }))}
      trigger={
        <button
          type="button"
          className="inline-flex h-11 items-center rounded-xl border border-dashed border-border px-3 text-[13px] text-foreground transition-colors hover:bg-muted lg:h-[34px] lg:rounded-lg"
        >
          + {label}
        </button>
      }
    />
  );
}
