import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiCheck, FiEdit2, FiExternalLink, FiLogOut, FiPlus, FiTrash2 } from 'react-icons/fi'
import { Seo } from '../components/Seo'
import { useCatalog } from '../context/CatalogContext'
import { useAdminSession } from '../hooks/useAdminSession'
import { deleteProduct, saveContent } from '../lib/catalog'
import { CONTENT_FIELDS, CONTENT_GROUPS } from '../data/content'
import type { SiteContent } from '../data/content'
import type { Product } from '../data/products'
import { formatPrice } from '../lib/format'
import { resolveImage } from '../lib/images'
import { AdminProductForm } from './AdminProductForm'

function AdminBar({
  email,
  signedIn,
  onSignOut,
}: {
  email: string
  signedIn: boolean
  onSignOut: () => void
}) {
  return (
    <header className="border-b border-ink bg-ink text-bone">
      <div className="wrap flex flex-wrap items-center justify-between gap-3 py-3.5">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-lg tracking-[0.32em]">NØVA</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-bone/60">Shop admin</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.16em]">
          <Link to="/" className="flex items-center gap-1.5 text-bone/80 hover:text-bone">
            <FiExternalLink size={13} aria-hidden="true" /> View site
          </Link>
          {signedIn ? (
            <>
              <span className="hidden text-bone/50 sm:inline">{email}</span>
              <button type="button" onClick={onSignOut} className="flex items-center gap-1.5 text-bone/80 hover:text-bone">
                <FiLogOut size={13} aria-hidden="true" /> Sign out
              </button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  )
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`border border-line bg-white p-6 sm:p-8 ${className}`}>{children}</div>
}

function SetupNotice() {
  return (
    <Panel className="mx-auto max-w-xl">
      <h1 className="text-3xl">Not connected yet</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        This build has no database address, so there is nothing to edit here. The storefront is
        running from its bundled catalogue and works normally.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        To switch it on, set <code className="bg-sand px-1">VITE_SUPABASE_URL</code> and{' '}
        <code className="bg-sand px-1">VITE_SUPABASE_ANON_KEY</code> before building. The setup
        guide in <code className="bg-sand px-1">supabase/README.md</code> covers it.
      </p>
      <Link to="/" className="btn-primary mt-7">
        Back to the storefront
      </Link>
    </Panel>
  )
}

function LoginCard({
  onSubmit,
  error,
  busy,
}: {
  onSubmit: (email: string, password: string) => void
  error: string | null
  busy: boolean
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <Panel className="mx-auto max-w-md">
      <h1 className="text-3xl">Sign in</h1>
      <p className="mt-2 text-sm text-ink-soft">This page is for the shop owner only.</p>
      <form
        className="mt-7 space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(email, password)
        }}
      >
        <div>
          <label htmlFor="admin-email" className="label text-stone">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field mt-2"
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="label text-stone">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field mt-2"
          />
        </div>
        {error ? (
          <p role="alert" className="border border-bronze/40 bg-bronze/5 px-4 py-3 text-sm text-bronze">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-xs leading-relaxed text-stone">
        Forgotten the password? It is reset from the Supabase dashboard, under Authentication →
        Users. There is no reset link on this page.
      </p>
    </Panel>
  )
}

