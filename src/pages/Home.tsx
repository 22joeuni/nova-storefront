import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { ProductCard } from '../components/ProductCard'
import { products } from '../data/products'

const CATEGORY_TILES = [
  { name: 'Outerwear', image: '/img/alto-coat-2.jpg', copy: 'Coats and layers' },
  { name: 'Knitwear', image: '/img/halden-crew-1.jpg', copy: 'Merino and cashmere' },
  { name: 'Shirting', image: '/img/nord-shirt-1.jpg', copy: 'Poplin and silk' },
  { name: 'Trousers', image: '/img/lumen-wide-3.jpg', copy: 'Wool and tencel' },
  { name: 'Accessories', image: '/img/orbit-tote-1.jpg', copy: 'Leather and wool' },
]

const VALUES = [
  { title: 'Made in small runs', copy: 'Short production cycles, no overstock.' },
  { title: 'Free shipping over $150', copy: 'Carbon-offset delivery in 2–4 days.' },
  { title: '30-day returns', copy: 'Unworn, tags on, no questions.' },
  { title: 'Repairs, not replacements', copy: 'Send it back and we mend it.' },
]

export function Home() {
  const featured = products.filter((product) => product.featured).slice(0, 4)

  return (
    <>
      <Seo
        title="NØVA — Considered essentials, made in small runs"
        description="NØVA is a fictional modern lifestyle label and a front-end portfolio demo. Outerwear, knitwear, shirting, trousers and accessories in a quiet, minimal storefront."
        path="/"
      />

      <section className="relative">
        <div className="relative h-[72vh] min-h-[480px] w-full overflow-hidden bg-sand lg:h-[78vh]">
          <img
            src="/img/hero-1.jpg"
            alt="Three models wearing camel and cream outerwear against a warm neutral backdrop"
            width={1800}
            height={1000}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-ink/25 to-transparent" />
          <div className="absolute inset-0 flex items-end">
            <div className="wrap pb-12 text-bone sm:pb-16 lg:pb-20">
              <p className="label text-bone/80">Autumn / Winter 2026</p>
              <h1 className="mt-5 max-w-2xl font-display text-[2.75rem] leading-[1.03] sm:text-6xl lg:text-[4.5rem]">
                Quietly built,
                <br />
                worn for years.
              </h1>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-bone/85">
                A small collection of coats, knitwear and leather, cut from cloth that gets better
                with use. This is a demo storefront, built as a front-end portfolio piece.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link to="/collection" className="btn-primary bg-bone text-ink hover:bg-sand">
                  Shop the collection
                </Link>
                <Link
                  to="/collection?category=Outerwear"
                  className="btn-ghost border-bone/50 text-bone hover:bg-bone hover:text-ink"
                >
                  New outerwear
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Store services" className="border-b border-line bg-white/50">
        <ul className="wrap grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
          {VALUES.map((value) => (
            <li key={value.title} className="border-b border-line py-6 lg:border-b-0 lg:px-6 lg:first:pl-0">
              <p className="text-[11px] uppercase tracking-[0.16em]">{value.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-stone">{value.copy}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap py-20 lg:py-28">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="label text-stone">Five categories</p>
            <h2 className="mt-3 text-4xl lg:text-5xl">Shop by category</h2>
          </div>
          <Link
            to="/collection"
            className="hidden text-[11px] uppercase tracking-[0.18em] text-ink link-underline sm:inline-block"
          >
            View all 14 pieces
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {CATEGORY_TILES.map((tile) => (
            <Link
              key={tile.name}
              to={`/collection?category=${tile.name}`}
              className={`group relative block overflow-hidden bg-sand ${
                tile.name === 'Accessories'
                  ? 'col-span-2 aspect-[16/10] lg:col-span-1 lg:aspect-[3/4]'
                  : 'aspect-[3/4]'
              }`}
            >
              <img
                src={tile.image}
                alt={`${tile.name} collection`}
                width={1000}
                height={1250}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-bone drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]">
                <p className="font-display text-xl leading-none">{tile.name}</p>
                <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-bone/85">
                  {tile.copy}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white/60 py-20 lg:py-28">
        <div className="wrap">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="label text-stone">Selected</p>
              <h2 className="mt-3 text-4xl lg:text-5xl">The pieces we reach for</h2>
            </div>
            <Link
              to="/collection"
              className="hidden text-[11px] uppercase tracking-[0.18em] text-ink link-underline sm:inline-block"
            >
              All pieces
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
        </div>
      </section>

      <section className="wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <div className="order-2 lg:order-1">
          <p className="label text-stone">The atelier</p>
          <h2 className="mt-4 text-4xl leading-tight lg:text-5xl">
            Fewer pieces, made properly, kept longer.
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft">
            NØVA is a fictional label built for this demo, but the idea behind it is real: a
            storefront should get out of the way. No countdown timers, no urgency, no carousel that
            moves on its own. Clear categories, honest product pages, and a bag that remembers what
            you put in it.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
            Everything you see here is client-side React — the cart and wishlist live in your
            browser, and the checkout is a deliberate placeholder.
          </p>
          <Link to="/collection" className="btn-ghost mt-9">
            Browse the collection
          </Link>
        </div>
        <div className="order-1 aspect-[4/3] overflow-hidden bg-sand lg:order-2 lg:aspect-[4/5]">
          <img
            src="/img/story-2.jpg"
            alt="Hands guiding fabric through a sewing machine in an atelier"
            width={1800}
            height={1000}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      <section className="bg-ink py-20 text-bone lg:py-28">
        <div className="wrap max-w-4xl text-center">
          <p className="label text-bone/60">Our position</p>
          <blockquote className="mt-6 font-display text-3xl leading-snug sm:text-4xl lg:text-[2.75rem]">
            “Nothing here is designed to be noticed. It is designed to be worn.”
          </blockquote>
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-bone/60">
            NØVA — fictional brand, demo project
          </p>
        </div>
      </section>
    </>
  )
}
