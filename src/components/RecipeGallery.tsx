import type { GalleryPicture } from "../api/recipes"

export function RecipeGallery({ pictures }: { pictures: GalleryPicture[] }) {
  if (pictures.length === 0) return null

  return (
    <section className="recipe-gallery">
      <h3>Gallery</h3>
      {pictures.map((picture, index) => (
        <figure key={index}>
          <img src={picture.large_url} alt={picture.alt} loading="lazy" />
          {picture.caption && <figcaption>{picture.caption}</figcaption>}
        </figure>
      ))}
    </section>
  )
}
