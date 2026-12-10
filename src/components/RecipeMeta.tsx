import type { ReactNode } from "react"
import type { Recipe } from "../api/recipes"
import { isScalable } from "../servings/isScalable"
import { ServingsControl } from "./ServingsControl"

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

interface RecipeMetaProps {
  recipe: Recipe
  servings: number
  onServingsChange: (servings: number) => void
}

export function RecipeMeta({ recipe, servings, onServingsChange }: RecipeMetaProps) {
  const items: [string, ReactNode][] = []
  if (isScalable(recipe)) {
    items.push(["Serves", <ServingsControl servings={servings} onChange={onServingsChange} />])
  }
  if (recipe.preparation_time != null) {
    items.push(["Preparation", formatMinutes(recipe.preparation_time)])
  }
  if (recipe.cooking_time != null) {
    items.push(["Cooking", formatMinutes(recipe.cooking_time)])
  }

  if (items.length === 0) return null

  return (
    <dl className="recipe-meta">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
