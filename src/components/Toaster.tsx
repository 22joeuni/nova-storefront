import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

export function Toaster() {
  const { toasts, dismissToast } = useStore()

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-4 bottom-6 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-8 sm:items-end"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-4 bg-ink px-5 py-4 text-bone shadow-xl"
        >
          <p className="text-[13px]">{toast.message}</p>
          <div className="flex shrink-0 items-center gap-4">
            {toast.actionTo && toast.actionLabel ? (
              <Link
                to={toast.actionTo}
                onClick={() => dismissToast(toast.id)}
                className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4"
              >
                {toast.actionLabel}
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-stone transition-colors hover:text-bone"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
