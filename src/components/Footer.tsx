import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

export function Footer() {
  const { notify } = useStore()
  const [email, setEmail] = useState('')

  return (
    <footer className="mt-24 border-t border-line bg-sand">
      <div className="wrap grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl tracking-[0.36em]">NØVA</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
            Considered essentials made in small runs. A fictional label, built as a front-end
            portfolio demo.
          </p>

          <form
            className="mt-8 max-w-sm"
            onSubmit={(event) => {
              event.preventDefault()
              setEmail('')
              notify('Thanks — this demo does not send email.')
            }}
          >
            <label htmlFor="newsletter" className="label text-stone">
              Newsletter
            </label>
            <div className="mt-3 flex gap-2">
              <input
                id="newsletter"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="field"
              />
              <button type="submit" className="btn-primary shrink-0 px-5">
                Join
              </button>
            </div>
            <p className="mt-3 text-xs text-stone">
              Demo only — no address is stored or sent anywhere.
            </p>
          </form>
        </div>

        <nav aria-label="Shop" className="text-sm">
          <p className="label text-stone">Shop</p>
          <ul className="mt-4 space-y-2.5">
            {[
              ['All pieces', '/collection'],
              ['Outerwear', '/collection?category=Outerwear'],
              ['Knitwear', '/collection?category=Knitwear'],
              ['Shirting', '/collection?category=Shirting'],
              ['Trousers', '/collection?category=Trousers'],
              ['Accessories', '/collection?category=Accessories'],
            ].map(([label, to]) => (
              <li key={to}>
                <Link to={to} className="link-underline text-ink-soft hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help" className="text-sm">
          <p className="label text-stone">Help</p>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link to="/cart" className="link-underline text-ink-soft hover:text-ink">
                Your bag
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="link-underline text-ink-soft hover:text-ink">
                Wishlist
              </Link>
            </li>
            <li>
              <span className="text-ink-soft">Shipping &amp; returns</span>
            </li>
            <li>
              <span className="text-ink-soft">Size guide</span>
            </li>
          </ul>
        </nav>
      </div>

      <div className="wrap flex flex-col gap-2 border-t border-line py-6 text-[11px] uppercase tracking-[0.16em] text-stone sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 NØVA — fictional brand, demo project</p>
        <p>Built with React, TypeScript, Vite &amp; Tailwind CSS</p>
      </div>
    </footer>
  )
}
