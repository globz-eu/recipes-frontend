import type { StepPicture } from "../api/recipes"

export function StepPictures({ pictures }: { pictures: StepPicture[] }) {
  if (pictures.length === 0) return null

  return (
    <div className="step-pictures">
      {pictures.map((picture, index) => (
        <figure key={index}>
          <img src={picture.large_url} alt={picture.alt} loading="lazy" />
          {picture.caption && <figcaption>{picture.caption}</figcaption>}
        </figure>
      ))}
    </div>
  )
}
