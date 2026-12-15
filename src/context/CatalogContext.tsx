import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { CATEGORIES, products as bundledProducts } from '../data/products'
import type { ColorOption, Product } from '../data/products'
import { CONTENT_DEFAULTS } from '../data/content'
import type { SiteContent } from '../data/content'
import { fetchCatalog, readCachedCatalog, writeCachedCatalog } from '../lib/catalog'
import { isSupabaseConfigured } from '../lib/supabase'

/** Where the catalogue on screen came from. */
export type CatalogSource = 'bundled' | 'cache' | 'live'

type CatalogValue = {
  products: Product[]
  content: SiteContent
  source: CatalogSource
  /** True while a database fetch is in flight. */
  loading: boolean
  /** Set when the last database fetch failed; the page keeps the last good copy. */
  error: string | null
  refresh: () => Promise<void>
  byId: (id: string) => Product | undefined
  bySlug: (slug: string) => Product | undefined
  related: (product: Product, limit?: number) => Product[]
  categories: readonly string[]
  categoryCounts: Map<string, number>
  sizes: string[]
  colors: ColorOption[]
  priceCeiling: number
}

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '28', '30', '32', '34', '36', 'One size']

const CatalogContext = createContext<CatalogValue | null>(null)

function sizeRank(size: string): number {
  const index = SIZE_ORDER.indexOf(size)
  return index === -1 ? SIZE_ORDER.length : index
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [snapshot] = useState(() => readCachedCatalog())
  const [products, setProducts] = useState<Product[]>(snapshot?.products ?? bundledProducts)
  const [content, setContent] = useState<SiteContent>(snapshot?.content ?? CONTENT_DEFAULTS)
  const [source, setSource] = useState<CatalogSource>(snapshot ? 'cache' : 'bundled')
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return
    setLoading(true)
    try {
      const next = await fetchCatalog()
      setProducts(next.products)
      setContent(next.content)
      setSource('live')
      setError(null)
      writeCachedCatalog(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not reach the shop database.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const value = useMemo<CatalogValue>(() => {
    const byIdMap = new Map(products.map((product) => [product.id, product]))
    const bySlugMap = new Map(products.map((product) => [product.slug, product]))

    const categoryCounts = new Map<string, number>()
    for (const product of products) {
      categoryCounts.set(product.category, (categoryCounts.get(product.category) ?? 0) + 1)
    }

    const sizeSet = new Set<string>()
    const colorMap = new Map<string, ColorOption>()
    for (const product of products) {
      product.sizes.forEach((size) => sizeSet.add(size))
      product.colors.forEach((color) => {
        if (!colorMap.has(color.name)) colorMap.set(color.name, color)
      })
    }

    const highest = products.reduce((max, product) => Math.max(max, product.price), 0)
    const priceCeiling = Math.max(100, Math.ceil(highest / 10) * 10)

    return {
      products,
      content,
      source,
      loading,
      error,
      refresh: load,
      byId: (id: string) => byIdMap.get(id),
      bySlug: (slug: string) => bySlugMap.get(slug),
      related: (product: Product, limit = 4) => {
        const same = products.filter((item) => item.category === product.category && item.id !== product.id)
        const rest = products.filter((item) => item.category !== product.category && item.id !== product.id)
        return [...same, ...rest].slice(0, limit)
      },
      categories: CATEGORIES,
      categoryCounts,
      sizes: [...sizeSet].sort((a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b)),
      colors: [...colorMap.values()],
      priceCeiling,
    }
  }, [products, content, source, loading, error, load])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog(): CatalogValue {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog must be used inside <CatalogProvider>')
  return context
}
