import { Link } from 'react-router-dom'
import { FiHeart } from 'react-icons/fi'
import type { Product } from '../data/products'
import { formatPrice } from '../lib/format'
import { useStore } from '../context/StoreContext'
import { Stars } from './Stars'
import { resolveImage } from '../lib/images'

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { toggleWishlist, isWishlisted, notify } = useStore()
  const saved = isWishlisted(product.id)

  return (
    <article className="group relative">
      <Link
        to={`/product/${product.slug}`}
        className="block focus-visible:outline-none"
        aria-label={`${product.name}, ${formatPrice(product.price)}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-sand">
          <img
            src={resolveImage(product.images[0], product.id)}
            alt={`${product.name}${product.colors[0] ? ` in ${product.colors[0].name}` : ''}`}
            width={1000}
            height={1250}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {product.badge ? (
            <span className="absolute left-3 top-3 bg-bone/95 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-ink">
              {product.badge}
            </span>
          ) : null}
          {product.compareAtPrice ? (
            <span className="absolute bottom-3 left-3 bg-ink px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-bone">
              Sale
            </span>
          ) : null}
        </div>
      </Link>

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
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-bone/85 text-ink backdrop-blur transition-colors hover:bg-bone"
      >
        <FiHeart size={16} className={saved ? 'fill-ink' : 'fill-none'} />
      </button>

      <div className="mt-3.5">
        <h3 className="text-[15px] leading-snug sm:text-[17px]">
          <Link to={`/product/${product.slug}`} className="hover:text-bronze">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-stone sm:text-[11px]">
          <span className="truncate">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="flex shrink-0 items-center gap-1.5">
            {product.colors.slice(0, 3).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-ink/10"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </span>
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className="text-[13px]">
            {formatPrice(product.price)}
            {product.compareAtPrice ? (
              <span className="ml-2 text-stone line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
            {product.stock === 0 ? (
              <span className="ml-2 text-[10px] uppercase tracking-[0.14em] text-bronze">
                Sold out
              </span>
            ) : null}
          </p>
          <Stars rating={product.rating} />
        </div>
      </div>
    </article>
  )
}
