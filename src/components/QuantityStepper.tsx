type QuantityStepperProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label: string
  size?: 'sm' | 'md'
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  label,
  size = 'md',
}: QuantityStepperProps) {
  const buttonClass =
    'flex items-center justify-center text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-30'
  const dimensions = size === 'sm' ? 'h-9 w-9 text-sm' : 'h-12 w-12 text-base'

  return (
    <div className="inline-flex items-center border border-line bg-white" role="group" aria-label={label}>
      <button
        type="button"
        className={`${buttonClass} ${dimensions}`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        −
      </button>
      <span
        aria-live="polite"
        className={`${size === 'sm' ? 'min-w-8' : 'min-w-10'} text-center text-sm tabular-nums`}
      >
        {value}
      </span>
      <button
        type="button"
        className={`${buttonClass} ${dimensions}`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        +
      </button>
    </div>
  )
}
