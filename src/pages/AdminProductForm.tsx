import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { FiArrowLeft, FiStar, FiTrash2, FiUpload, FiX } from 'react-icons/fi'
import { CATEGORIES } from '../data/products'
import type { Product } from '../data/products'
import { saveProduct, uploadProductImage } from '../lib/catalog'
import { prepareImage } from '../lib/image'
import { resolveImage } from '../lib/images'

const BADGES: { value: string; label: string }[] = [
  { value: '', label: 'No badge' },
  { value: 'New', label: 'New' },
  { value: 'Limited', label: 'Limited' },
  { value: 'Last pieces', label: 'Last pieces' },
]

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
}

const DEFAULT_SIZES = ['S', 'M', 'L']

function blankProduct(): Product {
  return {
    id: `p-${Math.random().toString(36).slice(2, 10)}`,
    slug: '',
    name: '',
    category: CATEGORIES[0],
    price: 0,
    colors: [{ name: 'Black', hex: '#14130f' }],
    sizes: DEFAULT_SIZES,
    rating: 0,
    reviewCount: 0,
    popularity: 50,
    releasedAt: new Date().toISOString().slice(0, 10),
    featured: false,
    images: [],
    summary: '',
    description: '',
    details: [],
    materials: '',
    care: '',
    stock: 10,
  }
}

function Field({
  label,
  htmlFor,
  help,
  children,
}: {
  label: string
  htmlFor: string
  help?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label text-stone">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {help ? <p className="mt-1.5 text-xs text-stone">{help}</p> : null}
    </div>
  )
}

