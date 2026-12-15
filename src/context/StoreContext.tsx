import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { readJSON, writeJSON } from '../lib/storage'
import { useCatalog } from './CatalogContext'

const CART_KEY = 'nova.cart.v1'
const WISHLIST_KEY = 'nova.wishlist.v1'
export const FREE_SHIPPING_THRESHOLD = 150
export const SHIPPING_FLAT_RATE = 12

export type CartLine = {
  /** productId + size + color, so the same product in two sizes is two lines. */
  key: string
  productId: string
  size: string
  color: string
  quantity: number
}

export type Toast = {
  id: number
  message: string
  actionLabel?: string
  actionTo?: string
}

type State = {
  lines: CartLine[]
  wishlist: string[]
}

type Action =
  | { type: 'add'; line: CartLine }
  | { type: 'quantity'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }
  | { type: 'wishlist/toggle'; productId: string }
  | { type: 'wishlist/remove'; productId: string }

function lineKey(productId: string, size: string, color: string): string {
  return `${productId}::${size}::${color}`
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add': {
      const existing = state.lines.find((line) => line.key === action.line.key)
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((line) =>
            line.key === action.line.key
              ? { ...line, quantity: Math.min(10, line.quantity + action.line.quantity) }
              : line,
          ),
        }
      }
      return { ...state, lines: [...state.lines, action.line] }
    }
    case 'quantity': {
      if (action.quantity < 1) {
        return { ...state, lines: state.lines.filter((line) => line.key !== action.key) }
      }
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.key === action.key ? { ...line, quantity: Math.min(10, action.quantity) } : line,
        ),
      }
    }
    case 'remove':
      return { ...state, lines: state.lines.filter((line) => line.key !== action.key) }
    case 'clear':
      return { ...state, lines: [] }
    case 'wishlist/toggle':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.productId)
          ? state.wishlist.filter((id) => id !== action.productId)
          : [action.productId, ...state.wishlist],
      }
    case 'wishlist/remove':
      return { ...state, wishlist: state.wishlist.filter((id) => id !== action.productId) }
    default:
      return state
  }
}

type StoreValue = {
  lines: CartLine[]
  wishlist: string[]
  itemCount: number
  subtotal: number
  shipping: number
  total: number
  freeShippingRemaining: number
  toasts: Toast[]
  addToCart: (productId: string, size: string, color: string, quantity?: number) => void
  updateQuantity: (key: string, quantity: number) => void
  removeLine: (key: string) => void
  clearCart: () => void
  toggleWishlist: (productId: string) => void
  removeFromWishlist: (productId: string) => void
  isWishlisted: (productId: string) => boolean
  notify: (message: string, action?: { label: string; to: string }) => void
  dismissToast: (id: number) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const { byId } = useCatalog()
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    lines: readJSON<CartLine[]>(CART_KEY, []).filter((line) => !!byId(line.productId)),
    wishlist: readJSON<string[]>(WISHLIST_KEY, []).filter((id) => !!byId(id)),
  }))
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastId = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    writeJSON(CART_KEY, state.lines)
  }, [state.lines])

  useEffect(() => {
    writeJSON(WISHLIST_KEY, state.wishlist)
  }, [state.wishlist])

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (message: string, action?: { label: string; to: string }) => {
      toastId.current += 1
      const id = toastId.current
      setToasts((current) => [
        ...current.slice(-2),
        { id, message, actionLabel: action?.label, actionTo: action?.to },
      ])
      const timer = window.setTimeout(() => dismissToast(id), 4200)
      timers.current.push(timer)
    },
    [dismissToast],
  )

  const addToCart = useCallback(
    (productId: string, size: string, color: string, quantity = 1) => {
      dispatch({
        type: 'add',
        line: { key: lineKey(productId, size, color), productId, size, color, quantity },
      })
      notify('Added to your bag', { label: 'View bag', to: '/cart' })
    },
    [notify],
  )

  const value = useMemo<StoreValue>(() => {
    const subtotal = state.lines.reduce((sum, line) => {
      const product = byId(line.productId)
      return sum + (product ? product.price * line.quantity : 0)
    }, 0)
    const itemCount = state.lines.reduce((sum, line) => sum + line.quantity, 0)
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE

    return {
      lines: state.lines,
      wishlist: state.wishlist,
      itemCount,
      subtotal,
      shipping,
      total: subtotal + shipping,
      freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
      toasts,
      addToCart,
      updateQuantity: (key, quantity) => dispatch({ type: 'quantity', key, quantity }),
      removeLine: (key) => dispatch({ type: 'remove', key }),
      clearCart: () => dispatch({ type: 'clear' }),
      toggleWishlist: (productId) => dispatch({ type: 'wishlist/toggle', productId }),
      removeFromWishlist: (productId) => dispatch({ type: 'wishlist/remove', productId }),
      isWishlisted: (productId) => state.wishlist.includes(productId),
      notify,
      dismissToast,
    }
  }, [state, toasts, addToCart, notify, dismissToast, byId])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside <StoreProvider>')
  return context
}
