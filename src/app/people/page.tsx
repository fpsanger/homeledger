import { PeopleGrid } from "@/components/people/PeopleGrid";
import { buildPersonSummaries } from "@/components/people/personSummaries";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

async function getList<T>(path: string, key: string): Promise<T[]> {
  const res = await fetch(`${BASE_URL}${path}`, { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return data[key] ?? [];
}

type SearchParams = { year?: string; month?: string };

/** The month on show: the `year`/`month` params when valid, else the current month. */
function resolveMonth(searchParams: SearchParams, now: Date) {
  const year = Number(searchParams.year);
  const month = Number(searchParams.month);
  const valid = Number.isInteger(year) && Number.isInteger(month) && month >= 1 && month <= 12;
  return valid ? { year, month } : { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export default async function PeoplePage({ searchParams }: { searchParams: SearchParams }) {
  const { year, month } = resolveMonth(searchParams, new Date());
  const monthQuery = new URLSearchParams({
    year: String(year),
    month: String(month),
    filterBy: "transactionMonth",
  });

  const [people, categories, cards, monthView] = await Promise.all([
    getList<{ id: string; name: string; createdAt: string }>("/api/people", "people"),
    getList<{ id: string; name: string; parentId: string | null }>("/api/categories", "categories"),
    getList<{ id: string; name: string }>("/api/credit-cards", "cards"),
    fetch(`${BASE_URL}/api/monthly-view?${monthQuery.toString()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null),
  ]);

  const summaries = buildPersonSummaries({
    people,
    transactions: monthView?.transactions ?? [],
    installments: monthView?.installments ?? [],
    categories,
    cards,
  });

  return (
    <PeopleGrid
      year={year}
      month={month}
      household={summaries.household}
      people={summaries.people}
    />
  );
}
