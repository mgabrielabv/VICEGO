import { motion, type HTMLMotionProps } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

type Props = HTMLMotionProps<'div'> & { interactive?: boolean }

export function Card({ className, children, interactive = false, ...props }: Props) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={cn(
        'rounded-card bg-app-surface shadow-card dark:border dark:border-app-border',
        interactive &&
          !reduced &&
          'transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-elevated',
        interactive && reduced && 'transition-shadow duration-200 hover:shadow-elevated',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}
