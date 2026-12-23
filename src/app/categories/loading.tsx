import { Skeleton } from "@/components/ui/skeleton";

const ROWS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];

export default function CategoriesLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-3.5 w-64" />
        </div>
        <Skeleton className="h-9 w-48 rounded-lg" />
        <Skeleton className="h-9 w-36 rounded-lg" />
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex gap-4 border-b border-border px-3.5 py-2.5">
          <Skeleton className="h-3 flex-[2]" />
          <Skeleton className="h-3 flex-1" />
          <Skeleton className="h-3 flex-1" />
          <Skeleton className="h-3 flex-[1.5]" />
        </div>
        {ROWS.map((row) => (
          <div
            key={row}
            className="flex items-center gap-4 border-b border-border px-3.5 py-3 last:border-0"
          >
            <Skeleton className="h-4 flex-[2]" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-1.5 flex-[1.5] rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
