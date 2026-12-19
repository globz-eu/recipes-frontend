import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { RecipeGallery } from "../../../src/components/RecipeGallery"

const pictures = [
  { large_url: "/media/images/a.png", alt: "First", caption: "Batter" },
  { large_url: "/media/images/b.png", alt: "Second", caption: "" },
]

describe("RecipeGallery", () => {
  it("renders nothing for an empty list", () => {
    const { container } = render(<RecipeGallery pictures={[]} />)

    expect(container).toBeEmptyDOMElement()
  })

  it("shows a figure with a lazy image per picture, in order", () => {
    render(<RecipeGallery pictures={pictures} />)

    expect(screen.getByRole("heading", { name: "Gallery" })).toBeInTheDocument()
    const images = screen.getAllByRole("img")
    expect(images.map((image) => image.getAttribute("src"))).toEqual([
      "/media/images/a.png",
      "/media/images/b.png",
    ])
    expect(images.map((image) => image.getAttribute("alt"))).toEqual(["First", "Second"])
    images.forEach((image) => expect(image).toHaveAttribute("loading", "lazy"))
    expect(screen.getAllByRole("figure")).toHaveLength(2)
  })

  it("shows a caption only when it is not empty", () => {
    render(<RecipeGallery pictures={pictures} />)

    expect(screen.getAllByRole("figure")[0]).toHaveTextContent("Batter")
    expect(screen.getAllByRole("figure")[1].querySelector("figcaption")).toBeNull()
    expect(document.querySelectorAll("figcaption")).toHaveLength(1)
  })
})
