import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { bulkJobs, type Outcome, runJobs } from "./submitAll";
import type { ClosureType } from "./types";
import type { BulkRows } from "./useBulkRows";

type Progress = { current: number; total: number };

function closureTypesOf(cards: { id: string; closureType: ClosureType }[]) {
  return Object.fromEntries(cards.map((c) => [c.id, c.closureType]));
}

/** Sends every pending row, one request each, and reports the outcome once. */
export function useBulkSubmit(bulk: BulkRows, cards: { id: string; closureType: ClosureType }[]) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);

  async function submitAll() {
    if (submitting) return;

    const jobs = bulkJobs(bulk.rows, closureTypesOf(cards), bulk.updateRow);
    if (jobs.length === 0) {
      toast.error("Nada para salvar.");
      return;
    }

    setSubmitting(true);
    const outcome = await runJobs(jobs, setProgress);
    setProgress(null);
    setSubmitting(false);
    reportOutcome(outcome, router);
  }

  return { submitting, progress, submitAll };
}

function reportOutcome(
  { succeeded, failed }: Outcome,
  router: { push: (href: string) => void; refresh: () => void },
) {
  if (succeeded > 0) toast.success(`${succeeded} lançamento(s) salvo(s).`);
  if (failed > 0) {
    toast.error(`${failed} linha(s) com erro. Corrija e salve novamente.`);
    if (succeeded > 0) router.refresh();
    return;
  }
  if (succeeded > 0) {
    // The router cache can still hold the list from before the save; drop it so the new entries show.
    router.push("/transactions");
    router.refresh();
  }
}
