export interface CategoryBase {
  id: string;
  slug: string;
  name: string;
  description?: string;
  parentId: string | null;
  position: number;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export type OrderedCategory<T extends CategoryBase> = T & {
  depth: number;
};

export function compareCategories(
  a: Pick<CategoryBase, "position" | "name">,
  b: Pick<CategoryBase, "position" | "name">,
): number {
  return a.position - b.position || a.name.localeCompare(b.name, "lt");
}

/**
 * Sunumeruoja kategorijas medžio tvarka (tėvas prieš vaikus) ir priskiria gylį.
 * Ciklams atsparūs įrašai pridedami gale, kad admin aplinka nebūtų sugadinta.
 */
export function orderCategories<T extends CategoryBase>(categories: T[]): Array<OrderedCategory<T>> {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const children = new Map<string | null, T[]>();
  const roots: T[] = [];

  for (const category of categories) {
    if (category.parentId && byId.has(category.parentId) && category.parentId !== category.id) {
      const list = children.get(category.parentId) ?? [];
      list.push(category);
      children.set(category.parentId, list);
    } else {
      roots.push(category);
    }
  }

  roots.sort(compareCategories);
  for (const list of children.values()) list.sort(compareCategories);

  const result: Array<OrderedCategory<T>> = [];
  const visited = new Set<string>();

  const visit = (category: T, depth: number) => {
    if (visited.has(category.id)) return;
    visited.add(category.id);
    result.push({ ...category, depth });
    for (const child of children.get(category.id) ?? []) visit(child, depth + 1);
  };

  for (const root of roots) visit(root, 0);
  for (const category of [...categories].sort(compareCategories)) {
    if (!visited.has(category.id)) visit(category, 0);
  }

  return result;
}

export interface CategoryTree<T extends CategoryBase> {
  all: T[];
  visible: Array<OrderedCategory<T>>;
  visibleIds: Set<string>;
  byId: Map<string, T>;
  bySlug: Map<string, T>;
  descendants(id: string): Set<string>;
}

/**
 * Viešai matomos kategorijos: aktyvi kategorija ir visi jos protėviai aktyvūs.
 * Neaktyvi kategorija ir jos palikuonys viešai nerodomi (SW-004).
 */
export function buildCategoryTree<T extends CategoryBase>(categories: T[]): CategoryTree<T> {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const bySlug = new Map(categories.map((category) => [category.slug, category]));

  const visibilityMemo = new Map<string, boolean>();
  const isVisible = (id: string, stack = new Set<string>()): boolean => {
    const cached = visibilityMemo.get(id);
    if (cached !== undefined) return cached;
    const category = byId.get(id);
    if (!category) return false;
    if (!category.isActive) {
      visibilityMemo.set(id, false);
      return false;
    }
    if (!category.parentId) {
      visibilityMemo.set(id, true);
      return true;
    }
    if (stack.has(id)) {
      visibilityMemo.set(id, false);
      return false;
    }
    stack.add(id);
    const result = isVisible(category.parentId, stack);
    stack.delete(id);
    visibilityMemo.set(id, result);
    return result;
  };

  const visibleIds = new Set(
    categories.filter((category) => isVisible(category.id)).map((category) => category.id),
  );
  const visible = orderCategories(categories.filter((category) => visibleIds.has(category.id)));

  const childMap = new Map<string, string[]>();
  for (const category of categories) {
    if (
      category.parentId &&
      visibleIds.has(category.id) &&
      visibleIds.has(category.parentId)
    ) {
      const list = childMap.get(category.parentId) ?? [];
      list.push(category.id);
      childMap.set(category.parentId, list);
    }
  }

  const descendants = (id: string): Set<string> => {
    if (!visibleIds.has(id) && !byId.has(id)) return new Set();
    const found = new Set<string>();
    const queue = [id];
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (found.has(current)) continue;
      if (!visibleIds.has(current)) continue;
      found.add(current);
      for (const childId of childMap.get(current) ?? []) queue.push(childId);
    }
    return found;
  };

  return { all: categories, visible, visibleIds, byId, bySlug, descendants };
}

/** Patikrina, ar naujasis tėvas nesukurtų ciklo (įskaitant save). */
export function wouldCreateCategoryCycle(
  categories: Array<Pick<CategoryBase, "id" | "parentId">>,
  categoryId: string | null,
  parentId: string | null | undefined,
): boolean {
  if (!parentId || !categoryId) return false;
  if (parentId === categoryId) return true;
  const byId = new Map(categories.map((category) => [category.id, category]));
  let current: string | null | undefined = parentId;
  const seen = new Set<string>();
  while (current) {
    if (current === categoryId) return true;
    if (seen.has(current)) return false;
    seen.add(current);
    current = byId.get(current)?.parentId ?? null;
  }
  return false;
}
