import { describe, expect, it } from "vitest"
import { parseServings } from "../../../src/servings/parseServings"

describe("parseServings", () => {
  it.each([
    ["7", 7],
    ["1", 1],
    ["99", 99],
  ])("accepts %j", (text, expected) => {
    expect(parseServings(text)).toBe(expected)
  })

  it.each(["", "0", "-3", "2.5", "100", "abc", "1e1"])("rejects %j", (text) => {
    expect(parseServings(text)).toBeNull()
  })
})
