import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { RecipeDetail } from "../../../src/components/RecipeDetail"
import { makeRecipe } from "../support/fixtures"

describe("RecipeDetail", () => {
  it("shows the title", () => {
    render(<RecipeDetail recipe={makeRecipe({ title: "Pancakes" })} />)

    expect(screen.getByRole("heading", { level: 2, name: "Pancakes" })).toBeInTheDocument()
  })

  it("lists ingredients with quantity, unit and name, skipping empty parts", () => {
    const ingredients = [
      { quantity: 200, unit: "g", name: "flour" },
      { quantity: 2, unit: "", name: "eggs" },
      { quantity: null, unit: "", name: "salt" },
    ]
    render(<RecipeDetail recipe={makeRecipe({ ingredients })} />)

    const items = screen.getAllByRole("listitem").map((item) => item.textContent)
    expect(items).toEqual(["200 g flour", "2 eggs", "salt"])
  })

  it("omits the ingredients section when there are none", () => {
    render(<RecipeDetail recipe={makeRecipe({ ingredients: [] })} />)

    expect(screen.queryByRole("heading", { name: "Ingredients" })).not.toBeInTheDocument()
  })

  it("renders the preparation as HTML", () => {
    const preparation = "<p>Mix <b>well</b>.</p><ol><li>Fry</li></ol>"
    render(<RecipeDetail recipe={makeRecipe({ preparation })} />)

    expect(screen.getByRole("heading", { name: "Preparation" })).toBeInTheDocument()
    expect(screen.getByText("well").tagName).toBe("B")
    expect(screen.getByRole("listitem")).toHaveTextContent("Fry")
  })

  it("omits the preparation section when empty", () => {
    render(<RecipeDetail recipe={makeRecipe({ preparation: "" })} />)

    expect(screen.queryByRole("heading", { name: "Preparation" })).not.toBeInTheDocument()
  })
})

describe("RecipeDetail meta", () => {
  it("shows servings, preparation and cooking time", () => {
    const recipe = makeRecipe({ number_of_people: 4, preparation_time: 15, cooking_time: 90 })
    render(<RecipeDetail recipe={recipe} />)

    expect(screen.getByRole("spinbutton", { name: "Servings" })).toHaveValue(4)
    expect(screen.getByText("Preparation").nextSibling).toHaveTextContent("15 min")
    expect(screen.getByText("Cooking").nextSibling).toHaveTextContent("1 h 30 min")
  })

  it("formats whole hours without minutes", () => {
    render(<RecipeDetail recipe={makeRecipe({ cooking_time: 120 })} />)

    expect(screen.getByText("Cooking").nextSibling).toHaveTextContent(/^2 h$/)
  })

  it("shows a zero value but hides missing ones", () => {
    render(<RecipeDetail recipe={makeRecipe({ preparation_time: 0 })} />)

    expect(screen.getByText("Preparation").nextSibling).toHaveTextContent("0 min")
    expect(screen.queryByText("Serves")).not.toBeInTheDocument()
    expect(screen.queryByText("Cooking")).not.toBeInTheDocument()
  })

  it("renders no meta list when nothing is set", () => {
    render(<RecipeDetail recipe={makeRecipe()} />)

    expect(screen.queryByText("Serves")).not.toBeInTheDocument()
    expect(screen.queryByText("Cooking")).not.toBeInTheDocument()
  })
})

describe("RecipeDetail meta durations", () => {
  it("formats minutes below an hour and hours with minutes", () => {
    render(<RecipeDetail recipe={makeRecipe({ preparation_time: 45, cooking_time: 90 })} />)

    expect(screen.getByText("Preparation").nextSibling).toHaveTextContent(/^45 min$/)
    expect(screen.getByText("Cooking").nextSibling).toHaveTextContent(/^1 h 30 min$/)
  })
})

