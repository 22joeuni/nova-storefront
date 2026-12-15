import { Link } from 'react-router-dom'

type EmptyStateProps = {
  title: string
  description: string
  actionLabel: string
  actionTo: string
}

export function EmptyState({ title, description, actionLabel, actionTo }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border border-line bg-white/60 px-6 py-20 text-center">
      <h2 className="text-3xl">{title}</h2>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">{description}</p>
      <Link to={actionTo} className="btn-primary mt-8">
        {actionLabel}
      </Link>
    </div>
  )
}
