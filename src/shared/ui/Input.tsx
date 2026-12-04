import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../lib/cn'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  hint?: string
  hintTone?: 'muted' | 'success' | 'danger'
  error?: string
  leading?: ReactNode
  trailing?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, hint, hintTone = 'muted', error, leading, trailing, className, id, ...props },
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
      <div className="relative">
        {leading && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-app-muted" aria-hidden="true">
            {leading}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error && inputId ? `${inputId}-error` : undefined}
          className={cn(
            'w-full h-12 rounded-input bg-app-elevated border border-transparent px-4 text-base text-app-text',
            'placeholder:text-app-muted outline-none transition-all duration-200',
            'focus:bg-app-surface focus:border-app-accent focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_16%,transparent)]',
            leading ? 'pl-11' : undefined,
            trailing ? 'pr-11' : undefined,
            error && 'border-app-danger bg-app-surface',
            className,
          )}
          {...props}
        />
        {trailing && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-app-muted">{trailing}</span>
        )}
      </div>
      {error ? (
        <p id={inputId ? `${inputId}-error` : undefined} className="text-xs text-app-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p
          className={cn(
            'text-xs',
            hintTone === 'success'
              ? 'text-app-success'
              : hintTone === 'danger'
                ? 'text-app-danger'
                : 'text-app-muted',
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
})