export function AdminProductForm({
  product,
  onClose,
  onSaved,
}: {
  product: Product | null
  onClose: () => void
  onSaved: (message: string) => void | Promise<void>
}) {
  const isNew = !product
  const [draft, setDraft] = useState<Product>(() => product ?? blankProduct())
  const [slugTouched, setSlugTouched] = useState(Boolean(product?.slug))
  const [detailsText, setDetailsText] = useState((product?.details ?? []).join('\n'))
  const [sizesText, setSizesText] = useState((product?.sizes ?? DEFAULT_SIZES).join(', '))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const update = <K extends keyof Product>(key: K, value: Product[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const slug = slugify(draft.slug || draft.name)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setError(null)
    const list = Array.from(files)
    try {
      const urls: string[] = []
      for (let index = 0; index < list.length; index += 1) {
        setUploading(`Uploading ${index + 1} of ${list.length}…`)
        const blob = await prepareImage(list[index])
        urls.push(await uploadProductImage(blob, slug || 'product'))
      }
      setDraft((current) => ({ ...current, images: [...current.images, ...urls] }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The photo did not upload.')
    } finally {
      setUploading(null)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const colors = draft.colors
      .map((color) => ({ name: color.name.trim(), hex: color.hex }))
      .filter((color) => color.name.length > 0)
    const sizes = sizesText
      .split(',')
      .map((size) => size.trim())
      .filter(Boolean)
    const details = detailsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const cleaned: Product = {
      ...draft,
      name: draft.name.trim(),
      slug,
      summary: draft.summary.trim(),
      colors,
      sizes,
      details,
      stock: Math.max(0, Math.round(Number(draft.stock) || 0)),
      price: Math.max(0, Number(draft.price) || 0),
      compareAtPrice:
        draft.compareAtPrice != null && Number(draft.compareAtPrice) > 0
          ? Number(draft.compareAtPrice)
          : undefined,
    }

    const problems: string[] = []
    if (!cleaned.name) problems.push('the name')
    if (!cleaned.slug) problems.push('the web address')
    if (cleaned.price <= 0) problems.push('a price above zero')
    if (cleaned.images.length === 0) problems.push('at least one photo')
    if (cleaned.colors.length === 0) problems.push('at least one colour')
    if (cleaned.sizes.length === 0) problems.push('at least one size')
    if (problems.length > 0) {
      setError(`Still needed: ${problems.join(', ')}.`)
      return
    }

    setBusy(true)
    setError(null)
    try {
      await saveProduct(cleaned)
      await onSaved(isNew ? `Added ${cleaned.name} to the shop.` : `Saved ${cleaned.name}.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save that piece.')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-stone hover:text-ink"
        >
          <FiArrowLeft size={13} aria-hidden="true" /> All pieces
        </button>
        <div className="flex items-center gap-3">
          <button type="button" onClick={onClose} className="btn-ghost py-3">
            Cancel
          </button>
          <button type="submit" disabled={busy || Boolean(uploading)} className="btn-primary py-3">
            {busy ? 'Saving…' : isNew ? 'Add piece' : 'Save changes'}
          </button>
        </div>
      </div>

      <h1 className="mt-6 text-4xl leading-none">
        {isNew ? 'New piece' : draft.name || 'Edit piece'}
      </h1>
      {!isNew ? (
        <p className="mt-2 text-xs uppercase tracking-[0.16em] text-stone">/product/{slug || '—'}</p>
      ) : null}

      {error ? (
        <p role="alert" className="mt-6 border border-bronze/40 bg-bronze/5 px-4 py-3 text-sm text-bronze">
          {error}
        </p>
      ) : null}

      <div className="mt-8 space-y-6">
        <section className="border border-line bg-white p-6 sm:p-8">
          <p className="label text-stone">The piece</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Name" htmlFor="name">
              <input
                id="name"
                type="text"
                required
                value={draft.name}
                onChange={(event) => {
                  const value = event.target.value
                  setDraft((current) => ({
                    ...current,
                    name: value,
                    slug: slugTouched ? current.slug : slugify(value),
                  }))
                }}
                className="field"
                placeholder="Alto Wool Coat"
              />
            </Field>

            <Field
              label="Web address"
              htmlFor="slug"
              help="The end of the product link. Lowercase letters, numbers and dashes."
            >
              <input
                id="slug"
                type="text"
                required
                value={draft.slug}
                onChange={(event) => {
                  setSlugTouched(true)
                  update('slug', event.target.value)
                }}
                onBlur={() => update('slug', slugify(draft.slug))}
                className="field"
                placeholder="alto-wool-coat"
              />
            </Field>

            <Field label="Category" htmlFor="category">
              <select
                id="category"
                value={draft.category}
                onChange={(event) => update('category', event.target.value as Product['category'])}
                className="field"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Badge" htmlFor="badge">
              <select
                id="badge"
                value={draft.badge ?? ''}
                onChange={(event) =>
                  update('badge', (event.target.value || undefined) as Product['badge'])
                }
                className="field"
              >
                {BADGES.map((badge) => (
                  <option key={badge.value} value={badge.value}>
                    {badge.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Price (USD)" htmlFor="price">
              <input
                id="price"
                type="number"
                min="0"
                step="1"
                required
                value={Number.isFinite(draft.price) ? draft.price : 0}
                onChange={(event) => update('price', Number(event.target.value))}
                className="field"
              />
            </Field>

            <Field
              label="Was-price (optional)"
              htmlFor="compareAtPrice"
              help="Shows a struck-through price and a Sale tag."
            >
              <input
                id="compareAtPrice"
                type="number"
                min="0"
                step="1"
                value={draft.compareAtPrice ?? ''}
                onChange={(event) =>
                  update(
                    'compareAtPrice',
                    event.target.value === '' ? undefined : Number(event.target.value),
                  )
                }
                className="field"
              />
            </Field>

            <Field label="Stock" htmlFor="stock" help="Zero shows “Sold out” and blocks adding to the bag.">
              <input
                id="stock"
                type="number"
                min="0"
                step="1"
                value={Number.isFinite(draft.stock) ? draft.stock : 0}
                onChange={(event) => update('stock', Number(event.target.value))}
                className="field"
              />
            </Field>

            <Field label="Released on" htmlFor="releasedAt" help="Used by the “Newest” sort.">
              <input
                id="releasedAt"
                type="date"
                value={draft.releasedAt}
                onChange={(event) => update('releasedAt', event.target.value)}
                className="field"
              />
            </Field>

            <Field
              label="Display order"
              htmlFor="popularity"
              help="Higher numbers appear earlier in the default sort."
            >
              <input
                id="popularity"
                type="number"
                step="1"
                value={Number.isFinite(draft.popularity) ? draft.popularity : 0}
                onChange={(event) => update('popularity', Number(event.target.value))}
                className="field"
              />
            </Field>

            <label className="flex items-center gap-3 self-end pb-3 text-sm">
              <input
                type="checkbox"
                checked={Boolean(draft.featured)}
                onChange={(event) => update('featured', event.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              Show in “The pieces we reach for” on the home page
            </label>
          </div>
        </section>

        <section className="border border-line bg-white p-6 sm:p-8">
          <p className="label text-stone">Photos</p>
          <p className="mt-2 text-xs text-stone">
            The first photo is the main one on the collection page. Phone photos are shrunk
            automatically before they upload.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {draft.images.map((image, index) => (
              <div key={`${image}-${index}`} className="relative">
                <img
                  src={resolveImage(image, draft.id, index)}
                  alt=""
                  className={`h-28 w-22 border object-cover ${index === 0 ? 'border-ink' : 'border-line'}`}
                />
                {index === 0 ? (
                  <span className="absolute left-1 top-1 bg-ink px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-bone">
                    Main
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        images: [image, ...current.images.filter((item) => item !== image)],
                      }))
                    }
                    aria-label="Make this the main photo"
                    className="absolute left-1 top-1 bg-bone/90 p-1 text-ink"
                  >
                    <FiStar size={11} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      images: current.images.filter((_, position) => position !== index),
                    }))
                  }
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-1 top-1 bg-bone/90 p-1 text-ink hover:text-bronze"
                >
                  <FiX size={11} aria-hidden="true" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={Boolean(uploading)}
              className="flex h-28 w-22 flex-col items-center justify-center gap-1.5 border border-dashed border-line text-[10px] uppercase tracking-[0.14em] text-stone hover:border-ink hover:text-ink disabled:opacity-50"
            >
              <FiUpload size={15} aria-hidden="true" />
              {uploading ? '…' : 'Upload'}
            </button>
          </div>
          {uploading ? <p className="mt-3 text-xs text-bronze">{uploading}</p> : null}
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => void handleFiles(event.target.files)}
          />
          <div className="mt-4">
            <Field label="Or paste a photo address" htmlFor="imageUrl">
              <div className="flex gap-2">
                <input id="imageUrl" type="url" placeholder="https://…" className="field" />
                <button
                  type="button"
                  onClick={() => {
                    const input = document.getElementById('imageUrl') as HTMLInputElement | null
                    const value = input?.value.trim()
                    if (!value) return
                    setDraft((current) => ({ ...current, images: [...current.images, value] }))
                    if (input) input.value = ''
                  }}
                  className="btn-ghost shrink-0 px-5 py-3"
                >
                  Add
                </button>
              </div>
            </Field>
          </div>
        </section>

        <section className="border border-line bg-white p-6 sm:p-8">
          <p className="label text-stone">Variants</p>
          <div className="mt-5 space-y-6">
            <Field
              label="Sizes"
              htmlFor="sizes"
              help="Separate with commas: XS, S, M, L. Use “One size” for a single size."
            >
              <input
                id="sizes"
                type="text"
                value={sizesText}
                onChange={(event) => setSizesText(event.target.value)}
                className="field"
                placeholder="XS, S, M, L, XL"
              />
            </Field>

            <div>
              <p className="label text-stone">Colours</p>
              <div className="mt-3 space-y-2.5">
                {draft.colors.map((color, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={color.name}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          colors: current.colors.map((item, position) =>
                            position === index ? { ...item, name: event.target.value } : item,
                          ),
                        }))
                      }
                      aria-label={`Colour ${index + 1} name`}
                      placeholder="Camel"
                      className="field flex-1"
                    />
                    <input
                      type="color"
                      value={color.hex}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          colors: current.colors.map((item, position) =>
                            position === index ? { ...item, hex: event.target.value } : item,
                          ),
                        }))
                      }
                      aria-label={`Colour ${index + 1} swatch`}
                      className="h-12 w-12 shrink-0 cursor-pointer border border-line bg-white p-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((current) => ({
                          ...current,
                          colors: current.colors.filter((_, position) => position !== index),
                        }))
                      }
                      aria-label={`Remove colour ${index + 1}`}
                      className="flex h-12 w-10 shrink-0 items-center justify-center border border-line text-stone hover:text-bronze"
                    >
                      <FiTrash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    colors: [...current.colors, { name: '', hex: '#c9b79c' }],
                  }))
                }
                className="mt-3 text-[11px] uppercase tracking-[0.16em] text-stone underline underline-offset-4 hover:text-ink"
              >
                Add a colour
              </button>
            </div>
          </div>
        </section>

        <section className="border border-line bg-white p-6 sm:p-8">
          <p className="label text-stone">Words</p>
          <div className="mt-5 space-y-5">
            <Field
              label="Short summary"
              htmlFor="summary"
              help="One or two lines. Shown under the price and used as the search description."
            >
              <textarea
                id="summary"
                rows={3}
                value={draft.summary}
                onChange={(event) => update('summary', event.target.value)}
                className="field leading-relaxed"
              />
            </Field>
            <Field label="Full description" htmlFor="description">
              <textarea
                id="description"
                rows={5}
                value={draft.description}
                onChange={(event) => update('description', event.target.value)}
                className="field leading-relaxed"
              />
            </Field>
            <Field
              label="Details"
              htmlFor="details"
              help="One bullet per line."
            >
              <textarea
                id="details"
                rows={5}
                value={detailsText}
                onChange={(event) => setDetailsText(event.target.value)}
                className="field leading-relaxed"
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Materials" htmlFor="materials">
                <textarea
                  id="materials"
                  rows={3}
                  value={draft.materials}
                  onChange={(event) => update('materials', event.target.value)}
                  className="field leading-relaxed"
                />
              </Field>
              <Field label="Care" htmlFor="care">
                <textarea
                  id="care"
                  rows={3}
                  value={draft.care}
                  onChange={(event) => update('care', event.target.value)}
                  className="field leading-relaxed"
                />
              </Field>
            </div>
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 mt-8 flex items-center justify-between gap-4 border-t border-line bg-bone/95 py-4 backdrop-blur">
        <p className="text-xs text-stone">
          {isNew ? 'This piece is not in the shop yet.' : 'Changes go live as soon as you save.'}
        </p>
        <button type="submit" disabled={busy || Boolean(uploading)} className="btn-primary whitespace-nowrap">
          {busy ? 'Saving…' : isNew ? 'Add piece' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}
