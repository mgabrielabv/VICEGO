import { Banknote } from 'lucide-react'
import { useBcvRate } from '../hooks/useBcvRate'
import { formatBs } from '../lib/bcv'
import { cn } from '../lib/cn'
import { formatMoney } from '../lib/format'

type Props = {
  value: number
  prefix?: string
  className?: string
  secondaryClassName?: string
  /** Renders both amounts on one line instead of stacking the bolívar below. */
  inline?: boolean
}

/**
 * Shows a USD amount and its bolívar equivalent at the BCV reference rate.
 * If the rate is unavailable the USD amount is shown alone.
 */
export function DualPrice({ value, prefix = '', className, secondaryClassName, inline = false }: Props) {
  const { rate } = useBcvRate()

  if (inline) {
    return (
      <span className={cn('inline-flex flex-wrap items-baseline gap-x-1.5 tabular-nums', className)}>
        <span>{prefix}{formatMoney(value)}</span>
        {rate && (
          <span className={cn('inline-flex items-center gap-1 text-[0.85em] font-normal text-app-muted', secondaryClassName)}>
            <Banknote size={12} aria-hidden="true" />
            {prefix}{formatBs(value, rate)}
          </span>
        )}
      </span>
    )
  }

  return (
    <span className={cn('inline-flex flex-col gap-y-0.5 leading-tight', className)}>
      <span className="tabular-nums">{prefix}{formatMoney(value)}</span>
      {rate && (
        <span className={cn('inline-flex items-center gap-1 text-[11px] font-normal text-app-muted tabular-nums', secondaryClassName)}>
          <Banknote size={12} aria-hidden="true" />
          {prefix}{formatBs(value, rate)}
        </span>
      )}
    </span>
  )
}
