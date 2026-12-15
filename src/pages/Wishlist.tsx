import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { EmptyState } from '../components/EmptyState'
import { ProductCard } from '../components/ProductCard'
import { useStore } from '../context/StoreContext'
import { useCatalog } from '../context/CatalogContext'
import { pluralize } from '../lib/format'

export function Wishlist() {
  const { wishlist } = useStore()
  const { byId } = useCatalog()
  const saved = wishlist
    .map((id) => byId(id))
    .filter((product): product is NonNullable<typeof product> => Boolean(product))

  return (
    <>
      <Seo
        title="Wishlist — NØVA"
        description="Pieces you have saved from the NØVA collection. The wishlist is stored in your browser."
        path="/wishlist"
        noindex
      />

      <div className="wrap pb-20 pt-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />

        <div className="mt-6 flex items-end justify-between gap-4 border-b border-line pb-6">
          <h1 className="text-4xl leading-none lg:text-5xl">Wishlist</h1>
          <p className="text-xs uppercase tracking-[0.16em] text-stone">
            {saved.length} {pluralize(saved.length, 'piece')}
          </p>
        </div>

        {saved.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="Nothing saved yet"
              description="Tap the heart on any piece and it will stay here, even after you close the tab."
              actionLabel="Find something to save"
              actionTo="/collection"
            />
          </div>
        ) : (
          <>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {saved.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Link
              to="/collection"
              className="mt-12 inline-block text-[11px] uppercase tracking-[0.16em] link-underline"
            >
              Continue shopping
            </Link>
          </>
        )}
      </div>
    </>
  )
}