function NotEditor({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  return (
    <Panel className="mx-auto max-w-xl">
      <h1 className="text-3xl">No editing rights</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        You are signed in as <span className="text-ink">{email}</span>, but that account is not on
        the shop's editor list. Ask the owner to add it, or sign in with the owner account.
      </p>
      <button type="button" onClick={onSignOut} className="btn-ghost mt-7">
        Sign out
      </button>
    </Panel>
  )
}

function ProductRow({
  product,
  onEdit,
  onDeleted,
}: {
  product: Product
  onEdit: () => void
  onDeleted: (message: string) => void
}) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { refresh } = useCatalog()

  return (
    <li className="flex flex-col gap-4 border-b border-line py-5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        {product.images[0] ? (
          <img
            src={resolveImage(product.images[0], product.id)}
            alt=""
            className="h-20 w-16 shrink-0 border border-line object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-20 w-16 shrink-0 items-center justify-center border border-dashed border-line text-[10px] uppercase tracking-[0.14em] text-stone">
            No photo
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-[15px]">{product.name || 'Untitled piece'}</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-stone">
            {product.category} · {formatPrice(product.price)}
            {product.featured ? ' · Featured' : ''}
          </p>
          <p className="mt-1 text-xs text-stone">
            {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
            {product.badge ? ` · ${product.badge}` : ''}
          </p>
          {error ? <p className="mt-1 text-xs text-bronze">{error}</p> : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {confirming ? (
          <>
            <span className="text-xs text-bronze">Delete this piece?</span>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setError(null)
                try {
                  await deleteProduct(product.id)
                  await refresh()
                  onDeleted(`Deleted ${product.name || 'the piece'}.`)
                } catch (cause) {
                  setError(cause instanceof Error ? cause.message : 'Could not delete that piece.')
                  setBusy(false)
                  setConfirming(false)
                }
              }}
              className="bg-bronze px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-bone disabled:opacity-50"
            >
              {busy ? 'Deleting…' : 'Delete'}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="border border-line px-4 py-2.5 text-[10px] uppercase tracking-[0.16em]"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onEdit}
              className="flex items-center gap-1.5 border border-line px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] hover:border-ink"
            >
              <FiEdit2 size={12} aria-hidden="true" /> Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${product.name}`}
              className="flex items-center gap-1.5 border border-line px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-stone hover:border-bronze hover:text-bronze"
            >
              <FiTrash2 size={12} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </li>
  )
}

function ContentForm({ onSaved }: { onSaved: (message: string) => void }) {
  const { content, refresh } = useCatalog()
  const [draft, setDraft] = useState<SiteContent>(content)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dirty = useMemo(
    () => CONTENT_FIELDS.some((field) => draft[field.key] !== content[field.key]),
    [draft, content],
  )

  return (
    <form
      className="mt-8 space-y-10"
      onSubmit={async (event) => {
        event.preventDefault()
        setBusy(true)
        setError(null)
        try {
          await saveContent(draft)
          await refresh()
          onSaved('Site text saved. Every visitor sees it now.')
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : 'Could not save the text.')
        } finally {
          setBusy(false)
        }
      }}
    >
      {CONTENT_GROUPS.map((group) => (
        <fieldset key={group} className="border border-line bg-white p-6 sm:p-8">
          <legend className="label px-2 text-stone">{group}</legend>
          <div className="space-y-5">
            {CONTENT_FIELDS.filter((field) => field.group === group).map((field) => (
              <div key={field.key}>
                <label htmlFor={`content-${field.key}`} className="label text-stone">
                  {field.label}
                </label>
                {field.multiline ? (
                  <textarea
                    id={`content-${field.key}`}
                    rows={field.rows ?? 3}
                    value={draft[field.key]}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, [field.key]: event.target.value }))
                    }
                    className="field mt-2 leading-relaxed"
                  />
                ) : (
                  <input
                    id={`content-${field.key}`}
                    type="text"
                    value={draft[field.key]}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, [field.key]: event.target.value }))
                    }
                    className="field mt-2"
                  />
                )}
                {field.help ? <p className="mt-1.5 text-xs text-stone">{field.help}</p> : null}
              </div>
            ))}
          </div>
        </fieldset>
      ))}

      {error ? (
        <p role="alert" className="border border-bronze/40 bg-bronze/5 px-4 py-3 text-sm text-bronze">
          {error}
        </p>
      ) : null}

      <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-line bg-bone/95 py-4 backdrop-blur">
        <p className="text-xs text-stone">
          {dirty ? 'Unsaved changes' : 'Everything here is saved.'}
        </p>
        <button type="submit" disabled={busy || !dirty} className="btn-primary">
          {busy ? 'Saving…' : 'Save text'}
        </button>
      </div>
    </form>
  )
}

function Workspace() {
  const { products, loading, error, refresh } = useCatalog()
  const [tab, setTab] = useState<'products' | 'text'>('products')
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (editing) {
    return (
      <AdminProductForm
        product={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={async (message) => {
          setEditing(null)
          setNotice(message)
          await refresh()
        }}
      />
    )
  }

  return (
    <div>
      {notice ? (
        <p className="mb-6 flex items-center gap-2 border border-forest/30 bg-forest/5 px-4 py-3 text-sm text-forest">
          <FiCheck size={15} aria-hidden="true" /> {notice}
        </p>
      ) : null}
      {error ? (
        <p className="mb-6 border border-bronze/40 bg-bronze/5 px-4 py-3 text-sm text-bronze">
          {error} The page is showing the last copy it could load.
        </p>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl leading-none">Your shop</h1>
          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-stone">
            {loading ? 'Loading from the database…' : `${products.length} pieces · changes go live immediately`}
          </p>
        </div>
        <div className="flex gap-2">
          {(['products', 'text'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              aria-pressed={tab === value}
              className={`border px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] ${
                tab === value ? 'border-ink bg-ink text-bone' : 'border-line bg-white hover:border-ink'
              }`}
            >
              {value === 'products' ? 'Products' : 'Site text'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'products' ? (
        <div className="mt-8">
          <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
            <p className="label text-stone">Catalogue</p>
            <button type="button" onClick={() => setEditing('new')} className="btn-primary py-3">
              <FiPlus size={14} aria-hidden="true" /> New piece
            </button>
          </div>
          {products.length === 0 ? (
            <p className="py-10 text-sm text-stone">
              The catalogue is empty. Add the first piece to put something in the shop.
            </p>
          ) : (
            <ul>
              {products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  onEdit={() => setEditing(product)}
                  onDeleted={(message) => setNotice(message)}
                />
              ))}
            </ul>
          )}
        </div>
      ) : (
        <ContentForm onSaved={(message) => setNotice(message)} />
      )}
    </div>
  )
}

export function Admin() {
  const { status, email, error, signIn, signOut } = useAdminSession()

  return (
    <div className="min-h-screen bg-bone">
      <Seo
        title="Shop admin — NØVA"
        description="Private editor for the NØVA storefront."
        path="/admin"
        noindex
      />
      <AdminBar email={email} signedIn={status === 'editor'} onSignOut={signOut} />
      <main className="wrap py-10 lg:py-14">
        {status === 'unconfigured' ? <SetupNotice /> : null}
        {status === 'loading' ? <p className="text-sm text-stone">Opening the admin…</p> : null}
        {status === 'signed-out' ? (
          <LoginCard onSubmit={(value, password) => void signIn(value, password)} error={error} busy={false} />
        ) : null}
        {status === 'checking' ? (
          <p className="text-sm text-stone">Checking your access…</p>
        ) : null}
        {status === 'not-editor' ? <NotEditor email={email} onSignOut={() => void signOut()} /> : null}
        {status === 'editor' ? <Workspace /> : null}
        {status !== 'editor' && status !== 'unconfigured' ? (
          <p className="mt-10 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-stone hover:text-ink"
            >
              <FiArrowLeft size={13} aria-hidden="true" /> Back to the storefront
            </Link>
          </p>
        ) : null}
      </main>
    </div>
  )
}
