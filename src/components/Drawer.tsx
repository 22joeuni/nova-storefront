import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type DrawerProps = {
  open: boolean
  onClose: () => void
  title: string
  side?: 'left' | 'right'
  children: ReactNode
}

export function Drawer({ open, onClose, title, side = 'right', children }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    panelRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/40 backdrop-blur-[2px]"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`absolute top-0 flex h-full w-[88%] max-w-md flex-col bg-bone shadow-2xl outline-none ${
          side === 'left' ? 'left-0' : 'right-0'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <p className="label">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] uppercase tracking-[0.2em] text-stone transition-colors hover:text-ink"
          >
            Close
          </button>
        </div>
        <div className="hide-scrollbar flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  )
}
