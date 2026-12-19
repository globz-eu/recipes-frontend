import { expect, test } from "./mock-cms"

const isLoaded = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0

test("loads the thumbnail, the main picture and the gallery of a recipe", async ({ page }) => {
  await page.goto("")
  const thumbnail = page.getByRole("img", { name: "A stack of pancakes" })
  await expect(thumbnail).toHaveAttribute("src", /fill-240x180/)
  await expect.poll(() => thumbnail.evaluate(isLoaded)).toBe(true)

  await page.getByRole("link", { name: "Pancakes" }).click()
  const mainPicture = page.locator("img.recipe-main-picture")
  await expect(mainPicture).toHaveAttribute("alt", "A stack of pancakes")
  await expect.poll(() => mainPicture.evaluate(isLoaded)).toBe(true)

  await expect(page.getByRole("heading", { name: "Gallery" })).toBeVisible()
  const galleryPictures = page.locator(".recipe-gallery img")
  await expect(galleryPictures).toHaveCount(2)
  for (const picture of await galleryPictures.all()) {
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate(isLoaded)).toBe(true)
  }
  await expect(page.locator("figcaption")).toHaveText(["Rest the batter"])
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
