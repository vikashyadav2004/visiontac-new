/**
 * Hydrates the #quote-list widget: reads the localStorage quote cart, builds
 * the rows, and keeps them in sync on change. Ported from
 * src/components/QuoteList.tsx's client state (items/sent) as plain DOM code.
 */
import { onQuoteChange, readQuote, writeQuote, type QuoteItem } from '@/lib/quote'

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

document.querySelectorAll<HTMLElement>('#quote-list').forEach((root) => {
  const rowsEl = root.querySelector<HTMLElement>('[data-ql-rows]')
  const emptyEl = root.querySelector<HTMLElement>('[data-ql-empty]')
  const moreEl = root.querySelector<HTMLElement>('[data-ql-more]')
  const formEl = root.querySelector<HTMLElement>('[data-ql-form]')
  if (!rowsEl || !emptyEl || !moreEl || !formEl) return

  const lang = root.dataset.lang || document.documentElement.lang.slice(0, 2)
  const qtyLabel = root.dataset.quantityLabel || 'Qty'
  const removeLabel = root.dataset.removeLabel || 'Remove'
  let sent = false

  const update = (slug: string, qty: number) => writeQuote(readQuote().map((i) => (i.slug === slug ? { ...i, qty: Math.max(1, qty) } : i)))
  const remove = (slug: string) => writeQuote(readQuote().filter((i) => i.slug !== slug))

  function render() {
    const items = readQuote()
    root.hidden = false

    emptyEl!.hidden = !(items.length === 0 && !sent)
    moreEl!.hidden = items.length === 0
    formEl!.hidden = !(items.length > 0 || sent)

    rowsEl!.innerHTML = items
      .map(
        (it: QuoteItem) => `
      <div class="ql-row" data-slug="${escapeHtml(it.slug)}">
        <div class="ql-img">${it.image ? `<img src="${escapeHtml(it.image)}" alt="" />` : ''}</div>
        <a class="ql-name" href="/${lang}/product/${encodeURIComponent(it.slug)}">${escapeHtml(it.name)}</a>
        <div class="ql-qty">
          <span>${escapeHtml(qtyLabel)}</span>
          <button type="button" data-ql-dec aria-label="−">−</button>
          <input type="number" min="1" value="${it.qty}" data-ql-qty aria-label="${escapeHtml(qtyLabel)}" />
          <button type="button" data-ql-inc aria-label="+">+</button>
        </div>
        <button type="button" class="ql-rm" data-ql-remove>${escapeHtml(removeLabel)}</button>
      </div>`,
      )
      .join('')

    rowsEl!.querySelectorAll<HTMLElement>('.ql-row').forEach((row) => {
      const slug = row.dataset.slug
      if (!slug) return
      const input = row.querySelector<HTMLInputElement>('[data-ql-qty]')
      const current = () => Number(input?.value) || 1
      row.querySelector('[data-ql-dec]')?.addEventListener('click', () => update(slug, current() - 1))
      row.querySelector('[data-ql-inc]')?.addEventListener('click', () => update(slug, current() + 1))
      input?.addEventListener('change', () => update(slug, current()))
      row.querySelector('[data-ql-remove]')?.addEventListener('click', () => remove(slug))
    })
  }

  root.addEventListener('ef-sent', () => {
    sent = true
    render()
  })

  render()
  onQuoteChange(render)
})
