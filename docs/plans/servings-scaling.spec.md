# Scale ingredients by servings

### Intent

- Let readers pick a number of servings on a recipe page ([recipes-frontend issue #22](https://github.com/globz-eu/recipes-frontend/issues/22)).
- Ingredient quantities are computed for that number, so nobody scales by hand.

### Done when

- Recipe serves 4, reader sets 7 → 250 g flour shows as 437.5 g, 2 eggs as 3.5 eggs.
- Recipe page opens → servings control shows the recipe's `number_of_people`.
- Reader clicks + or − → servings change by 1 and quantities update immediately.
- Reader types a whole number 1–99 → quantities update.
- Scaled quantity with more than 2 decimals → rounded to 2, trailing zeros dropped (66.67, 350, 1.5).
- Ingredient with `quantity: null` → shown unchanged, without a number.
- Recipe with `number_of_people: null` → no servings control, quantities as delivered.
- Reader opens another recipe → its servings start at that recipe's own value.

### Failed when

- Servings left at the recipe's value → any quantity differs from what the API delivered.
- Empty, 0, negative, decimal or over-99 input → NaN, 0 or negative quantities, or a crash.
- − at 1 or + at 99 → value leaves the 1–99 range.
- Floating-point noise appears (e.g. 0.30000000000000004).
- Switching recipes keeps the previous recipe's chosen servings.
- Servings control has no accessible label.

### Limits

- Frontend only; recipes-cms API and data unchanged.
- Choice not persisted: no URL hash, no `localStorage`; reload resets it.
- No fractions, unit conversion or size-dependent rounding (may be refined later).
- Quantities inside the preparation text are not scaled.
- Scaling and formatting is a pure function outside the components; repo size and naming rules apply.

### Touches

- [recipes-frontend: src/components/RecipeDetail.tsx](../../src/components/RecipeDetail.tsx) – holds servings state, renders scaled quantities.
- [recipes-frontend: src/components/RecipeMeta.tsx](../../src/components/RecipeMeta.tsx) – "Serves" value becomes a servings control.
- [recipes-frontend: src/components/RecipeList.tsx](../../src/components/RecipeList.tsx) – resets servings per recipe (e.g. `key` on `RecipeDetail`).
- [recipes-frontend: tests/unit/components/RecipeDetail.test.tsx](../../tests/unit/components/RecipeDetail.test.tsx) – "shows servings…" reads the `dd` text, which an input does not have; adapt for the replaced display.
- [recipes-frontend: tests/e2e/browse.spec.ts](../../tests/e2e/browse.spec.ts) – `toContainText("Serves4")` no longer matches an input; adapt, add a scaling scenario.

### Affects

- [recipes-frontend: src/api/recipes.ts](../../src/api/recipes.ts) – `Ingredient`, `Recipe` types read → keeps working unchanged.
- [recipes-frontend: tests/unit/support/fixtures.ts](../../tests/unit/support/fixtures.ts) – `makeRecipe` → keeps working unchanged.
- [recipes-frontend: tests/e2e/fixtures.ts](../../tests/e2e/fixtures.ts) – pancakes fixture (serves 4) → keeps working unchanged.
- [recipes-frontend: src/App.css](../../src/App.css) – `.recipe-meta` styling → keeps working, may gain control styles.

### Load

- Scaling ingredients – one multiplication per ingredient per servings change – bounded by the recipe's ingredient count.