describe("RecipeDetail servings", () => {
  const ingredients = [
    { quantity: 250, unit: "g", name: "flour" },
    { quantity: 2, unit: "", name: "eggs" },
    { quantity: null, unit: "", name: "salt" },
  ]

  function listedIngredients() {
    return screen.getAllByRole("listitem").map((item) => item.textContent)
  }

  it("keeps quantities exact at the default servings", () => {
    const precise = [{ quantity: 0.333, unit: "l", name: "milk" }]
    render(<RecipeDetail recipe={makeRecipe({ number_of_people: 4, ingredients: precise })} />)

    expect(listedIngredients()).toEqual(["0.333 l milk"])
  })

  it("scales quantities when increasing servings with the button", () => {
    render(<RecipeDetail recipe={makeRecipe({ number_of_people: 4, ingredients })} />)

    fireEvent.click(screen.getByRole("button", { name: "Increase servings" }))

    expect(listedIngredients()).toEqual(["312.5 g flour", "2.5 eggs", "salt"])
  })

  it("scales quantities when typing servings", () => {
    render(<RecipeDetail recipe={makeRecipe({ number_of_people: 4, ingredients })} />)

    const input = screen.getByRole("spinbutton", { name: "Servings" })
    fireEvent.change(input, { target: { value: "7" } })

    expect(listedIngredients()).toEqual(["437.5 g flour", "3.5 eggs", "salt"])
  })

  it("leaves the list unchanged for invalid typed input", () => {
    render(<RecipeDetail recipe={makeRecipe({ number_of_people: 4, ingredients })} />)

    const input = screen.getByRole("spinbutton", { name: "Servings" })
    fireEvent.change(input, { target: { value: "0" } })

    expect(listedIngredients()).toEqual(["250 g flour", "2 eggs", "salt"])
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument()
  })

  it.each([null, 0])("shows no control for number_of_people %s", (numberOfPeople) => {
    render(<RecipeDetail recipe={makeRecipe({ number_of_people: numberOfPeople, ingredients })} />)

    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument()
    expect(listedIngredients()).toEqual(["250 g flour", "2 eggs", "salt"])
  })

  it("starts at number_of_people above 99 with quantities as delivered", () => {
    render(<RecipeDetail recipe={makeRecipe({ number_of_people: 120, ingredients })} />)

    expect(screen.getByRole("spinbutton", { name: "Servings" })).toHaveValue(120)
    expect(listedIngredients()).toEqual(["250 g flour", "2 eggs", "salt"])
  })
})

describe("RecipeDetail pictures", () => {
  const main_picture = {
    thumbnail_url: "/media/images/pancakes.fill-240x180.png",
    large_url: "/media/images/pancakes.max-1440x1440.png",
    alt: "A stack of pancakes",
  }

  it("shows a lazy main picture directly below the title", () => {
    render(<RecipeDetail recipe={makeRecipe({ main_picture })} />)

    const image = screen.getByRole("img", { name: "A stack of pancakes" })
    expect(image).toHaveAttribute("src", main_picture.large_url)
    expect(image).toHaveAttribute("loading", "lazy")
    expect(screen.getByRole("heading", { level: 2 }).nextElementSibling).toBe(image)
  })

  it("renders no image or gallery for a null main picture and an empty gallery", () => {
    render(<RecipeDetail recipe={makeRecipe({ main_picture: null, gallery: [] })} />)

    expect(screen.queryByRole("img")).not.toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Gallery" })).not.toBeInTheDocument()
  })

  it("renders without errors when the picture keys are missing", () => {
    render(<RecipeDetail recipe={makeRecipe()} />)

    expect(screen.queryByRole("img")).not.toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Gallery" })).not.toBeInTheDocument()
  })

  it("shows the gallery after the preparation", () => {
    const gallery = [{ large_url: "/media/images/a.png", alt: "Step A", caption: "" }]
    render(<RecipeDetail recipe={makeRecipe({ preparation: "<p>Mix</p>", gallery })} />)

    const preparation = screen.getByRole("heading", { name: "Preparation" }).closest("section")
    expect(preparation?.nextElementSibling).toBe(
      screen.getByRole("heading", { name: "Gallery" }).closest("section"),
    )
  })
})

describe("RecipeDetail steps", () => {
  const steps = [
    {
      text: "<p>Mix <b>well</b>.</p>",
      pictures: [{ large_url: "/media/images/a.png", alt: "Batter", caption: "Rest it" }],
    },
    { text: "<p>Fry.</p>", pictures: [] },
  ]

  it("renders an ordered list with each step's HTML and then its pictures", () => {
    render(<RecipeDetail recipe={makeRecipe({ steps })} />)

    expect(screen.getByRole("heading", { name: "Preparation" })).toBeInTheDocument()
    const items = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(items).toHaveLength(2)
    expect(screen.getByText("well").tagName).toBe("B")
    expect(items[0].querySelector("div + .step-pictures img")).toHaveAttribute("alt", "Batter")
    expect(items[0]).toHaveTextContent("Rest it")
    expect(items[1].querySelector("img")).toBeNull()
  })

  it("shows no Gallery section and ignores the legacy fields", () => {
    const gallery = [{ large_url: "/media/images/g.png", alt: "Old", caption: "" }]
    render(<RecipeDetail recipe={makeRecipe({ steps, preparation: "<p>Old</p>", gallery })} />)

    expect(screen.queryByRole("heading", { name: "Gallery" })).not.toBeInTheDocument()
    expect(screen.queryByText("Old")).not.toBeInTheDocument()
  })

  it("omits the preparation section for empty steps", () => {
    render(<RecipeDetail recipe={makeRecipe({ steps: [], preparation: "<p>Old</p>" })} />)

    expect(screen.queryByRole("heading", { name: "Preparation" })).not.toBeInTheDocument()
  })
})
