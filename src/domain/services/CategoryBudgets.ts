import { descendantIds } from "./CategoryTree";

type CategoryInput = {
  id: string;
  name: string;
  parentId: string | null;
  monthlyBudget?: number | null;
};
type TransactionInput = { type: string; amount: number; categoryId?: string | null };
type InstallmentInput = { amount: number; categoryId?: string | null };

export type CategoryLeafRow = { id: string; name: string; spent: number; received: number };

export type CategoryGroupRow = {
  id: string;
  name: string;
  spent: number;
  received: number;
  budget: number | null;
  /** Spending as a share of the budget, rounded; null without a (positive) budget. */
  usagePct: number | null;
  overBudget: boolean;
  children: CategoryLeafRow[];
};

export type BudgetSummary = { spent: number; total: number; pct: number };

type Input = {
  categories: CategoryInput[];
  transactions: TransactionInput[];
  installments: InstallmentInput[];
};

function addTo(totals: Map<string, number>, id: string | null | undefined, amount: number) {
  if (id) totals.set(id, (totals.get(id) ?? 0) + amount);
}

function sumOver(ids: string[], totals: Map<string, number>): number {
  return ids.reduce((s, id) => s + (totals.get(id) ?? 0), 0);
}

const byNamePtBr = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "pt-BR");

/**
 * One row per category group with the month's spending (its own and every descendant's, card
 * installments included), income kept apart, and use of the optional monthly budget. Each
 * subcategory row also counts its own descendants.
 */
export function buildCategoryGroups({ categories, transactions, installments }: Input): {
  groups: CategoryGroupRow[];
  budget: BudgetSummary | null;
} {
  const spentBy = new Map<string, number>();
  const receivedBy = new Map<string, number>();
  for (const t of transactions) {
    if (t.type === "EXPENSE") addTo(spentBy, t.categoryId, t.amount);
    else if (t.type === "INCOME") addTo(receivedBy, t.categoryId, t.amount);
  }
  for (const i of installments) addTo(spentBy, i.categoryId, i.amount);

  const childrenOf = new Map<string, CategoryInput[]>();
  for (const c of categories) {
    if (c.parentId === null) continue;
    const list = childrenOf.get(c.parentId) ?? [];
    list.push(c);
    childrenOf.set(c.parentId, list);
  }

  const groups = categories
    .filter((c) => c.parentId === null)
    .map((group): CategoryGroupRow => {
      const children = (childrenOf.get(group.id) ?? [])
        .map((c) => {
          const ids = descendantIds(c.id, categories);
          return {
            id: c.id,
            name: c.name,
            spent: sumOver(ids, spentBy),
            received: sumOver(ids, receivedBy),
          };
        })
        .sort((a, b) => b.spent - a.spent || b.received - a.received || byNamePtBr(a, b));
      const ids = descendantIds(group.id, categories);
      const spent = sumOver(ids, spentBy);
      const received = sumOver(ids, receivedBy);
      const budget = group.monthlyBudget ?? null;
      const usagePct = budget && budget > 0 ? Math.round((spent / budget) * 100) : null;
      return {
        id: group.id,
        name: group.name,
        spent,
        received,
        budget,
        usagePct,
        overBudget: budget !== null && spent > budget,
        children,
      };
    })
    .sort((a, b) => b.spent - a.spent || byNamePtBr(a, b));

  const budgeted = groups.filter((g) => g.budget !== null);
  if (budgeted.length === 0) return { groups, budget: null };
  const total = budgeted.reduce((s, g) => s + (g.budget ?? 0), 0);
  const spent = budgeted.reduce((s, g) => s + g.spent, 0);
  return {
    groups,
    budget: { spent, total, pct: total > 0 ? Math.round((spent / total) * 100) : 0 },
  };
}
