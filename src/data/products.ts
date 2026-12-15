export const CATEGORIES = [
  'Outerwear',
  'Knitwear',
  'Shirting',
  'Trousers',
  'Accessories',
] as const

export type Category = (typeof CATEGORIES)[number]

export type ColorOption = {
  name: string
  hex: string
}

export type Product = {
  id: string
  slug: string
  name: string
  category: Category
  price: number
  compareAtPrice?: number
  colors: ColorOption[]
  sizes: string[]
  rating: number
  reviewCount: number
  /** Relative merchandising weight, used by the default "Featured" sort. */
  popularity: number
  /** Units on hand. Zero means sold out. */
  stock: number
  /** ISO date, used by the "Newest" sort. */
  releasedAt: string
  featured?: boolean
  badge?: 'New' | 'Limited' | 'Last pieces'
  images: string[]
  summary: string
  description: string
  details: string[]
  materials: string
  care: string
}

const APPAREL = ['XS', 'S', 'M', 'L', 'XL']
const WAIST = ['28', '30', '32', '34', '36']
const ONE = ['One size']

export const products: Product[] = [
  {
    id: 'p-alto-coat',
    slug: 'alto-wool-coat',
    name: 'Alto Wool Coat',
    category: 'Outerwear',
    price: 480,
    colors: [
      { name: 'Camel', hex: '#b08d5b' },
      { name: 'Charcoal', hex: '#3a3a38' },
      { name: 'Ivory', hex: '#e8e2d6' },
    ],
    sizes: APPAREL,
    rating: 4.8,
    reviewCount: 126,
    popularity: 98,
    stock: 12,
    releasedAt: '2026-09-02',
    featured: true,
    images: ['/img/alto-coat-1.jpg', '/img/alto-coat-2.jpg', '/img/alto-coat-3.jpg'],
    summary: 'A double-faced wool coat cut long and clean, with a soft shoulder and no visible closures.',
    description:
      'The Alto is the piece the rest of the collection is built around. Double-faced Italian wool gives it weight without lining, so it falls straight from the shoulder and softens with wear. The collar sits low, the pockets are set into the seam, and there is nothing on the surface to distract from the line.',
    details: [
      'Relaxed straight fit, mid-calf length',
      'Concealed seam pockets and a single back vent',
      'Unlined double-faced construction, hand-finished edges',
      'Model is 178 cm and wears a size S',
    ],
    materials: '80% virgin wool, 20% cashmere. Woven in Biella, Italy.',
    care: 'Dry clean only. Brush after wear and rest on a broad hanger between outings.',
  },
  {
    id: 'p-ridge-overshirt',
    slug: 'ridge-overshirt',
    name: 'Ridge Overshirt',
    category: 'Outerwear',
    price: 210,
    colors: [
      { name: 'Stone', hex: '#a79e8d' },
      { name: 'Navy', hex: '#2c3444' },
    ],
    sizes: APPAREL,
    rating: 4.6,
    reviewCount: 88,
    popularity: 84,
    stock: 9,
    releasedAt: '2026-08-18',
    images: ['/img/ridge-overshirt-1.jpg', '/img/ridge-overshirt-2.jpg'],
    summary: 'A brushed cotton overshirt that works as a light jacket for most of the year.',
    description:
      'Cut boxy through the body with a shirt collar and a two-way zip, the Ridge is the layer you reach for when a coat is too much. The cotton is brushed on the inside only, so the outside keeps a dry, matte hand.',
    details: [
      'Boxy fit with a straight hem',
      'Two-way metal zip and two chest pockets',
      'Brushed inside, flat outside',
      'Model is 186 cm and wears a size M',
    ],
    materials: '100% organic cotton, 320 gsm. Woven in Portugal.',
    care: 'Machine wash cold, inside out. Hang to dry.',
  },
  {
    id: 'p-fjord-parka',
    slug: 'fjord-parka',
    name: 'Fjord Parka',
    category: 'Outerwear',
    price: 620,
    badge: 'New',
    colors: [
      { name: 'Forest', hex: '#2e3a31' },
      { name: 'Black', hex: '#17171a' },
    ],
    sizes: APPAREL,
    rating: 4.9,
    reviewCount: 54,
    popularity: 91,
    stock: 18,
    releasedAt: '2026-11-20',
    featured: true,
    images: ['/img/fjord-parka-1.jpg', '/img/fjord-parka-2.jpg', '/img/fjord-parka-3.jpg'],
    summary: 'A weatherproof parka with a deep hood, built for a winter that actually arrives.',
    description:
      'The Fjord is the warmest thing we make. A matte, wind-resistant shell sits over a recycled fill that holds its loft in damp cold, and the hood is cut deep enough to close around the face. Everything is sealed at the seams.',
    details: [
      'Regular fit with room for a mid-layer',
      'Fully taped seams, storm flap over a two-way zip',
      'Recycled synthetic fill, 180 gsm body',
      'Four pockets, two of them fleece-lined',
    ],
    materials: 'Recycled polyester shell with a PFC-free water-repellent finish. Fill: 100% recycled polyester.',
    care: 'Machine wash cold on a gentle cycle with technical detergent. Tumble dry low to restore loft.',
  },
  {
    id: 'p-halden-crew',
    slug: 'halden-merino-crew',
    name: 'Halden Merino Crew',
    category: 'Knitwear',
    price: 165,
    colors: [
      { name: 'Grey melange', hex: '#a8a6a0' },
      { name: 'Oat', hex: '#d9cfbc' },
      { name: 'Charcoal', hex: '#3e3c39' },
    ],
    sizes: APPAREL,
    rating: 4.7,
    reviewCount: 210,
    popularity: 95,
    stock: 30,
    releasedAt: '2026-07-11',
    featured: true,
    images: ['/img/halden-crew-1.jpg', '/img/halden-crew-2.jpg', '/img/halden-crew-3.jpg'],
    summary: 'A fine-gauge merino crew that layers under a coat without adding bulk.',
    description:
      'Knitted in a small mill from extra-fine merino, the Halden is light enough for a shirt collar underneath and warm enough to wear on its own. The rib at the cuff and hem is deliberately narrow so it stays close to the wrist.',
    details: [
      'Regular fit, straight through the body',
      '14-gauge extra-fine merino',
      'Fully fashioned shoulders, linked cuffs and hem',
      'Model is 178 cm and wears a size S',
    ],
    materials: '100% extra-fine merino wool, mulesing-free. Knitted in Italy.',
    care: 'Hand wash cold or wool cycle. Dry flat, away from direct heat.',
  },
  {
    id: 'p-tovo-cardigan',
    slug: 'tovo-rib-cardigan',
    name: 'Tovo Rib Cardigan',
    category: 'Knitwear',
    price: 190,
    colors: [
      { name: 'Sand', hex: '#c9b79c' },
      { name: 'Ivory', hex: '#ede7da' },
    ],
    sizes: APPAREL,
    rating: 4.5,
    reviewCount: 72,
    popularity: 76,
    stock: 14,
    releasedAt: '2026-10-05',
    images: ['/img/tovo-cardigan-2.jpg', '/img/tovo-cardigan-3.jpg'],
    summary: 'A deep-ribbed cardigan with horn buttons and a relaxed, dropped shoulder.',
    description:
      'The Tovo is knit in a heavy rib that gives it structure without stiffness. It closes with corozo buttons, sits just below the hip, and reads as a jacket when it is worn open over a tee.',
    details: [
      'Relaxed fit with a dropped shoulder',
      '7-gauge wool-cashmere rib',
      'Corozo buttons, patch pockets',
      'Model is 175 cm and wears a size S',
    ],
    materials: '90% lambswool, 10% cashmere. Knitted in Scotland.',
    care: 'Hand wash cold. Dry flat. De-pill gently with a comb if needed.',
  },
  {
    id: 'p-nord-shirt',
    slug: 'nord-poplin-shirt',
    name: 'Nord Poplin Shirt',
    category: 'Shirting',
    price: 140,
    colors: [
      { name: 'White', hex: '#f4f1ea' },
      { name: 'Sky', hex: '#c6d2d9' },
    ],
    sizes: APPAREL,
    rating: 4.6,
    reviewCount: 164,
    popularity: 88,
    stock: 22,
    releasedAt: '2026-06-24',
    images: ['/img/nord-shirt-1.jpg', '/img/nord-shirt-2.jpg'],
    summary: 'A crisp cotton poplin shirt with a soft collar and a clean, unfussy placket.',
    description:
      'A shirt that behaves: long-staple cotton poplin, a collar that holds its shape without fusing, and a hem cut long enough to stay tucked. The fit is straight, with a little room through the chest.',
    details: [
      'Straight fit, long tail hem',
      'Unfused two-piece collar',
      'Mother-of-pearl buttons',
      'Model is 186 cm and wears a size M',
    ],
    materials: '100% long-staple organic cotton poplin, 120 gsm. Woven in Portugal.',
    care: 'Machine wash cold. Hang to dry and press on the reverse while slightly damp.',
  },
  {
    id: 'p-vela-blouse',
    slug: 'vela-silk-blouse',
    name: 'Vela Silk Blouse',
    category: 'Shirting',
    price: 230,
    badge: 'Limited',
    colors: [
      { name: 'Ivory', hex: '#efe8da' },
      { name: 'Espresso', hex: '#4a3b2f' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    rating: 4.4,
    reviewCount: 48,
    popularity: 70,
    stock: 3,
    releasedAt: '2026-11-08',
    images: ['/img/vela-blouse-1.jpg', '/img/vela-blouse-alt-1.jpg'],
    summary: 'A washed silk blouse that falls close to the body and catches the light quietly.',
    description:
      'Cut on the bias so it moves with you, the Vela is made from sand-washed silk with a matte finish rather than a shine. The sleeve is long and narrow, and the placket stops short so the collar can be worn open.',
    details: [
      'Bias cut, close through the body',
      'French seams throughout',
      'Sand-washed 19-momme silk',
      'Model is 175 cm and wears a size S',
    ],
    materials: '100% mulberry silk, 19 momme. Woven in Como, Italy.',
    care: 'Hand wash cold with silk detergent, or dry clean. Dry flat in shade.',
  },
  {
    id: 'p-kiruna-trouser',
    slug: 'kiruna-pleated-trouser',
    name: 'Kiruna Pleated Trouser',
    category: 'Trousers',
    price: 185,
    colors: [
      { name: 'Charcoal', hex: '#3b3b39' },
      { name: 'Olive', hex: '#6a6a55' },
    ],
    sizes: WAIST,
    rating: 4.7,
    reviewCount: 133,
    popularity: 86,
    stock: 16,
    releasedAt: '2026-09-19',
    images: ['/img/kiruna-trouser-1.jpg', '/img/kiruna-trouser-2.jpg'],
    summary: 'A single-pleat wool trouser with a high waist and a gentle taper.',
    description:
      'The Kiruna sits at the natural waist and falls straight to the ankle, with a single pleat that gives room through the thigh. The wool has a dry finish and enough weight to hold a crease.',
    details: [
      'High rise, tapered leg, unfinished hem',
      'Single forward pleat, side adjusters',
      'Slanted front pockets, two welt pockets at the back',
      'Model is 186 cm and wears a size 32',
    ],
    materials: '98% virgin wool, 2% elastane. Woven in Portugal.',
    care: 'Dry clean. Steam rather than press to keep the hand of the cloth.',
  },
  {
    id: 'p-lumen-wide',
    slug: 'lumen-wide-leg-trouser',
    name: 'Lumen Wide-Leg Trouser',
    category: 'Trousers',
    price: 175,
    compareAtPrice: 210,
    colors: [
      { name: 'Bone', hex: '#dcd3c4' },
      { name: 'Black', hex: '#1b1b1d' },
    ],
    sizes: WAIST,
    rating: 4.5,
    reviewCount: 97,
    popularity: 79,
    stock: 11,
    releasedAt: '2026-05-30',
    images: ['/img/lumen-wide-3.jpg', '/img/lumen-wide-2.jpg'],
    summary: 'A fluid, wide-leg trouser that hangs from the hip and skims the floor.',
    description:
      'Cut wide from the hip with a pressed centre crease, the Lumen is made in a tencel-wool blend that drapes rather than holds. It is the trouser to wear with a knit and nothing else.',
    details: [
      'Mid rise, wide leg, full length',
      'Centre crease, hook-and-bar closure',
      'Belt loops, two back pockets',
      'Model is 175 cm and wears a size 30',
    ],
    materials: '55% tencel lyocell, 45% virgin wool. Woven in Portugal.',
    care: 'Dry clean or hand wash cold. Hang to dry and steam.',
  },
  {
    id: 'p-orbit-tote',
    slug: 'orbit-leather-tote',
    name: 'Orbit Leather Tote',
    category: 'Accessories',
    price: 320,
    colors: [
      { name: 'Cognac', hex: '#8a5a34' },
      { name: 'Black', hex: '#1c1b19' },
    ],
    sizes: ONE,
    rating: 4.9,
    reviewCount: 76,
    popularity: 93,
    stock: 8,
    releasedAt: '2026-08-01',
    featured: true,
    images: ['/img/orbit-tote-1.jpg', '/img/orbit-tote-2.jpg', '/img/orbit-tote-3.jpg'],
    summary: 'An unlined vegetable-tanned tote that takes a laptop and softens with use.',
    description:
      'One piece of vegetable-tanned leather, folded and stitched by hand, with no lining and no hardware beyond two rivets. It stands up on its own, takes a 15-inch laptop, and darkens where you hold it.',
    details: [
      '38 × 32 × 12 cm, 24 cm handle drop',
      'Fits a 15-inch laptop',
      'Vegetable-tanned full-grain leather, hand-stitched',
      'Interior slip pocket, unlined body',
    ],
    materials: 'Full-grain vegetable-tanned leather from a Tuscan tannery.',
    care: 'Wipe with a dry cloth. Condition once a year with a neutral balm.',
  },
  {
    id: 'p-meridian-belt',
    slug: 'meridian-leather-belt',
    name: 'Meridian Leather Belt',
    category: 'Accessories',
    price: 95,
    colors: [
      { name: 'Brown', hex: '#5b4029' },
      { name: 'Black', hex: '#1a1917' },
    ],
    sizes: ['S', 'M', 'L'],
    rating: 4.6,
    reviewCount: 58,
    popularity: 66,
    stock: 24,
    releasedAt: '2026-04-14',
    images: ['/img/meridian-belt-1.jpg', '/img/meridian-belt-2.jpg', '/img/meridian-belt-3.jpg'],
    summary: 'A 3 cm bridle-leather belt with a solid brass buckle that patinas.',
    description:
      'Cut from a single length of bridle leather and finished by hand at the edges, the Meridian is stiff at first and then moulds to you. The buckle is solid brass, not plated, so it darkens rather than flakes.',
    details: [
      '3 cm width, five holes at 2.5 cm spacing',
      'Solid brass buckle, hand-finished edges',
      'Sizes: S 76 cm, M 86 cm, L 96 cm',
      'Made in a small workshop in Spain',
    ],
    materials: 'English bridle leather, solid brass hardware.',
    care: 'Wipe clean and condition sparingly. Keep away from prolonged damp.',
  },
  {
    id: 'p-eclipse-sun',
    slug: 'eclipse-sunglasses',
    name: 'Eclipse Sunglasses',
    category: 'Accessories',
    price: 150,
    badge: 'New',
    colors: [
      { name: 'Black', hex: '#17161a' },
      { name: 'Tortoise', hex: '#6b4a2a' },
    ],
    sizes: ONE,
    rating: 4.7,
    reviewCount: 41,
    popularity: 74,
    stock: 20,
    releasedAt: '2026-11-26',
    images: ['/img/eclipse-sun-2.jpg', '/img/eclipse-sun-3.jpg'],
    summary: 'A narrow acetate frame with flat lenses and no visible branding.',
    description:
      'A slim rectangular frame in Italian acetate, cut flat across the top and finished with a keyhole bridge. The lenses are polarised and the temples are unmarked.',
    details: [
      'Italian acetate frame, 5-barrel hinges',
      'Polarised CR-39 lenses, category 3',
      'Comes with a hard case and a microfibre cloth',
      'Frame width 142 mm, lens 51 mm',
    ],
    materials: 'Cellulose acetate, polarised CR-39 lenses.',
    care: 'Clean with the supplied cloth. Store in the case, never lens-down.',
  },
  {
    id: 'p-vesper-beanie',
    slug: 'vesper-wool-beanie',
    name: 'Vesper Wool Beanie',
    category: 'Accessories',
    price: 65,
    colors: [
      { name: 'Grey', hex: '#9a9a96' },
      { name: 'Ecru', hex: '#ded6c6' },
    ],
    sizes: ONE,
    rating: 4.4,
    reviewCount: 112,
    popularity: 60,
    stock: 26,
    releasedAt: '2026-10-22',
    images: ['/img/vesper-beanie-2.jpg', '/img/vesper-beanie-3.jpg'],
    summary: 'A ribbed lambswool beanie with a deep turn-back cuff.',
    description:
      'Knitted in a 2×2 rib with a generous cuff you can turn twice or once, the Vesper is warm without being tight. It is the plain one, and that is the point.',
    details: [
      'One size, 21 cm flat width',
      '2×2 rib, deep turn-back cuff',
      'Knitted in Scotland',
      'Unlined',
    ],
    materials: '100% lambswool.',
    care: 'Hand wash cold and dry flat.',
  },
  {
    id: 'p-sable-scarf',
    slug: 'sable-cashmere-scarf',
    name: 'Sable Cashmere Scarf',
    category: 'Accessories',
    price: 120,
    colors: [
      { name: 'Oat', hex: '#d8cbb6' },
      { name: 'Charcoal', hex: '#3e3c39' },
    ],
    sizes: ONE,
    rating: 4.8,
    reviewCount: 89,
    popularity: 81,
    stock: 15,
    releasedAt: '2026-09-28',
    images: ['/img/sable-scarf-2.jpg', '/img/sable-scarf-3.jpg'],
    summary: 'A brushed cashmere scarf, wide enough to wrap twice, with a hand-knotted fringe.',
    description:
      'Woven from a two-ply cashmere and brushed on both faces, the Sable is soft from the first wear. It is wide enough to wrap twice and long enough to sit under a coat collar without bulk.',
    details: [
      '200 × 35 cm plus a 6 cm hand-knotted fringe',
      'Two-ply cashmere, brushed both sides',
      'Woven in Scotland',
      'Presented in a cotton dust bag',
    ],
    materials: '100% cashmere.',
    care: 'Dry clean, or hand wash cold with cashmere shampoo and dry flat.',
  },
]

export const productsById = new Map(products.map((product) => [product.id, product]))
export const productsBySlug = new Map(products.map((product) => [product.slug, product]))

export function getProductBySlug(slug: string | undefined): Product | undefined {
  if (!slug) return undefined
  return productsBySlug.get(slug)
}

export function getProductById(id: string): Product | undefined {
  return productsById.get(id)
}

export function isCategory(value: string | null): value is Category {
  return !!value && (CATEGORIES as readonly string[]).includes(value)
}

export const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', '28', '30', '32', '34', '36', 'One size']

export const ALL_COLORS: ColorOption[] = Array.from(
  new Map(products.flatMap((p) => p.colors).map((c) => [c.name, c])).values(),
)

export const PRICE_MAX = Math.max(...products.map((p) => p.price))

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
] as const

export type SortValue = (typeof SORT_OPTIONS)[number]['value']

export function isSortValue(value: string | null): value is SortValue {
  return !!value && SORT_OPTIONS.some((option) => option.value === value)
}

export function relatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id)
  const others = products.filter((p) => p.category !== product.category && p.id !== product.id)
  return [...sameCategory, ...others].slice(0, limit)
}
