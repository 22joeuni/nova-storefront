import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiHeart } from 'react-icons/fi'
import { Seo } from '../components/Seo'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ProductCard } from '../components/ProductCard'
import { QuantityStepper } from '../components/QuantityStepper'
import { Stars } from '../components/Stars'
import { FREE_SHIPPING_THRESHOLD, useStore } from '../context/StoreContext'
import { useCatalog } from '../context/CatalogContext'
import { formatPrice } from '../lib/format'
import { resolveImage } from '../lib/images'

const SECTIONS = ['Details', 'Materials & care', 'Description', 'Shipping & returns'] as const

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { bySlug, related } = useCatalog()
  const product = bySlug(slug ?? '')
  const { addToCart, toggleWishlist, isWishlisted, notify } = useStore()

  const [imageIndex, setImageIndex] = useState(0)
  const [color, setColor] = useState(product?.colors[0]?.name ?? '')
  const [size, setSize] = useState(product && product.sizes.length === 1 ? product.sizes[0] : '')
  const [quantity, setQuantity] = useState(1)
  const [sizeError, setSizeError] = useState(false)

  useEffect(() => {
    setImageIndex(0)
    setColor(product?.colors[0]?.name ?? '')
    setSize(product && product.sizes.length === 1 ? product.sizes[0] : '')
    setQuantity(1)
    setSizeError(false)
  }, [product])

  if (!product) {
    return (
      <div className="wrap py-32 text-center">
        <Seo title="Piece not found — NØVA" description="This product does not exist." noindex />
        <h1 className="text-4xl">We could not find that piece</h1>
        <p className="mt-3 text-sm text-ink-soft">It may have sold out, or the link may be wrong.</p>
        <Link to="/collection" className="btn-primary mt-8">
          Back to the collection
        </Link>
      </div>
    )
  }

  const saved = isWishlisted(product.id)
  const relatedPieces = related(product)
  const soldOut = product.stock === 0

  const handleAdd = () => {
    if (!size) {
      setSizeError(true)
      return
    }
    setSizeError(false)
    addToCart(product.id, size, color, quantity)
  }

  return (
    <>
      <Seo
        title={`${product.name} — NØVA`}
        description={product.summary}
        path={`/product/${product.slug}`}
        image={product.images[0]}
        type="product"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.summary,
          image: product.images,
          brand: { '@type': 'Brand', name: 'NØVA' },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
          offers: {
            '@type': 'Offer',
            price: product.price,
            priceCurrency: 'USD',
            availability:
              product.stock === 0
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
          },
        }}
      />

      <div className="wrap pb-20 pt-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Collection', to: '/collection' },
            { label: product.category, to: `/collection?category=${product.category}` },
            { label: product.name },
          ]}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <div className="aspect-[4/5] overflow-hidden bg-sand">
              <img
                src={resolveImage(product.images[imageIndex], product.id, imageIndex)}
                alt={`${product.name} in ${color}, view ${imageIndex + 1}`}
                width={1000}
                height={1250}
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            </div>
            {product.images.length > 1 ? (
              <div className="mt-3 flex gap-3">
                {product.images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setImageIndex(index)}
                    aria-label={`View image ${index + 1} of ${product.name}`}
                    aria-pressed={index === imageIndex}
                    className={`h-20 w-16 overflow-hidden border transition-colors ${
                      index === imageIndex ? 'border-ink' : 'border-transparent hover:border-line'
                    }`}
                  >
                    <img
                      src={resolveImage(image, product.id, index)}
                      alt=""
                      width={1000}
                      height={1250}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="label text-stone">{product.category}</p>
            <h1 className="mt-3 text-4xl leading-tight lg:text-5xl">{product.name}</h1>

            <div className="mt-4 flex items-center gap-3">
              <Stars rating={product.rating} />
              <span className="text-xs text-stone">
                {product.rating.toFixed(1)} · {product.reviewCount} reviews
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-xl">{formatPrice(product.price)}</p>
              {product.compareAtPrice ? (
                <>
                  <p className="text-sm text-stone line-through">
                    {formatPrice(product.compareAtPrice)}
                  </p>
                  <p className="bg-ink px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-bone">
                    Save {formatPrice(product.compareAtPrice - product.price)}
                  </p>
                </>
              ) : null}
            </div>

            <p
              className={`mt-3 text-[11px] uppercase tracking-[0.16em] ${
                soldOut ? 'text-bronze' : 'text-stone'
              }`}
            >
              {soldOut ? 'Sold out' : product.stock <= 3 ? `Only ${product.stock} left` : 'In stock'}
            </p>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft">{product.summary}</p>

            <div className="mt-8">
              <p className="label text-stone">
                Colour — <span className="text-ink">{color}</span>
              </p>
              <div className="mt-3 flex gap-2.5">
                {product.colors.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => setColor(option.name)}
                    aria-pressed={color === option.name}
                    aria-label={option.name}
                    title={option.name}
                    className={`h-9 w-9 rounded-full ring-1 transition-shadow ${
                      color === option.name
                        ? 'ring-2 ring-ink ring-offset-2 ring-offset-bone'
                        : 'ring-ink/15 hover:ring-ink/40'
                    }`}
                    style={{ backgroundColor: option.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="label text-stone">Size</p>
                <span className="text-[11px] text-stone">True to size · Fits relaxed</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setSize(option)
                      setSizeError(false)
                    }}
                    aria-pressed={size === option}
                    className={`min-w-12 border px-3.5 py-2.5 text-xs transition-colors ${
                      size === option
                        ? 'border-ink bg-ink text-bone'
                        : 'border-line bg-white hover:border-ink'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {sizeError ? (
                <p role="alert" className="mt-3 text-xs text-bronze">
                  Choose a size to add this piece to your bag.
                </p>
              ) : null}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                label="Quantity"
                max={Math.min(10, Math.max(1, product.stock))}
              />
              <button
                type="button"
                onClick={handleAdd}
                disabled={soldOut}
                className="btn-primary order-last w-full whitespace-nowrap sm:order-none sm:w-auto sm:flex-1"
              >
                {soldOut ? 'Sold out' : `Add to bag — ${formatPrice(product.price * quantity)}`}
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleWishlist(product.id)
                  notify(saved ? 'Removed from wishlist' : 'Saved to wishlist', {
                    label: 'View wishlist',
                    to: '/wishlist',
                  })
                }}
                aria-pressed={saved}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                className="flex h-12 w-12 items-center justify-center border border-line bg-white transition-colors hover:border-ink"
              >
                <FiHeart size={17} className={saved ? 'fill-ink' : 'fill-none'} />
              </button>
            </div>

            <p className="mt-4 text-xs text-stone">
              Free shipping over ${FREE_SHIPPING_THRESHOLD} · 30-day returns · Checkout is a demo
              placeholder
            </p>

            <div className="mt-9 border-t border-line">
              {SECTIONS.map((title) => (
                <details key={title} className="group border-b border-line py-4">
                  <summary className="flex cursor-pointer items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                    {title}
                    <span
                      aria-hidden="true"
                      className="text-stone transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {title === 'Details' ? (
                      <ul className="space-y-2">
                        {product.details.map((detail) => (
                          <li key={detail}>{detail}</li>
                        ))}
                      </ul>
                    ) : null}
                    {title === 'Materials & care' ? (
                      <>
                        <p>{product.materials}</p>
                        <p className="mt-2">{product.care}</p>
                      </>
                    ) : null}
                    {title === 'Description' ? <p>{product.description}</p> : null}
                    {title === 'Shipping & returns' ? (
                      <>
                        <p>
                          Free shipping on orders over ${FREE_SHIPPING_THRESHOLD}. Delivery in 2–4
                          working days.
                        </p>
                        <p className="mt-2">
                          Returns accepted within 30 days, unworn with tags. This is a demo store, so
                          nothing is actually shipped.
                        </p>
                      </>
                    ) : null}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>

        <section className="mt-20">
          <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
            <h2 className="text-3xl lg:text-4xl">Complete the look</h2>
            <Link
              to={`/collection?category=${product.category}`}
              className="text-[11px] uppercase tracking-[0.16em] link-underline"
            >
              More {product.category.toLowerCase()}
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {relatedPieces.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
