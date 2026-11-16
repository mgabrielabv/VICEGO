import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../lib/cn'

type Props = HTMLMotionProps<'div'>

export function Card({ className, children, ...props }: Props) {
  return (
    <motion.div
      whileHover={{ rotateX: 2, rotateY: -2, y: -2 }}
      transition={{ type: 'spring', stiffness: 250, damping: 20 }}
      className={cn('glass rounded-card p-4 md:p-5', className)}
      {...props}
    >
      {children}
    </motion.div>
  )
}
