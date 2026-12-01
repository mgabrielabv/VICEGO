import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../lib/cn'

type Props = HTMLMotionProps<'div'> & { interactive?: boolean }

export function Card({ className, children, interactive = false, ...props }: Props) {
  return (
    <motion.div
      className={cn(
        'rounded-card bg-app-surface border border-app-border shadow-card',
        interactive && 'transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-elevated',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}
