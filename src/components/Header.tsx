import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { FiMenu, FiSearch, FiShoppingBag, FiHeart, FiX } from 'react-icons/fi'
import { useStore } from '../context/StoreContext'
import { useCatalog } from '../context/CatalogContext'
import { CATEGORIES } from '../data/products'
import { Drawer } from './Drawer'

const NAV = [
  { label: 'Shop all', to: '/collection' },
  { label: 'Outerwear', to: '/collection?category=Outerwear' },
  { label: 'Knitwear', to: '/collection?category=Knitwear' },
  { label: 'Shirting', to: '/collection?category=Shirting' },
  { label: 'Trousers', to: '/collection?category=Trousers' },
  { label: 'Accessories', to: '/collection?category=Accessories' },
]

export function Header() {
  const { itemCount, wishlist } = useStore()
  const { content } = useCatalog()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/collection?q=${encodeURIComponent(trimmed)}` : '/collection')
    setSearchOpen(false)
  }

  return (
    <header className="sticky top-0 z-40">
      <p className="bg-ink px-4 py-2.5 text-center text-[10px] uppercase tracking-[0.2em] text-bone sm:text-[11px] sm:tracking-[0.24em]">
        <span className="sm:hidden">{content.announcement_mobile}</span>
        <span className="hidden sm:inline">{content.announcement_desktop}</span>
      </p>

      <div className="border-b border-line bg-bone/95 backdrop-blur">
        <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 lg:h-20">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="text-ink lg:hidden"
            >
              <FiMenu size={20} />
            </button>
            <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
              {NAV.slice(0, 5).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `text-[11px] uppercase tracking-[0.16em] transition-colors hover:text-bronze ${
                      isActive && item.to === '/collection' ? 'text-bronze' : 'text-ink'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <Link
            to="/"
            aria-label="NØVA home"
            className="justify-self-center font-display text-[22px] leading-none tracking-[0.42em] text-ink sm:text-[26px]"
          >
            NØVA
          </Link>

          <div className="flex items-center justify-end gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label={searchOpen ? 'Close search' : 'Search products'}
              aria-expanded={searchOpen}
              className="text-ink transition-colors hover:text-bronze"
            >
              {searchOpen ? <FiX size={19} /> : <FiSearch size={19} />}
            </button>
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} saved`}
              className="relative hidden text-ink transition-colors hover:text-bronze sm:block"
            >
              <FiHeart size={19} />
              {wishlist.length > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-bronze px-1 text-[10px] font-medium text-bone">
                  {wishlist.length}
                </span>
              ) : null}
            </Link>
            <Link
              to="/cart"
              aria-label={`Shopping bag, ${itemCount} items`}
              className="relative text-ink transition-colors hover:text-bronze"
            >
              <FiShoppingBag size={19} />
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-medium text-bone">
                {itemCount}
              </span>
            </Link>
          </div>
        </div>

        {searchOpen ? (
          <div className="border-t border-line bg-bone">
            <form onSubmit={submitSearch} role="search" className="wrap flex items-center gap-4 py-4">
              <label htmlFor="site-search" className="label hidden text-stone sm:block">
                Search
              </label>
              <input
                ref={inputRef}
                id="site-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try “wool coat” or “cashmere”"
                className="field flex-1 border-0 border-b border-line bg-transparent px-0 py-2 focus:border-ink"
              />
              <button type="submit" className="btn-primary px-6 py-3">
                Go
              </button>
            </form>
          </div>
        ) : null}
      </div>

      <span className="sr-only" aria-live="polite">
        {itemCount === 0 ? 'Bag is empty' : `${itemCount} items in bag`}
      </span>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" side="left">
        <form onSubmit={submitSearch} role="search" className="mb-8">
          <label htmlFor="drawer-search" className="sr-only">
            Search products
          </label>
          <div className="flex items-center gap-3 border-b border-line pb-2">
            <FiSearch className="text-stone" aria-hidden="true" />
            <input
              id="drawer-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="w-full bg-transparent py-1 text-sm placeholder:text-stone focus:outline-none"
            />
          </div>
        </form>

        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="border-b border-line/70 py-3 font-display text-2xl"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 space-y-3 text-[11px] uppercase tracking-[0.18em]">
          <Link to="/wishlist" className="block">
            Wishlist ({wishlist.length})
          </Link>
          <Link to="/cart" className="block">
            Bag ({itemCount})
          </Link>
        </div>

        <p className="mt-10 text-xs leading-relaxed text-stone">
          {CATEGORIES.length} categories · Free shipping over $150 · Demo storefront
        </p>
      </Drawer>
    </header>
  )
}
