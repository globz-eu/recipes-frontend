import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ServingsControl } from "../../../src/components/ServingsControl"

function renderControl(servings: number) {
  const onChange = vi.fn()
  render(<ServingsControl servings={servings} onChange={onChange} />)
  return { onChange, input: screen.getByRole("spinbutton", { name: "Servings" }) }
}

describe("ServingsControl buttons", () => {
  it("increases and decreases by one", () => {
    const { onChange } = renderControl(4)

    fireEvent.click(screen.getByRole("button", { name: "Increase servings" }))
    fireEvent.click(screen.getByRole("button", { name: "Decrease servings" }))

    expect(onChange.mock.calls).toEqual([[5], [3]])
  })

  it("disables decrease at 1", () => {
    renderControl(1)

    expect(screen.getByRole("button", { name: "Decrease servings" })).toBeDisabled()
  })

  it("disables increase at 99", () => {
    renderControl(99)

    expect(screen.getByRole("button", { name: "Increase servings" })).toBeDisabled()
  })
})

describe("ServingsControl typing", () => {
  it("reports a valid number", () => {
    const { onChange, input } = renderControl(4)

    fireEvent.change(input, { target: { value: "7" } })

    expect(onChange).toHaveBeenCalledExactlyOnceWith(7)
  })

  it.each(["", "0", "2.5", "100"])("ignores %j and keeps it as draft", (text) => {
    const { onChange, input } = renderControl(4)

    fireEvent.change(input, { target: { value: text } })

    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue(text === "" ? null : Number(text))
  })

  it("resets the draft on blur", () => {
    const { input } = renderControl(4)
    fireEvent.change(input, { target: { value: "100" } })

    fireEvent.blur(input)

    expect(input).toHaveValue(4)
  })
})

describe("ServingsControl above the maximum", () => {
  it("shows the value, steps down to 99 and disables increase", () => {
    const { onChange, input } = renderControl(120)

    fireEvent.click(screen.getByRole("button", { name: "Decrease servings" }))

    expect(input).toHaveValue(120)
    expect(onChange).toHaveBeenCalledExactlyOnceWith(99)
    expect(screen.getByRole("button", { name: "Increase servings" })).toBeDisabled()
  })
})
