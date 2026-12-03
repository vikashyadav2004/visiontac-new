/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    lang?: 'en' | 'fr'
  }
}

interface ImportMetaEnv {
  readonly WP_API_BASE_URL?: string
  readonly FORM_WEBHOOK_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
