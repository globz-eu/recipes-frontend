import type { AuthProvider } from "../../src/api/auth"
import type { HomePage } from "../../src/api/home"
import type { Recipe, RecipesByLocale } from "../../src/api/recipes"
import type { LocaleCode } from "../../src/locale"

export const homePages: Record<LocaleCode, HomePage> = {
  en: { title: "Family recipes", description: "Dishes we cook again and again" },
  de: { title: "Familienrezepte", description: null },
  fr: { title: "Recettes de famille", description: null },
  nl: { title: "Familierecepten", description: null },
}

export const providers: AuthProvider[] = [
  { id: "local", label: "Username and password", login_url: "/admin/login/" },
  { id: "auth0", label: "Auth0", login_url: "/login/auth0/" },
]

const recipeDefaults = {
  ingredients: [],
  preparation_time: null,
  cooking_time: null,
  number_of_people: null,
}

export const pancakes: Recipe = {
  ...recipeDefaults,
  id: 1,
  title: "Pancakes",
  slug: "pancakes",
  locale: "en",
  translation_key: "pancakes-key",
  ingredients: [
    { quantity: 250, unit: "g", name: "flour" },
    { quantity: 2, unit: "", name: "eggs" },
  ],
  preparation_time: 15,
  cooking_time: 20,
  number_of_people: 4,
  main_picture: {
    thumbnail_url: "/media/images/pancakes.2d1f.fill-240x180.png",
    large_url: "/media/images/pancakes.2d1f.max-1440x1440.png",
    alt: "A stack of pancakes",
  },
  steps: [
    {
      text: "<p>Whisk everything.</p>",
      pictures: [
        {
          large_url: "/media/images/batter.3e2a.max-1440x1440.png",
          alt: "Batter in a bowl",
          caption: "Rest the batter",
        },
      ],
    },
    {
      text: "<p>Pour into a pan and <strong>fry</strong>.</p>",
      pictures: [
        {
          large_url: "/media/images/pan.4b3c.max-1440x1440.png",
          alt: "Pancake in a pan",
          caption: "",
        },
      ],
    },
  ],
}

// The shape recipes-cms releases before preparation steps send.
export const legacyPancakes: Recipe = {
  ...recipeDefaults,
  id: 4,
  title: "Legacy pancakes",
  slug: "legacy-pancakes",
  locale: "en",
  translation_key: "legacy-pancakes-key",
  preparation: "<p>Whisk everything and <strong>fry</strong>.</p>",
  gallery: [
    {
      large_url: "/media/images/batter.3e2a.max-1440x1440.png",
      alt: "Batter in a bowl",
      caption: "Rest the batter",
    },
  ],
}

export const pfannkuchen: Recipe = {
  ...recipeDefaults,
  id: 2,
  title: "Pfannkuchen",
  slug: "pfannkuchen",
  locale: "de",
  translation_key: "pancakes-key",
  // What the current CMS sends for a recipe without pictures; ratatouille has no keys, like older CMS releases.
  main_picture: null,
  steps: [],
}

// Only in French, so other languages list it as untranslated.
export const ratatouille: Recipe = {
  ...recipeDefaults,
  id: 3,
  title: "Ratatouille",
  slug: "ratatouille",
  locale: "fr",
  translation_key: "ratatouille-key",
}

// The CMS always sends every locale key, empty ones included.
export const recipesByLocale: RecipesByLocale = {
  locales: { en: [pancakes], de: [pfannkuchen], fr: [ratatouille], nl: [] },
}
