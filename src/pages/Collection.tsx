import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { ProductCard } from '../components/ProductCard'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Drawer } from '../components/Drawer'
import { EmptyState } from '../components/EmptyState'
import { SortSelect } from '../components/SortSelect'
import {
  FilterPanel,
  countActiveFilters,
  emptyFilters,
} from '../components/FilterPanel'
import type { Filters } from '../components/FilterPanel'
import { isSortValue } from '../data/products'
import type { Product, SortValue } from '../data/products'
import { pluralize } from '../lib/format'
import { useCatalog } from '../context/CatalogContext'

function splitParam(value: string | null): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function sortProducts(list: Product[], sort: SortValue): Product[] {
  const sorted = [...list]
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'newest':
      return sorted.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt))
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'featured':
    default:
      return sorted.sort((a, b) => b.popularity - a.popularity)
  }
}

function matchesQuery(product: Product, query: string): boolean {
  if (!query) return true
  const haystack = [
    product.name,
    product.category,
    product.summary,
    product.description,
    product.materials,
    ...product.colors.map((color) => color.name),
  ]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((term) => haystack.includes(term))
}

export function Collection() {
  const { products, priceCeiling } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const query = searchParams.get('q') ?? ''
  const sortParam = searchParams.get('sort')
  const sort: SortValue = isSortValue(sortParam) ? sortParam : 'featured'
  const maxParam = Number(searchParams.get('max'))

  const filters: Filters = useMemo(
    () => ({
      categories: splitParam(searchParams.get('category')),
      sizes: splitParam(searchParams.get('size')),
      colors: splitParam(searchParams.get('color')),
      maxPrice: Number.isFinite(maxParam) && maxParam > 0 ? maxParam : priceCeiling,
    }),
    [searchParams, maxParam, priceCeiling],
  )

  useEffect(() => {
    setFiltersOpen(false)
  }, [searchParams])

  const updateParams = (next: { filters?: Filters; sort?: SortValue; query?: string }) => {
    const params = new URLSearchParams(searchParams)
    const nextFilters = next.filters ?? filters
    const nextSort = next.sort ?? sort
    const nextQuery = next.query ?? query

    const setOrDelete = (key: string, value: string) => {
      if (value) params.set(key, value)
      else params.delete(key)
    }

    setOrDelete('category', nextFilters.categories.join(','))
    setOrDelete('size', nextFilters.sizes.join(','))
    setOrDelete('color', nextFilters.colors.join(','))
    setOrDelete('max', nextFilters.maxPrice < priceCeiling ? String(nextFilters.maxPrice) : '')
    setOrDelete('sort', nextSort === 'featured' ? '' : nextSort)
    setOrDelete('q', nextQuery.trim())

    setSearchParams(params, { replace: true })
  }

  const results = useMemo(() => {
    const filtered = products.filter((product) => {
      if (!matchesQuery(product, query)) return false
      if (filters.categories.length && !filters.categories.includes(product.category)) return false
      if (filters.maxPrice < priceCeiling && product.price > filters.maxPrice) return false
      if (filters.sizes.length && !filters.sizes.some((size) => product.sizes.includes(size)))
        return false
      if (
        filters.colors.length &&
        !filters.colors.some((color) => product.colors.some((option) => option.name === color))
      )
        return false
      return true
    })
    return sortProducts(filtered, sort)
  }, [products, query, filters, sort, priceCeiling])

  const activeCount = countActiveFilters(filters, priceCeiling)
  const heading = query
    ? `Results for “${query}”`
    : filters.categories.length === 1
      ? filters.categories[0]
      : 'All pieces'

  const description = query
    ? `Search results for “${query}” at NØVA — a fictional storefront built as a front-end portfolio demo.`
    : `Shop ${heading.toLowerCase()} at NØVA: ${results.length} ${pluralize(results.length, 'piece')} in a demo storefront built with React, TypeScript, Vite and Tailwind CSS.`

  return (
    <>
      <Seo
        title={`${heading} — NØVA`}
        description={description}
        path={query ? '/collection' : '/collection'}
        noindex={Boolean(query)}
      />

      <div className="wrap pb-20 pt-8 lg:pt-10">
        <Breadcrumbs
          items={[{ label: 'Home', to: '/' }, { label: query ? 'Search' : 'Collection' }]}
        />

        <div className="mt-6 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl leading-none lg:text-5xl">{heading}</h1>
            <p className="mt-3 text-xs uppercase tracking-[0.16em] text-stone">
              {results.length} {pluralize(results.length, 'piece')}
              {activeCount > 0 ? ` · ${activeCount} ${pluralize(activeCount, 'filter')} active` : ''}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="border border-line bg-white px-4 py-2 text-[11px] uppercase tracking-[0.16em] lg:hidden"
              aria-expanded={filtersOpen}
            >
              Filters{activeCount ? ` (${activeCount})` : ''}
            </button>
            <SortSelect value={sort} onChange={(value) => updateParams({ sort: value })} />
          </div>
        </div>

        <div className="mt-10 lg:grid lg:grid-cols-[240px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-32">
              <FilterPanel filters={filters} onChange={(next) => updateParams({ filters: next })} />
            </div>
          </aside>

          <div>
            {activeCount > 0 || query ? (
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {query ? (
                  <button
                    type="button"
                    onClick={() => updateParams({ query: '' })}
                    className="flex items-center gap-2 border border-line bg-white px-3 py-1.5 text-[11px] uppercase tracking-[0.14em]"
                  >
                    “{query}” <span aria-hidden="true">✕</span>
                  </button>
                ) : null}
                {[...filters.categories, ...filters.sizes, ...filters.colors].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      const next: Filters = {
                        ...filters,
                        categories: filters.categories.filter((c) => c !== chip),
                        sizes: filters.sizes.filter((s) => s !== chip),
                        colors: filters.colors.filter((c) => c !== chip),
                      }
                      updateParams({ filters: next })
                    }}
                    className="flex items-center gap-2 border border-line bg-white px-3 py-1.5 text-[11px] uppercase tracking-[0.14em]"
                  >
                    {chip} <span aria-hidden="true">✕</span>
                  </button>
                ))}
                {filters.maxPrice < priceCeiling ? (
                  <button
                    type="button"
                    onClick={() => updateParams({ filters: { ...filters, maxPrice: priceCeiling } })}
                    className="flex items-center gap-2 border border-line bg-white px-3 py-1.5 text-[11px] uppercase tracking-[0.14em]"
                  >
                    Under ${filters.maxPrice} <span aria-hidden="true">✕</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => updateParams({ filters: emptyFilters(priceCeiling), query: '' })}
                  className="px-2 text-[11px] uppercase tracking-[0.14em] text-stone underline underline-offset-4"
                >
                  Reset
                </button>
              </div>
            ) : null}

            {results.length === 0 ? (
              <EmptyState
                title="Nothing matches yet"
                description="Try removing a filter, widening the price range, or searching for a different material."
                actionLabel="Clear filters"
                actionTo="/collection"
              />
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
                {results.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 3} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters">
        <FilterPanel
          filters={filters}
          onChange={(next) => updateParams({ filters: next })}
          idPrefix="mobile-filter"
          heading={false}
        />
        <button
          type="button"
          onClick={() => setFiltersOpen(false)}
          className="btn-primary mt-10 w-full"
        >
          Show {results.length} {pluralize(results.length, 'piece')}
        </button>
      </Drawer>
    </>
  )
}
