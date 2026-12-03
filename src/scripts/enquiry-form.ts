/**
 * Hydrates every `.ef-wrap[data-ef]` enquiry form on the page. Ported from
 * src/components/EnquiryForm.tsx as plain DOM code: the same validation,
 * the same POST to /api/enquiry, the same success/error states.
 */
import { readQuote, writeQuote } from '@/lib/quote'

function prefillFromProduct(wrap: HTMLElement) {
  const textarea = wrap.querySelector<HTMLTextAreaElement>('textarea[name="message"]')
  if (!textarea || textarea.value) return
  const fromData = textarea.dataset.prefill
  if (fromData) {
    textarea.value = fromData
    return
  }
  const product = new URLSearchParams(window.location.search).get('product')
  if (product) textarea.value = `${product}\n`
}

function setState(wrap: HTMLElement, state: 'idle' | 'sending' | 'sent' | 'error', message?: string) {
  const form = wrap.querySelector<HTMLFormElement>('.ef-form')
  const done = wrap.querySelector<HTMLElement>('.ef-done')
  const err = wrap.querySelector<HTMLElement>('.ef-err')
  const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (!form || !done || !err || !submit) return

  if (state === 'sent') {
    form.hidden = true
    done.hidden = false
    return
  }
  form.hidden = false
  done.hidden = true
  submit.disabled = state === 'sending'
  submit.textContent = state === 'sending' ? wrap.dataset.sendingLabel || submit.textContent : submit.dataset.label || submit.textContent
  if (state === 'error' && message) {
    err.textContent = message
    err.hidden = false
  } else {
    err.hidden = true
  }
}

async function submit(wrap: HTMLElement, form: HTMLFormElement, e: Event) {
  e.preventDefault()
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (submitBtn && !submitBtn.dataset.label) submitBtn.dataset.label = submitBtn.textContent ?? ''

  const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>
  if (!data.name?.trim() || !data.email?.trim()) {
    setState(wrap, 'error', wrap.dataset.requiredMessage)
    return
  }

  setState(wrap, 'sending')
  const withQuoteItems = wrap.dataset.withQuoteItems === 'true'
  const items = withQuoteItems ? readQuote() : undefined

  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        type: wrap.dataset.type,
        product: wrap.dataset.product,
        items,
        language: wrap.dataset.lang,
        pageUrl: window.location.href,
      }),
    })
    if (!res.ok) throw new Error()
    setState(wrap, 'sent')
    form.reset()
    if (withQuoteItems) writeQuote([])
    wrap.dispatchEvent(new CustomEvent('ef-sent', { bubbles: true }))
  } catch {
    setState(wrap, 'error', wrap.dataset.errorMessage)
  }
}

document.querySelectorAll<HTMLElement>('[data-ef]').forEach((wrap) => {
  prefillFromProduct(wrap)
  const form = wrap.querySelector<HTMLFormElement>('.ef-form')
  form?.addEventListener('submit', (e) => submit(wrap, form, e))
})
