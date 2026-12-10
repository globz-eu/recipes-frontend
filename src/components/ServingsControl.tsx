import { useState } from "react"
import { MAX_SERVINGS, MIN_SERVINGS, parseServings } from "../servings/parseServings"

interface ServingsControlProps {
  servings: number
  onChange: (servings: number) => void
}

export function ServingsControl({ servings, onChange }: ServingsControlProps) {
  const [draft, setDraft] = useState<string | null>(null)

  function changeTo(nextServings: number) {
    setDraft(null)
    onChange(nextServings)
  }

  function handleInput(text: string) {
    setDraft(text)
    const parsed = parseServings(text)
    if (parsed !== null) onChange(parsed)
  }

  return (
    <span className="servings-control">
      <button
        type="button"
        aria-label="Decrease servings"
        disabled={servings <= MIN_SERVINGS}
        onClick={() => changeTo(Math.min(servings - 1, MAX_SERVINGS))}
      >
        −
      </button>
      <input
        type="number"
        aria-label="Servings"
        value={draft ?? servings}
        onChange={(event) => handleInput(event.target.value)}
        onBlur={() => setDraft(null)}
      />
      <button
        type="button"
        aria-label="Increase servings"
        disabled={servings >= MAX_SERVINGS}
        onClick={() => changeTo(servings + 1)}
      >
        +
      </button>
    </span>
  )
}
