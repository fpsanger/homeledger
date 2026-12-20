"use client";

import { X } from "lucide-react";
import { useEffect, useId } from "react";
import { lockBodyScroll } from "@/lib/scroll-lock";
import { cn } from "@/lib/utils";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
};

/**
 * Side panel for forms: slides over the page from the right on desktop, takes the whole screen
 * on phones. Content scrolls; a form can pin its actions with `SheetFooter`.
 */
export function Sheet({ open, onClose, title, children, className }: SheetProps) {
  const titleId = useId();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    return lockBodyScroll();
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        data-testid="sheet-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/45"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative flex h-full w-full flex-col bg-background shadow-2xl sm:w-[460px] sm:max-w-full sm:border-l sm:border-border",
          className,
        )}
      >
        <div className="flex items-center gap-3 border-b border-border px-5 py-4 sm:px-6 sm:py-5">
          <h2 id={titleId} className="flex-1 text-lg font-semibold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-9 sm:rounded-lg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto px-5 py-5 sm:px-6 [&:has([data-sheet-footer])]:pb-0">
          {children}
        </div>
      </div>
    </div>
  );
}

/** Actions pinned to the bottom of a Sheet while its content scrolls. */
export function SheetFooter({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-sheet-footer
      className="sticky bottom-0 -mx-5 mt-auto flex flex-wrap items-center gap-2.5 border-t border-border bg-card px-5 py-4 sm:-mx-6 sm:px-6"
    >
      {children}
    </div>
  );
}
