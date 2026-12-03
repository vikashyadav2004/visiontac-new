/** Hydrates the product image gallery thumbnails. Ported from src/components/ProductGallery.tsx. */
document.querySelectorAll<HTMLElement>('[data-gallery]').forEach((gallery) => {
  const stage = gallery.querySelector<HTMLImageElement>('[data-gallery-stage]')
  const thumbs = Array.from(gallery.querySelectorAll<HTMLButtonElement>('[data-gallery-thumb]'))
  if (!stage) return
  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      stage.src = thumb.dataset.src ?? stage.src
      stage.alt = thumb.dataset.alt ?? stage.alt
      thumbs.forEach((t) => {
        t.classList.toggle('on', t === thumb)
        t.setAttribute('aria-selected', String(t === thumb))
      })
    })
  })
})
