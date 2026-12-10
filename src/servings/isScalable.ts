import type { Recipe } from "../api/recipes"

type RecipeServings = Pick<Recipe, "number_of_people">

export function isScalable<T extends RecipeServings>(
  recipe: T,
): recipe is T & { number_of_people: number } {
  return recipe.number_of_people != null && recipe.number_of_people >= 1
}
