import { motion, type HTMLMotionProps } from 'framer-motion'
import { forwardRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

type Props = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: Variant
  size?: Size
  loading?: boolean
  children: React.ReactNode
}

const variants: Record<Variant, string> = {
  primary: 'bg-app-accent text-white shadow-accent hover:brightness-105',
  secondary:
    'bg-app-surface text-app-text border border-app-border-strong hover:border-app-accent/60 hover:bg-app-elevated',
  ghost: 'bg-transparent text-app-text hover:bg-app-text/[0.06]',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-base',
  lg: 'h-14 px-7 text-lg',
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', loading, className, children, disabled, ...props },
  ref,
) {
  const reduced = useReducedMotion()

  return (
    <motion.button
      ref={ref}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.16 }}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-chip font-semibold',
        'transition-[background-color,border-color,filter,transform] duration-200 ease-out',
        'disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          aria-hidden="true"
        />
      ) : (
        children
      )}
    </motion.button>
  )
})
