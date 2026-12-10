export const MIN_SERVINGS = 1
export const MAX_SERVINGS = 99

export function parseServings(text: string): number | null {
  if (!/^\d+$/.test(text)) return null
  const servings = Number(text)
  return servings >= MIN_SERVINGS && servings <= MAX_SERVINGS ? servings : null
}
