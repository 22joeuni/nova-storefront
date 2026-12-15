import { FiStar } from 'react-icons/fi'

export function Stars({ rating, className = '' }: { rating: number; className?: string }) {
  const filled = Math.round(rating)
  return (
    <span
      role="img"
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      className={`inline-flex items-center gap-0.5 ${className}`}
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <FiStar
          key={index}
          size={12}
          aria-hidden="true"
          className={index < filled ? 'fill-ink text-ink' : 'fill-none text-line'}
        />
      ))}
    </span>
  )
}
