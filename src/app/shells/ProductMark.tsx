import logoGo from '../../assets/brand/logo_vicego.png'
import logoRides from '../../assets/brand/logo_vicerides.png'
import { cn } from '../../shared/lib/cn'

type Props = {
  variant: 'go' | 'rides'
  compact?: boolean
  className?: string
}

/**
 * Official product wordmark. Uses the exported brand artwork so ViceGo and
 * ViceRides stay visually consistent everywhere in the VICE ecosystem.
 */
export function ProductMark({ variant, compact = false, className }: Props) {
  const isGo = variant === 'go'

  return (
    <span className={cn('inline-flex items-center', className)}>
      <img
        src={isGo ? logoGo : logoRides}
        alt={isGo ? 'ViceGO' : 'ViceRides'}
        decoding="async"
        className={cn('w-auto object-contain', compact ? 'h-[22px]' : 'h-[30px]')}
      />
    </span>
  )
}
