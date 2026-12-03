/**
 * Hydrates every "add to quote" button on the page (the compact icon button
 * on product cards, and the full button on a product's own page). Ported
 * from src/components/QuoteButton.tsx, as plain DOM code instead of a React
 * island, since the only state is "is this product already in the quote
 * list" read from localStorage.
 */
import { addToQuote, onQuoteChange, readQuote } from '@/lib/quote'

const PLUS = '<path d="M12 5v14M5 12h14"></path>'
const CHECK = '<path d="M5 12l5 5 9-10"></path>'

function sync() {
  const inQuote = new Set(readQuote().map((i) => i.slug))
  document.querySelectorAll<HTMLButtonElement>('[data-quote-btn]').forEach((btn) => {
    const slug = btn.dataset.slug ?? ''
    const on = inQuote.has(slug)
    const label = on ? btn.dataset.addedLabel : btn.dataset.label
    btn.classList.toggle('is-on', on)
    if (label) {
      if (btn.dataset.compact === 'true') {
        btn.setAttribute('aria-label', label)
        btn.setAttribute('title', label)
        const svg = btn.querySelector('svg')
        if (svg) svg.innerHTML = on ? CHECK : PLUS
      } else {
        btn.textContent = label
      }
    }
  })
}

function onClick(e: Event) {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-quote-btn]')
  if (!btn) return
  addToQuote({ slug: btn.dataset.slug ?? '', name: btn.dataset.name ?? '', image: btn.dataset.image || undefined })
}

document.addEventListener('click', onClick)
onQuoteChange(sync)
sync()
