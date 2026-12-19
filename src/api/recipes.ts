import { apiFetch } from "./client"

export interface Ingredient {
  quantity: number | null
  unit: string
  name: string
}

export interface MainPicture {
  thumbnail_url: string
  large_url: string
  alt: string
}

export interface GalleryPicture {
  large_url: string
  alt: string
  caption: string
}

export interface Recipe {
  id: number
  title: string
  slug: string
  locale: string
  translation_key: string
  ingredients: Ingredient[]
  // HTML rendered by the backend from the Wagtail rich text editor.
  preparation: string
  // Minutes.
  preparation_time: number | null
  cooking_time: number | null
  number_of_people: number | null
  // Optional because recipes-cms releases before recipe pictures omit them.
  main_picture?: MainPicture | null
  gallery?: GalleryPicture[]
}

export const recipesQueryKey = ["recipes"] as const

// Without ?locale= the API groups all recipes by locale code.
export interface RecipesByLocale {
  locales: Record<string, Recipe[]>
}

export function fetchRecipes(): Promise<RecipesByLocale> {
  return apiFetch<RecipesByLocale>("/api/recipes/")
}
