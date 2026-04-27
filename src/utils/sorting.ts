/**
 * 排序工具函数
 */

/**
 * 移动数组中的元素（从 fromIndex 到 toIndex）
 */
export function arrayMove<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  const result = [...arr];
  const [item] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, item);
  return result;
}

/**
 * 根据拖拽位置计算新的目标索引
 */
export function getInsertIndex(
  mouseY: number,
  items: { top: number; height: number }[],
  dragIndex: number
): number {
  for (let i = 0; i < items.length; i++) {
    if (i === dragIndex) continue;
    const midY = items[i].top + items[i].height / 2;
    if (mouseY < midY) return i;
  }
  return items.length - 1;
}

/**
 * 交换数组中两个元素
 */
export function arraySwap<T>(arr: T[], i: number, j: number): T[] {
  const result = [...arr];
  [result[i], result[j]] = [result[j], result[i]];
  return result;
}
