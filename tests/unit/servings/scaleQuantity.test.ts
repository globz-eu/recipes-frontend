import { describe, expect, it } from "vitest"
import { scaleQuantity } from "../../../src/servings/scaleQuantity"

describe("scaleQuantity", () => {
  it("scales proportionally", () => {
    expect(scaleQuantity(250, 4, 7)).toBe(437.5)
    expect(scaleQuantity(2, 4, 7)).toBe(3.5)
  })

  it("rounds to two decimals", () => {
    expect(scaleQuantity(200, 3, 1)).toBe(66.67)
  })

  it("drops trailing zeros", () => {
    expect(scaleQuantity(700, 4, 2)).toBe(350)
  })

  it("removes float noise", () => {
    expect(scaleQuantity(0.1, 1, 3)).toBe(0.3)
  })

  it("returns the quantity untouched at the recipe servings", () => {
    expect(scaleQuantity(0.333, 4, 4)).toBe(0.333)
  })

  it("keeps a missing quantity missing", () => {
    expect(scaleQuantity(null, 4, 7)).toBeNull()
  })
})
