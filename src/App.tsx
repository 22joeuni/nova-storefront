import { Suspense, lazy } from 'react'
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { CatalogProvider } from './context/CatalogContext'
import { StoreProvider } from './context/StoreContext'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'

// Route-level code splitting: Home ships in the initial bundle, the rest load on demand.
const Collection = lazy(() => import('./pages/Collection').then((m) => ({ default: m.Collection })))
const ProductDetail = lazy(() =>
  import('./pages/ProductDetail').then((m) => ({ default: m.ProductDetail })),
)
const Cart = lazy(() => import('./pages/Cart').then((m) => ({ default: m.Cart })))
const Wishlist = lazy(() => import('./pages/Wishlist').then((m) => ({ default: m.Wishlist })))
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })))
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })))

function RouteFallback() {
  return (
    <div className="wrap py-32 text-center">
      <p className="label text-stone">Loading</p>
    </div>
  )
}

// The single-file build is opened from disk (file://), where path-based routing
// has no server to resolve it, so that build swaps in hash routing.
const Router: React.ComponentType<{ children: React.ReactNode }> =
  import.meta.env.VITE_HASH_ROUTER === '1' ? HashRouter : BrowserRouter

export default function App() {
  return (
    <HelmetProvider>
      <CatalogProvider>
        <StoreProvider>
          <Router>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* The admin sits outside the shop layout: no header, bag or footer. */}
                <Route path="/admin" element={<Admin />} />
                <Route element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="/collection" element={<Collection />} />
                  <Route path="/search" element={<Collection />} />
                  <Route path="/product/:slug" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </Router>
        </StoreProvider>
      </CatalogProvider>
    </HelmetProvider>
  )
}
