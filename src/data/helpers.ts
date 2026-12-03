/**
 * Small helpers that keep the content files short and readable.
 *
 *   img('fire.jpg')                  → an image from public/images
 *   link('Contact us', '/contact')   → a button or menu link
 *   p(t('Hello '), t('world', { bold: true }))  → a paragraph of rich text
 *   h(2, 'Heading'), ul('one', 'two'), quote('…'), a(url, 'label')
 *   set('anchor', 'white')           → a section's design settings
 */

export type Img = { url: string; alternativeText: string }
export type RichText = Record<string, unknown>[]

export const img = (file: string, alt = ''): Img => ({ url: `/images/${file}`, alternativeText: alt })

export const link = (label: string, href: string) => ({ label, href })

type Marks = { bold?: boolean; italic?: boolean; underline?: boolean; code?: boolean }
export const t = (text: string, marks: Marks = {}) => ({ type: 'text', text, ...marks })
export const a = (url: string, text: string) => ({ type: 'link', url, children: [t(text)] })

type Inline = ReturnType<typeof t> | ReturnType<typeof a>
const inl = (c: Inline | string) => (typeof c === 'string' ? t(c) : c)

export const p = (...children: (Inline | string)[]) => ({ type: 'paragraph', children: children.map(inl) })
export const h = (level: 2 | 3 | 4, text: string) => ({ type: 'heading', level, children: [t(text)] })
export const ul = (...items: (Inline | string)[]) => ({
  type: 'list',
  format: 'unordered',
  children: items.map((i) => ({ type: 'list-item', children: [inl(i)] })),
})
export const ol = (...items: (Inline | string)[]) => ({ ...ul(...items), format: 'ordered' })
export const quote = (text: string) => ({ type: 'quote', children: [t(text)] })

export const set = (anchor = '', background = 'default') => ({ background, spacing: 'default', anchor, hidden: false, textColor: 'dark' })
