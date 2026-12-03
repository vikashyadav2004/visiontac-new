import type { Any } from '@/lib/content'

export const bgUrl = (src?: string | null) => (src ? `url("${src}")` : undefined)

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

export type SectionAttrs = { id?: string; class?: string; style?: string }

/**
 * Turns a block's "Section design" settings into id / class / style
 * attributes. Every block renders its root element with these, so editors
 * can recolour, re-space or anchor any section without touching code.
 * Ported from src/blocks/Section.tsx's `sectionProps`.
 */
export function sectionProps(settings: Any, base: { className?: string; id?: string; style?: Record<string, string> } = {}): SectionAttrs {
  const s = settings ?? {}
  const cls = [base.className]
  const style: Record<string, string> = { ...(base.style ?? {}) }

  switch (s.background) {
    case 'page':
      cls.push('bg-page')
      break
    case 'white':
      cls.push('bg-white')
      break
    case 'tint':
      cls.push('bg-tint')
      break
    case 'dark':
      cls.push('bg-dark', 'on-dark')
      break
    case 'custom':
      if (HEX.test(s.customColor ?? '')) {
        cls.push('bg-custom')
        style['--sec-bg'] = s.customColor
        if (s.textColor === 'light') cls.push('on-dark')
      }
      break
  }

  if (s.spacing && s.spacing !== 'default') {
    cls.push(`pad-${s.spacing}`)
    delete style.paddingTop
  }

  return {
    id: (s.anchor || base.id || undefined)?.replace(/^#/, ''),
    class: cls.filter(Boolean).join(' ') || undefined,
    style: Object.keys(style).length ? styleToString(style) : undefined,
  }
}

export function styleToString(style: Record<string, string | number | undefined>): string {
  return Object.entries(style)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k.startsWith('--') ? k : kebab(k)}:${v}`)
    .join(';')
}

function kebab(k: string) {
  return k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
}
