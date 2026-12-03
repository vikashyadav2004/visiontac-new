/**
 * Quote badge count + mobile menu toggle. Ported from the behaviour in
 * src/components/HeaderClient.tsx (React state) as plain DOM code.
 */
import { onQuoteChange, readQuote } from '@/lib/quote'

function syncBadge() {
  const n = readQuote().reduce((s, i) => s + i.qty, 0)
  const badge = document.getElementById('quote-badge')
  const count = document.getElementById('quote-badge-n')
  if (!badge || !count) return
  if (n) {
    count.textContent = String(n)
    count.hidden = false
  } else {
    count.hidden = true
  }
  const label = badge.getAttribute('aria-label')?.replace(/\s*\(\d+\)$/, '') ?? ''
  badge.setAttribute('aria-label', n ? `${label} (${n})` : label)
}
onQuoteChange(syncBadge)
syncBadge()

const burger = document.getElementById('nav-burger')
const menu = document.getElementById('mm')
if (burger && menu) {
  const label = burger.getAttribute('aria-label') ?? ''
  const closeLabel = menu.dataset.closeLabel || label
  const setOpen = (open: boolean) => {
    document.documentElement.classList.toggle('menu-open', open)
    menu.classList.toggle('is-open', open)
    burger.setAttribute('aria-expanded', String(open))
    burger.setAttribute('aria-label', open ? closeLabel : label)
  }
  burger.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')))
  menu.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false)
  })
}
