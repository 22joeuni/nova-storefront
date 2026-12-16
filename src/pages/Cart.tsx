import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { EmptyState } from '../components/EmptyState'
import { ProductCard } from '../components/ProductCard'
import { QuantityStepper } from '../components/QuantityStepper'
import { FREE_SHIPPING_THRESHOLD, useStore } from '../context/StoreContext'
import { useCatalog } from '../context/CatalogContext'
import { formatPrice, pluralize } from '../lib/format'
import { resolveImage } from '../lib/images'

export function Cart() {
  const {
    lines,
    itemCount,
    subtotal,
    shipping,
    total,
    freeShippingRemaining,
    updateQuantity,
    removeLine,
    notify,
  } = useStore()
  const { products, byId } = useCatalog()
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  useEffect(() => {
    if (!checkoutOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCheckoutOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [checkoutOpen])

  const suggestions = products.filter((p) => p.featured).slice(0, 4)
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100))

  return (
    <>
      <Seo
        title="Your bag — NØVA"
        description="Review the pieces in your NØVA bag. Cart contents are stored in your browser; checkout is a demo placeholder."
        path="/cart"
        noindex
      />

      <div className="wrap pb-20 pt-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />

        <div className="mt-6 flex items-end justify-between gap-4 border-b border-line pb-6">
          <h1 className="text-4xl leading-none lg:text-5xl">Your bag</h1>
          <p className="text-xs uppercase tracking-[0.16em] text-stone">
            {itemCount} {pluralize(itemCount, 'item')}
          </p>
        </div>

        {lines.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="Your bag is empty"
              description="Everything you add is saved in this browser, so you can leave and come back."
              actionLabel="Shop the collection"
              actionTo="/collection"
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
            <div>
              {freeShippingRemaining > 0 ? (
                <div className="mb-8 border border-line bg-white p-5">
                  <p className="text-xs">
                    Add <span className="font-medium">{formatPrice(freeShippingRemaining)}</span> more
                    for free shipping.
                  </p>
                  <div
                    className="mt-3 h-1 w-full bg-sand"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Progress toward free shipping"
                  >
                    <div className="h-full bg-ink transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              ) : (
                <p className="mb-8 border border-line bg-white px-5 py-4 text-xs">
                  Free shipping applied to this order.
                </p>
              )}

              <ul className="divide-y divide-line border-y border-line">
                {lines.map((line) => {
                  const product = byId(line.productId)
                  if (!product) return null
                  return (
                    <li key={line.key} className="flex gap-5 py-6">
                      <Link to={`/product/${product.slug}`} className="shrink-0">
                        <img
                          src={resolveImage(product.images[0], product.id)}
                          alt={product.name}
                          width={1000}
                          height={1250}
                          loading="lazy"
                          className="h-32 w-26 object-cover sm:h-36 sm:w-29"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between gap-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h2 className="text-[17px] leading-tight">
                              <Link to={`/product/${product.slug}`} className="hover:text-bronze">
                                {product.name}
                              </Link>
                            </h2>
                            <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-stone">
                              {line.color} · Size {line.size}
                            </p>
                            <p className="mt-1.5 text-[13px]">{formatPrice(product.price)}</p>
                          </div>
                          <p className="text-[13px] tabular-nums">
                            {formatPrice(product.price * line.quantity)}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <QuantityStepper
                            value={line.quantity}
                            onChange={(value) => updateQuantity(line.key, value)}
                            label={`Quantity for ${product.name}`}
                            size="sm"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              removeLine(line.key)
                              notify(`${product.name} removed from your bag`)
                            }}
                            className="text-[11px] uppercase tracking-[0.14em] text-stone underline underline-offset-4 transition-colors hover:text-ink"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <Link
                to="/collection"
                className="mt-8 inline-block text-[11px] uppercase tracking-[0.16em] link-underline"
              >
                Continue shopping
              </Link>
            </div>

            <aside className="lg:sticky lg:top-32 lg:self-start">
              <div className="border border-line bg-white p-6">
                <h2 className="label">Order summary</h2>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Subtotal</dt>
                    <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Shipping</dt>
                    <dd className="tabular-nums">
                      {shipping === 0 ? 'Free' : formatPrice(shipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-3 text-base">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatPrice(total)}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="btn-primary mt-6 w-full"
                >
                  Checkout
                </button>
                <p className="mt-3 text-center text-[11px] text-stone">
                  Demo store — no payment is taken
                </p>
              </div>
            </aside>
          </div>
        )}

        <section className="mt-20">
          <h2 className="border-b border-line pb-5 text-3xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {suggestions.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>

      {checkoutOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Close checkout dialog"
            onClick={() => setCheckoutOpen(false)}
            className="absolute inset-0 bg-ink/50"
            tabIndex={-1}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            className="relative w-full max-w-md bg-bone p-8 text-center"
          >
            <p className="label text-stone">Demo only</p>
            <h2 id="checkout-title" className="mt-3 text-3xl">
              Checkout is a placeholder
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              This storefront has no backend and takes no payment. In a real build, this button would
              hand the order to Shopify Checkout, Stripe or a similar provider.
            </p>
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              className="btn-primary mt-7 w-full"
            >
              Back to the bag
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
