export function scaleQuantity(
  quantity: number | null,
  recipeServings: number,
  servings: number,
): number | null {
  if (quantity === null || servings === recipeServings) return quantity
  return Number(((quantity * servings) / recipeServings).toFixed(2))
}
