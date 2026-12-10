# Plan: scale ingredients by servings

Spec: [recipes-frontend servings-scaling.spec.md](servings-scaling.spec.md); ticket [recipes-frontend issue #22](https://github.com/globz-eu/recipes-frontend/issues/22).

## Context and design

- Frontend only; `src/api/recipes.ts` types unchanged.
- New feature folder `src/servings/` (no utils dump).
- `src/servings/scaleQuantity.ts` exports `scaleQuantity(quantity, recipeServings, servings): number | null`.
  - null in, null out.
  - `servings === recipeServings` returns quantity untouched (no rounding, so API values stay exact).
  - else `Number((quantity * servings / recipeServings).toFixed(2))`: kills float noise, drops trailing zeros.
- `src/servings/parseServings.ts` exports `MIN_SERVINGS`, `MAX_SERVINGS`, `parseServings(text): number | null`.
  - Accepts only `/^\d+$/` within 1–99; everything else (empty, 0, negative, decimal, >99, text) returns null, so no NaN.
- `src/components/ServingsControl.tsx`: − button, `<input type="number">`, + button, props `{ servings, onChange }`.
  - Accessible name via `aria-label="Servings"` on input; buttons labelled "Decrease servings" / "Increase servings".
  - Local `draft` string state for typing; valid parse calls `onChange`, invalid keeps draft only.
  - On blur, or when `servings` changes, draft resets to `servings`.
  - − disabled at 1, + disabled at 99; handlers clamp too.
- Decision (confirmed by user): `number_of_people` below 1 → no control, quantities as delivered; above 99 → control starts at that value, −/+ and typing stay within 1–99.
  - − from a value above 99 goes to 99; + is disabled there.
- `RecipeMeta` gets props `{ recipe, servings, onServingsChange }`; "Serves" row renders `ServingsControl` in `dd` instead of text, only if `number_of_people` >= 1.
- `RecipeDetail` holds `useState(recipe.number_of_people)`; passes scaled quantities to the ingredient list.
  - Ingredient line formatting stays; only `quantity` is replaced by the scaled value.
- `RecipeList` renders `<RecipeDetail key={recipe.id} .../>` so state resets per recipe.
- Trade-off: draft state in the control rather than the parent keeps the invalid-text handling out of `RecipeDetail`.
- Trade-off: no enum needed (no boolean flags added).

## Acceptance criteria

1. Open recipe: control shows `number_of_people`; quantities equal API values exactly (including > 2 decimals).
2. Serves 4 → 7: flour "437.5 g", eggs "3.5 eggs".
3. +/− change by 1 and update immediately; − at 1 and + at 99 are disabled and never leave 1–99.
4. Typed whole number 1–99 updates quantities.
5. Empty, 0, negative, decimal, >99 input: quantities stay at the last valid value, no NaN/0/negative, no crash; blur restores last valid value.
6. Rounding: 66.67, 350, 1.5 shown; no float noise (e.g. 0.1 × 3 shows 0.3).
7. `quantity: null` ingredient unchanged, no number.
8. `number_of_people: null` or below 1 → no control, quantities as delivered.
9. `number_of_people` above 99: control starts at that value, quantities as delivered; −/+ and typing stay within 1–99.
10. Opening another recipe starts at its own `number_of_people`; nothing persisted (no hash, no storage).
11. Control has accessible labels; `.recipe-meta` styling still works; lint, build, unit and e2e green.

## Increment 1: pure scaling (branch off main, e.g. a `feature/` branch)

1. Add `src/servings/scaleQuantity.ts`.
   - Test `tests/unit/servings/scaleQuantity.test.ts`: 250 g 4→7 = 437.5; 2 → 3.5; 200 × 1/3 = 66.67; 700/2 = 350 (no trailing zeros); 0.1 × 3 = 0.3; equal servings returns 0.333 untouched; null stays null.
2. Add `src/servings/parseServings.ts`.
   - Test `tests/unit/servings/parseServings.test.ts`: "7" → 7, "1" and "99" ok; "", "0", "-3", "2.5", "100", "abc", "1e1" → null.

## Increment 2: control component

3. Add `src/components/ServingsControl.tsx` and its CSS in `src/App.css` (small buttons, narrow input).
   - Test `tests/unit/components/ServingsControl.test.tsx` (one `describe` per scenario): +/− call `onChange` with ±1; − disabled at 1, + at 99; typing "7" calls `onChange(7)`; typing "", "0", "2.5", "100" calls nothing; blur resets draft; start at 120: shown as 120, − calls `onChange(99)`, + disabled; labelled controls found by role/name.

## Increment 3: wire into the page

4. Update `RecipeMeta` (new props, control in the Serves row, none for `number_of_people` < 1) and `RecipeDetail` (state, `scaleQuantity` per ingredient).
5. Add `key={recipe.id}` on `RecipeDetail` in `RecipeList.tsx`.
6. Unit tests (below) in `RecipeDetail.test.tsx` and `RecipeList.test.tsx`.
7. e2e in `tests/e2e/browse.spec.ts` (below).
8. Run `npm run format`, `lint`, `build`, `test`, `test:e2e`.

## Existing tests that change (report each)

- `tests/unit/components/RecipeDetail.test.tsx` "shows servings, preparation and cooking time": `getByText("Serves").nextSibling` has `dd` text, but an input has none. Replace the servings assertion with `getByRole("spinbutton", { name: "Servings" })` having value 4; keep the Preparation and Cooking assertions.
- `tests/e2e/browse.spec.ts` "opens a recipe through the URL hash…": `toContainText("Serves4")` no longer matches. Replace with `getByLabel("Servings")` `toHaveValue("4")`.
- Other `Serves` assertions (`queryByText("Serves")` absent when null) stay: label remains in `dt`, row omitted when null.

## New tests

- `RecipeDetail.test.tsx` (new `describe` "RecipeDetail servings"):
  - unchanged quantities at default servings, including a 3-decimal quantity.
  - clicking + to 5 or setting 7 → "437.5 g flour", "3.5 eggs".
  - null-quantity ingredient unchanged after scaling.
  - invalid typed input leaves list unchanged, no "NaN".
  - `number_of_people: null` and `0` → no spinbutton, quantities as delivered.
  - `number_of_people: 120` → control shows 120, quantities as delivered.
- `RecipeList.test.tsx`: change servings on recipe A, navigate hash to recipe B → shows B's own value (key reset).
- e2e (Pancakes serves 4): open recipe, set 7 → list `["437.5 g flour", "3.5 eggs"]`; type "0" and "100" → list unchanged; − at 1 disabled; go back, open a recipe again → value 4; reload → 4. Ratatouille (null servings, if its fixture has null) shows no control.

## Risks

- Float rounding edge (e.g. 1.005) follows `toFixed`; acceptable per "no size-dependent rounding".
- `type="number"` inputs report "" for invalid text in browsers; handled as invalid.
- Lint: `RecipeMeta` boolean-name rules and 3-param limit (props objects count as one) respected.

## Open questions

- none (user confirmed handling of `number_of_people` below 1 and above 99).
