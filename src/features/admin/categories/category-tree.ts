export type CategoryNode = {
  id: number;
  name: string;
  parentId: number | null;
};

export type CategoryParentOption = { id: number; label: string };

export function categoryParentOptions(
  categories: CategoryNode[],
  excludedCategoryId?: number,
): CategoryParentOption[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const childrenByParent = new Map<number, number[]>();
  for (const category of categories) {
    if (category.parentId === null) continue;
    const children = childrenByParent.get(category.parentId) ?? [];
    children.push(category.id);
    childrenByParent.set(category.parentId, children);
  }

  const excluded = new Set<number>();
  if (excludedCategoryId !== undefined) {
    excluded.add(excludedCategoryId);
    const pending = [excludedCategoryId];
    while (pending.length) {
      const parentId = pending.pop();
      if (parentId === undefined) continue;
      for (const childId of childrenByParent.get(parentId) ?? []) {
        if (excluded.has(childId)) continue;
        excluded.add(childId);
        pending.push(childId);
      }
    }
  }

  function labelFor(category: CategoryNode) {
    const parts = [category.name];
    const seen = new Set([category.id]);
    let parentId = category.parentId;
    while (parentId !== null && !seen.has(parentId)) {
      const parent = byId.get(parentId);
      if (!parent) break;
      parts.unshift(parent.name);
      seen.add(parent.id);
      parentId = parent.parentId;
    }
    return parts.join(" / ");
  }

  return categories
    .filter((category) => !excluded.has(category.id))
    .map((category) => ({ id: category.id, label: labelFor(category) }))
    .sort((left, right) => left.label.localeCompare(right.label, "es"));
}
