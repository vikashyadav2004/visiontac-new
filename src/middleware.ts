import { defineMiddleware } from 'astro:middleware'

const LOCALES = ['en', 'fr']
const DEFAULT = 'en'
const SKIP = /^\/(api|_astro|_vercel|_render|_isr)(\/|$)/

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url

  // Skip API routes, Astro/Vercel internal render paths, and static files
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

  // Always default to /en when no locale prefix is in the URL
  const targetPath = `/${DEFAULT}${pathname === '/' ? '' : pathname}`
  return context.redirect(targetPath, 307)
})