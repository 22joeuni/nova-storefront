import { SORT_OPTIONS } from '../data/products'
import type { SortValue } from '../data/products'

export function SortSelect({
  value,
  onChange,
  id = 'sort',
}: {
  value: SortValue
  onChange: (value: SortValue) => void
  id?: string
}) {
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="text-[11px] uppercase tracking-[0.16em] text-stone">
        Sort
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as SortValue)}
        className="border border-line bg-white px-3 py-2 text-xs focus:border-ink focus:outline-none"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
