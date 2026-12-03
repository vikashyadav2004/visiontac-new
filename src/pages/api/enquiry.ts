/**
 * Receives the website forms (contact, quote, rental, support, product).
 * Ported from src/app/api/enquiry/route.ts. Set FORM_WEBHOOK_URL (in .env)
 * to any service that accepts a JSON POST – a Formspree form
 * (https://formspree.io/f/xxxx), a Zapier / Make webhook or your own API.
 * Without it, submissions are only printed in the server log.
 */
export const prerender = false
import type { APIRoute } from 'astro'

const TYPES = ['contact', 'quote', 'rental', 'support', 'product']

const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const date = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null)

export const POST: APIRoute = async ({ request }) => {
  const WEBHOOK = import.meta.env.FORM_WEBHOOK_URL

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }

  // honeypot: bots fill every field, people never see this one
  if (str(body.website)) return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } })

  const name = str(body.name, 120)
  const email = str(body.email, 200)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return new Response(JSON.stringify({ ok: false, error: 'name and email required' }), {
      status: 422,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const items = Array.isArray(body.items)
    ? body.items
        .slice(0, 50)
        .map((i: Record<string, unknown>) => ({ slug: str(i.slug, 120), name: str(i.name, 200), qty: Math.max(1, Math.min(999, Number(i.qty) || 1)) }))
    : undefined

  const data = {
    type: TYPES.includes(str(body.type)) ? str(body.type) : 'contact',
    name,
    email,
    company: str(body.company, 200),
    phone: str(body.phone, 60),
    message: str(body.message, 5000),
    startDate: date(body.startDate),
    endDate: date(body.endDate),
    product: str(body.product, 200),
    items,
    language: str(body.language, 10),
    pageUrl: str(body.pageUrl, 500),
  }

  if (!WEBHOOK) {
    console.info('[enquiry] FORM_WEBHOOK_URL is not set, submission not sent anywhere:\n', JSON.stringify(data, null, 2))
    return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } })
  }

  try {
    const res = await fetch(WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        ...data,
        items: data.items ? data.items.map((i) => `${i.qty} x ${i.name}`).join('\n') : undefined,
        _subject: `Website ${data.type} enquiry from ${data.name}`,
      }),
    })
    if (!res.ok) {
      console.error('[enquiry] form service said', res.status, await res.text())
      return new Response(JSON.stringify({ ok: false }), { status: 502, headers: { 'Content-Type': 'application/json' } })
    }
    return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('[enquiry] form service unreachable', e)
    return new Response(JSON.stringify({ ok: false }), { status: 502, headers: { 'Content-Type': 'application/json' } })
  }
}
