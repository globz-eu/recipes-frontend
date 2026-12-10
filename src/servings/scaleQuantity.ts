export function scaleQuantity(
  quantity: number | null,
  recipeServings: number,
  servings: number,
): number | null {
  if (quantity === null || servings === recipeServings) return quantity
  const scaled = (quantity * servings) / recipeServings
  const roundedToHundredths = Number(scaled.toFixed(2))
  if (roundedToHundredths === 0) return Number(scaled.toPrecision(2))
  return roundedToHundredths
}
