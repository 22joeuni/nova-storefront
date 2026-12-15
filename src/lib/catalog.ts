import type { ColorOption, Product } from '../data/products'
import { CONTENT_DEFAULTS, type SiteContent } from '../data/content'
import { IMAGE_BUCKET, supabase } from './supabase'

/** One row of public.products, as PostgREST returns it. */
export type ProductRow = {
  id: string
  slug: string
  name: string
  category: string
  price: number | string
  compare_at_price: number | string | null
  colors: unknown
  sizes: string[] | null
  rating: number | string
  review_count: number | string
  popularity: number | string
  released_at: string
  featured: boolean
  badge: string | null
  images: string[] | null
  summary: string
  description: string
  details: string[] | null
  materials: string
  care: string
  stock: number | string
}

export const PRODUCT_COLUMNS =
  'id,slug,name,category,price,compare_at_price,colors,sizes,rating,review_count,popularity,released_at,featured,badge,images,summary,description,details,materials,care,stock'

export const CACHE_KEY = 'nova.catalog.v1'

export type CatalogSnapshot = {
  products: Product[]
  content: SiteContent
  fetchedAt: string
}

function num(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function normalizeColors(value: unknown): ColorOption[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const colors: ColorOption[] = []
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue
    const record = entry as Record<string, unknown>
    const name = typeof record.name === 'string' ? record.name.trim() : ''
    if (!name || seen.has(name.toLowerCase())) continue
    const hex = typeof record.hex === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(record.hex.trim())
      ? record.hex.trim()
      : '#c9c4b8'
    seen.add(name.toLowerCase())
    colors.push({ name, hex })
  }
  return colors
}

export function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as Product['category'],
    price: num(row.price),
    compareAtPrice: row.compare_at_price == null ? undefined : num(row.compare_at_price),
    colors: normalizeColors(row.colors),
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    rating: num(row.rating),
    reviewCount: num(row.review_count),
    popularity: num(row.popularity),
    releasedAt: row.released_at ?? '',
    featured: Boolean(row.featured),
    badge: (row.badge as Product['badge']) ?? undefined,
    images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
    summary: row.summary ?? '',
    description: row.description ?? '',
    details: Array.isArray(row.details) ? row.details : [],
    materials: row.materials ?? '',
    care: row.care ?? '',
    stock: Math.max(0, Math.round(num(row.stock))),
  }
}

export function productToRow(product: Product): ProductRow {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    price: product.price,
    compare_at_price: product.compareAtPrice ?? null,
    colors: product.colors,
    sizes: product.sizes,
    rating: product.rating,
    review_count: product.reviewCount,
    popularity: product.popularity,
    released_at: product.releasedAt || new Date().toISOString().slice(0, 10),
    featured: Boolean(product.featured),
    badge: product.badge ?? null,
    images: product.images,
    summary: product.summary,
    description: product.description,
    details: product.details,
    materials: product.materials,
    care: product.care,
    stock: product.stock,
  }
}

export function mergeContent(rows: { key: string; value: string | null }[]): SiteContent {
  const merged: SiteContent = { ...CONTENT_DEFAULTS }
  for (const row of rows) {
    if (row.value == null) continue
    if (Object.prototype.hasOwnProperty.call(merged, row.key)) {
      merged[row.key as keyof SiteContent] = row.value
    }
  }
  return merged
}

function friendly(message: string): string {
  if (/duplicate key|unique constraint/i.test(message)) {
    return 'That web address (slug) is already used by another piece. Pick a different one.'
  }
  if (/row-level security|permission denied/i.test(message)) {
    return 'The database refused the change. This account is not allowed to edit the shop.'
  }
  return message
}

export async function fetchCatalog(): Promise<CatalogSnapshot> {
  if (!supabase) throw new Error('The database is not configured in this build.')
  const [productsResult, contentResult] = await Promise.all([
    supabase.from('products').select(PRODUCT_COLUMNS).order('popularity', { ascending: false }),
    supabase.from('site_content').select('key,value'),
  ])
  if (productsResult.error) throw new Error(friendly(productsResult.error.message))
  if (contentResult.error) throw new Error(friendly(contentResult.error.message))

  const rows = (productsResult.data ?? []) as ProductRow[]
  return {
    products: rows.map(rowToProduct),
    content: mergeContent((contentResult.data ?? []) as { key: string; value: string | null }[]),
    fetchedAt: new Date().toISOString(),
  }
}

export async function saveProduct(product: Product): Promise<Product> {
  if (!supabase) throw new Error('The database is not configured in this build.')
  const { data, error } = await supabase
    .from('products')
    .upsert(productToRow(product), { onConflict: 'id' })
    .select(PRODUCT_COLUMNS)
    .single()
  if (error) throw new Error(friendly(error.message))
  if (!data) throw new Error('The database accepted the request but returned nothing. Reload to check.')
  return rowToProduct(data as ProductRow)
}

export async function deleteProduct(id: string): Promise<void> {
  if (!supabase) throw new Error('The database is not configured in this build.')
  const { data, error } = await supabase.from('products').delete().eq('id', id).select('id')
  if (error) throw new Error(friendly(error.message))
  if (!data || data.length === 0) {
    throw new Error('Nothing was deleted. This account may not be allowed to edit the shop.')
  }
}

export async function saveContent(content: SiteContent): Promise<void> {
  if (!supabase) throw new Error('The database is not configured in this build.')
  const rows = Object.entries(content).map(([key, value]) => ({ key, value }))
  const { data, error } = await supabase
    .from('site_content')
    .upsert(rows, { onConflict: 'key' })
    .select('key')
  if (error) throw new Error(friendly(error.message))
  if (!data || data.length !== rows.length) {
    throw new Error('Some text did not save. Reload the page and try again.')
  }
}

export async function uploadProductImage(file: Blob, slug: string): Promise<string> {
  if (!supabase) throw new Error('The database is not configured in this build.')
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const folder = (slug || 'product').replace(/[^a-z0-9-]+/gi, '-').toLowerCase()
  const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${extension}`
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, {
    contentType: file.type || 'image/jpeg',
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw new Error(friendly(error.message))
  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path)
  if (!data?.publicUrl) throw new Error('The photo uploaded but no address came back. Try again.')
  return data.publicUrl
}

export async function fetchIsEditor(userId: string): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase
    .from('editors')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) return false
  return Boolean(data)
}

export function readCachedCatalog(): CatalogSnapshot | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CatalogSnapshot
    if (!parsed || !Array.isArray(parsed.products) || parsed.products.length === 0) return null
    return {
      products: parsed.products,
      content: { ...CONTENT_DEFAULTS, ...(parsed.content ?? {}) },
      fetchedAt: parsed.fetchedAt ?? '',
    }
  } catch {
    return null
  }
}

export function writeCachedCatalog(snapshot: CatalogSnapshot): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot))
  } catch {
    // A full or blocked store only costs the offline copy, never the page.
  }
}
