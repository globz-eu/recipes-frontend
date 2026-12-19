import { useState } from "react"
import type { Recipe } from "../api/recipes"
import { isScalable } from "../servings/isScalable"
import { scaleQuantity } from "../servings/scaleQuantity"
import { RecipeGallery } from "./RecipeGallery"
import { RecipeMeta } from "./RecipeMeta"

interface RecipeDetailProps {
  recipe: Recipe
}

function quantityForServings(recipe: Recipe, quantity: number | null, servings: number) {
  if (!isScalable(recipe)) return quantity
  return scaleQuantity(quantity, recipe.number_of_people, servings)
}

// preparation is HTML produced by Wagtail's rich text
// editor, which only lets editors enter whitelisted markup.
export function RecipeDetail({ recipe }: RecipeDetailProps) {
  const [servings, setServings] = useState(recipe.number_of_people ?? 0)

  return (
    <article className="recipe-detail">
      <h2>{recipe.title}</h2>
      {recipe.main_picture && (
        <img
          className="recipe-main-picture"
          src={recipe.main_picture.large_url}
          alt={recipe.main_picture.alt}
          loading="lazy"
        />
      )}
      <RecipeMeta recipe={recipe} servings={servings} onServingsChange={setServings} />
      {recipe.ingredients.length > 0 && (
        <section>
          <h3>Ingredients</h3>
          <ul>
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index}>
                {[
                  quantityForServings(recipe, ingredient.quantity, servings),
                  ingredient.unit,
                  ingredient.name,
                ]
                  .filter((part) => part !== null && part !== "")
                  .join(" ")}
              </li>
            ))}
          </ul>
        </section>
      )}
      {recipe.preparation && (
        <section>
          <h3>Preparation</h3>
          <div dangerouslySetInnerHTML={{ __html: recipe.preparation }} />
        </section>
      )}
      <RecipeGallery pictures={recipe.gallery ?? []} />
    </article>
  )
}
