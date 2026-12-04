import { forwardRef, type SelectHTMLAttributes } from 'react'
import { cn } from '../lib/cn'

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string
  hint?: string
  error?: string
}

export const Select = forwardRef<HTMLSelectElement, Props>(function Select(
  { label, hint, error, className, id, children, ...props },
  ref,
) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-app-text">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && inputId ? `${inputId}-error` : undefined}
        className={cn(
          'w-full h-12 rounded-input bg-app-elevated border border-transparent px-4 text-base text-app-text',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/70 focus-visible:border-app-accent/40',
          'transition-all duration-200 disabled:opacity-50',
          error && 'ring-2 ring-rose-500/60 border-rose-500/40',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={inputId ? `${inputId}-error` : undefined} role="alert" className="text-xs text-rose-400">
          {error}
        </p>
      )}
      {hint && !error && <p className="text-xs text-app-muted">{hint}</p>}
    </div>
  )
})
