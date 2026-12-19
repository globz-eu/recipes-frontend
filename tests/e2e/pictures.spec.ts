import { legacyPancakes } from "./fixtures"
import { expect, test } from "./mock-cms"

const isLoaded = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0

test("loads the thumbnail, the main picture and the step pictures of a recipe", async ({
  page,
}) => {
  await page.goto("")
  const thumbnail = page.getByRole("img", { name: "A stack of pancakes" })
  await expect(thumbnail).toHaveAttribute("src", /fill-240x180/)
  await expect.poll(() => thumbnail.evaluate(isLoaded)).toBe(true)

  await page.getByRole("link", { name: "Pancakes" }).click()
  const mainPicture = page.locator("img.recipe-main-picture")
  await expect(mainPicture).toHaveAttribute("alt", "A stack of pancakes")
  await expect.poll(() => mainPicture.evaluate(isLoaded)).toBe(true)

  await expect(page.getByRole("heading", { name: "Gallery" })).toHaveCount(0)
  const steps = page.locator(".preparation-steps > li")
  await expect(steps).toHaveCount(2)
  const stepPictures = page.locator(".step-pictures img")
  await expect(stepPictures).toHaveCount(2)
  for (const picture of await stepPictures.all()) {
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate(isLoaded)).toBe(true)
  }
  await expect(steps.nth(0).locator("figcaption")).toHaveText("Rest the batter")
  await expect(steps.nth(1).locator("figcaption")).toHaveCount(0)
})

test("shows the preparation and gallery of a recipe without steps", async ({ page }) => {
  await page.route(
    (url) => url.pathname === "/api/recipes/",
    (route) =>
      route.fulfill({ json: { locales: { en: [legacyPancakes], de: [], fr: [], nl: [] } } }),
  )
  await page.goto("#recipe-en-legacy-pancakes")
  await expect(page.getByRole("heading", { name: "Preparation" })).toBeVisible()
  await expect(page.locator(".recipe-detail strong")).toHaveText("fry")
  await expect(page.locator(".preparation-steps")).toHaveCount(0)
  await expect(page.getByRole("heading", { name: "Gallery" })).toBeVisible()
  await expect(page.locator(".recipe-gallery img")).toHaveCount(1)
})

for (const [shape, language, title] of [
  ["without picture keys", "FR", "Ratatouille"],
  ["with empty pictures", "DE", "Pfannkuchen"],
]) {
  test(`shows no image or gallery for a recipe ${shape}`, async ({ page }) => {
    await page.goto("")
    await page.getByRole("button", { name: language }).click()
    await page.getByRole("link", { name: title }).click()
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(title)
    await expect(page.locator("img")).toHaveCount(0)
    await expect(page.getByRole("heading", { name: "Gallery" })).toHaveCount(0)
  })
}
