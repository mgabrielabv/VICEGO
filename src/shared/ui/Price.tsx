import { useBcvRate } from '../hooks/useBcvRate'
import { formatBs } from '../lib/bcv'
import { cn } from '../lib/cn'
import { formatMoney } from '../lib/format'

type Props = {
  value: number
  className?: string
  secondaryClassName?: string
  /** Renders both amounts on one line instead of stacking the bolívar below. */
  inline?: boolean
}

/**
 * Shows a USD amount and its bolívar equivalent at the BCV reference rate.
 * If the rate is unavailable the USD amount is shown alone.
 */
export function DualPrice({ value, className, secondaryClassName, inline = false }: Props) {
  const { rate } = useBcvRate()

  if (inline) {
    return (
      <span className={cn('tabular-nums', className)}>
        {formatMoney(value)}
        {rate && (
          <span className={cn('ml-1.5 text-[0.85em] font-normal text-app-muted', secondaryClassName)}>
            · {formatBs(value, rate)}
          </span>
        )}
      </span>
    )
  }

  return (
    <span className={cn('inline-flex flex-col leading-tight', className)}>
      <span className="tabular-nums">{formatMoney(value)}</span>
      {rate && (
        <span className={cn('text-[11px] font-normal text-app-muted tabular-nums', secondaryClassName)}>
          {formatBs(value, rate)}
        </span>
      )}
    </span>
  )
}
