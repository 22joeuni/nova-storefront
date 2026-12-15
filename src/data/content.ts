/**
 * Editable site copy. Every string here is also a row in the `site_content`
 * table, so the seller can change it from /admin without touching the build.
 * The values below are the bundled fallback: they are what the site shows when
 * it has no database connection (the offline app, or a failed fetch).
 */

export type SiteContent = {
  announcement_desktop: string
  announcement_mobile: string
  hero_eyebrow: string
  hero_headline: string
  hero_subhead: string
  atelier_heading: string
  atelier_paragraph: string
  atelier_paragraph_2: string
  footer_blurb: string
}

export const CONTENT_DEFAULTS: SiteContent = {
  announcement_desktop: 'Complimentary shipping over $150 · 30-day returns',
  announcement_mobile: 'Free shipping over $150',
  hero_eyebrow: 'Autumn / Winter 2026',
  hero_headline: 'Quietly built,\nworn for years.',
  hero_subhead:
    'A small collection of coats, knitwear and leather, cut from cloth that gets better with use. This is a demo storefront, built as a front-end portfolio piece.',
  atelier_heading: 'Fewer pieces, made properly, kept longer.',
  atelier_paragraph:
    'NØVA is a fictional label built for this demo, but the idea behind it is real: a storefront should get out of the way. No countdown timers, no urgency, no carousel that moves on its own. Clear categories, honest product pages, and a bag that remembers what you put in it.',
  atelier_paragraph_2:
    'The catalogue now lives in a database, and the seller edits products, prices and this copy from a built-in admin panel. The bag and wishlist stay in your browser, and checkout is still a deliberate placeholder.',
  footer_blurb:
    'Considered essentials made in small runs. A fictional label, built as a front-end portfolio demo.',
}

export type ContentField = {
  key: keyof SiteContent
  label: string
  help?: string
  multiline?: boolean
  rows?: number
  group: 'Announcement bar' | 'Home hero' | 'Atelier section' | 'Footer'
}

/** Drives the admin form, in the order a seller would read the page. */
export const CONTENT_FIELDS: ContentField[] = [
  {
    key: 'announcement_desktop',
    label: 'Announcement bar, desktop',
    help: 'The thin dark strip at the top of every page, on wide screens.',
    group: 'Announcement bar',
  },
  {
    key: 'announcement_mobile',
    label: 'Announcement bar, phone',
    help: 'The same strip on phones. Keep it short so it does not wrap.',
    group: 'Announcement bar',
  },
  {
    key: 'hero_eyebrow',
    label: 'Hero label',
    help: 'The small line above the headline.',
    group: 'Home hero',
  },
  {
    key: 'hero_headline',
    label: 'Hero headline',
    help: 'Press return to force a line break.',
    multiline: true,
    rows: 3,
    group: 'Home hero',
  },
  {
    key: 'hero_subhead',
    label: 'Hero paragraph',
    multiline: true,
    rows: 4,
    group: 'Home hero',
  },
  {
    key: 'atelier_heading',
    label: 'Atelier heading',
    multiline: true,
    rows: 2,
    group: 'Atelier section',
  },
  {
    key: 'atelier_paragraph',
    label: 'Atelier paragraph',
    multiline: true,
    rows: 5,
    group: 'Atelier section',
  },
  {
    key: 'atelier_paragraph_2',
    label: 'Atelier second paragraph',
    multiline: true,
    rows: 5,
    group: 'Atelier section',
  },
  {
    key: 'footer_blurb',
    label: 'Footer blurb',
    multiline: true,
    rows: 3,
    group: 'Footer',
  },
]

export const CONTENT_GROUPS = [
  'Announcement bar',
  'Home hero',
  'Atelier section',
  'Footer',
] as const
