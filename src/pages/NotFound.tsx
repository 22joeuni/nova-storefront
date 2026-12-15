import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'

export function NotFound() {
  return (
    <div className="wrap flex flex-col items-center py-32 text-center">
      <Seo
        title="Page not found — NØVA"
        description="This page does not exist in the NØVA demo storefront."
        noindex
      />
      <p className="label text-stone">404</p>
      <h1 className="mt-4 text-5xl">This page is not in the collection</h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
        The link may be old, or the piece may have been removed. The shop is still open.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          Back home
        </Link>
        <Link to="/collection" className="btn-ghost">
          Shop all pieces
        </Link>
      </div>
    </div>
  )
}
