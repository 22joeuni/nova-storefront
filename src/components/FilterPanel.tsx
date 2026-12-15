import { useCatalog } from '../context/CatalogContext'
import { formatPrice } from '../lib/format'

export type Filters = {
  categories: string[]
  sizes: string[]
  colors: string[]
  maxPrice: number
}

/** A fresh set of filters, with the price ceiling the catalogue currently has. */
export function emptyFilters(ceiling: number): Filters {
  return { categories: [], sizes: [], colors: [], maxPrice: ceiling }
}

export function countActiveFilters(filters: Filters, ceiling: number): number {
  return (
    filters.categories.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.maxPrice < ceiling ? 1 : 0)
  )
}

type FilterPanelProps = {
  filters: Filters
  onChange: (next: Filters) => void
  idPrefix?: string
  /** The drawer already carries a title, so it can turn this off. */
  heading?: boolean
}

export function FilterPanel({ filters, onChange, idPrefix = 'filter', heading = true }: FilterPanelProps) {
  const { categories, categoryCounts, sizes, colors, priceCeiling } = useCatalog()

  const toggle = (key: 'categories' | 'sizes' | 'colors', value: string) => {
    const current = filters[key]
    onChange({
      ...filters,
      [key]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    })
  }

  return (
    <div className="space-y-9">
      <div
        className={`flex items-center ${heading ? 'justify-between' : 'justify-end'} ${
          heading || countActiveFilters(filters, priceCeiling) > 0 ? '' : 'hidden'
        }`}
      >
        {heading ? <p className="label">Filters</p> : null}
        {countActiveFilters(filters, priceCeiling) > 0 ? (
          <button
            type="button"
            onClick={() => onChange(emptyFilters(priceCeiling))}
            className="text-[11px] uppercase tracking-[0.16em] text-stone underline underline-offset-4 transition-colors hover:text-ink"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <fieldset>
        <legend className="label text-stone">Category</legend>
        <div className="mt-4 space-y-2.5">
          {categories.map((category) => {
            const id = `${idPrefix}-cat-${category}`
            return (
              <label key={category} htmlFor={id} className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  id={id}
                  type="checkbox"
                  checked={filters.categories.includes(category)}
                  onChange={() => toggle('categories', category)}
                  className="h-4 w-4 accent-ink"
                />
                <span className="flex-1">{category}</span>
                <span className="text-xs text-stone">{categoryCounts.get(category) ?? 0}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label text-stone">Price</legend>
        <div className="mt-4">
          <label htmlFor={`${idPrefix}-price`} className="text-sm">
            Up to <span className="tabular-nums">{formatPrice(filters.maxPrice)}</span>
          </label>
          <input
            id={`${idPrefix}-price`}
            type="range"
            min={0}
            max={priceCeiling}
            step={5}
            value={filters.maxPrice}
            onChange={(event) => onChange({ ...filters, maxPrice: Number(event.target.value) })}
            className="mt-3 w-full accent-ink"
          />
          <div className="mt-1 flex justify-between text-[11px] text-stone">
            <span>$0</span>
            <span>{formatPrice(priceCeiling)}</span>
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend className="label text-stone">Size</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {sizes.map((size) => {
            const active = filters.sizes.includes(size)
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() => toggle('sizes', size)}
                className={`min-w-11 border px-3 py-2 text-xs transition-colors ${
                  active
                    ? 'border-ink bg-ink text-bone'
                    : 'border-line bg-white text-ink hover:border-ink'
                }`}
              >
                {size}
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label text-stone">Colour</legend>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {colors.map((color) => {
            const active = filters.colors.includes(color.name)
            return (
              <button
                key={color.name}
                type="button"
                aria-pressed={active}
                onClick={() => toggle('colors', color.name)}
                title={color.name}
                className={`flex items-center gap-2 border px-2.5 py-1.5 text-xs transition-colors ${
                  active ? 'border-ink' : 'border-line hover:border-ink/50'
                }`}
              >
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-ink/15"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                {color.name}
              </button>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}
