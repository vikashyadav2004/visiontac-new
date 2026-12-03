import { defineMiddleware } from 'astro:middleware'

const LOCALES = ['en', 'fr']
const DEFAULT = 'en'
const SKIP = /^\/(api|_astro)(\/|$)/

/**
 * Every page lives under a language: /en/..., /fr/...
 * A link without one (e.g. "/about" typed in the CMS) is sent to the visitor's
 * current language (remembered in a cookie), else their browser language.
 * Ported from the Next.js middleware in src/middleware.ts.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url

  // skip API routes, Astro's own assets and files with an extension (images, favicon…)
  if (SKIP.test(pathname) || /\.[a-zA-Z0-9]+$/.test(pathname)) return next()

  const first = pathname.split('/')[1]

  if (LOCALES.includes(first)) {
    context.locals.lang = first as 'en' | 'fr'
    const response = await next()
    if (context.cookies.get('lang')?.value !== first) {
      context.cookies.set('lang', first, { path: '/', maxAge: 60 * 60 * 24 * 365 })
    }
    return response
  }

  const cookie = context.cookies.get('lang')?.value
  const browser = context.request.headers.get('accept-language')?.toLowerCase().startsWith('fr') ? 'fr' : DEFAULT
  const lang = cookie && LOCALES.includes(cookie) ? cookie : browser
  const url = new URL(context.url)
  url.pathname = `/${lang}${pathname === '/' ? '' : pathname}`
  return context.redirect(url.toString(), 307)
})
