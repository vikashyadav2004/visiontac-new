import { defineConfig } from 'astro/config'
import node from '@astrojs/node'

// Server output: the middleware (language routing), the /api/enquiry endpoint
// and the live Home / About Us / Contact Us pages all need a request-time
// server, not a purely static export.
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  server: { port: 3000 },
  trailingSlash: 'ignore',
})
