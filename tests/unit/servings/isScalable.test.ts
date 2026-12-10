import { describe, expect, it } from "vitest"
import { isScalable } from "../../../src/servings/isScalable"

function recipeServing(numberOfPeople: number | null) {
  return { number_of_people: numberOfPeople }
}

describe("isScalable", () => {
  it("is true for one or more servings", () => {
    expect(isScalable(recipeServing(1))).toBe(true)
    expect(isScalable(recipeServing(4))).toBe(true)
  })

  it("is false for zero or missing servings", () => {
    expect(isScalable(recipeServing(0))).toBe(false)
    expect(isScalable(recipeServing(null))).toBe(false)
  })
})
