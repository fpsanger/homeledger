import type { ICategoryRepository } from "../../domain/repositories/ICategoryRepository";
import type {
  IMerchantHistoryRepository,
  MerchantHistoryRecord,
} from "../../domain/repositories/IMerchantHistoryRepository";

/** Merchants remembered for a category and, for a group, for all of its subcategories. */
export async function listCategoryMerchantsUseCase(
  categoryId: string,
  categories: ICategoryRepository,
  history: IMerchantHistoryRepository,
): Promise<MerchantHistoryRecord[]> {
  const all = await categories.findAll();
  if (!all.some((c) => c.id === categoryId)) throw new Error("Category not found");

  const ids = [categoryId, ...all.filter((c) => c.parentId === categoryId).map((c) => c.id)];
  const merchants = await history.listByCategories(ids);
  return [...merchants].sort((a, b) => b.usageCount - a.usageCount);
}
