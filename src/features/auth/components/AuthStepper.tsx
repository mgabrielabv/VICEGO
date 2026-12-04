import { Check } from 'lucide-react'
import { cn } from '../../../shared/lib/cn'

type Props = {
  steps: string[]
  current: number
  label: string
}

/**
 * Stepper compacto del registro (Cuenta → Seguridad → Perfil), basado en
 * `stich/vice_completar_perfil`. Marca los pasos completados y el activo.
 */
export function AuthStepper({ steps, current, label }: Props) {
  return (
    <nav aria-label={label} className="flex items-center gap-2">
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current

        return (
          <div
            key={step}
            className="flex min-w-0 flex-1 items-center gap-1.5 last:flex-none"
            aria-current={active ? 'step' : undefined}
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold tabular-nums transition-colors',
                done && 'bg-app-accent text-white',
                active && 'border-2 border-app-accent bg-app-surface text-app-accent',
                !done && !active && 'border border-app-border-strong bg-app-elevated text-app-muted',
              )}
            >
              {done ? <Check size={13} strokeWidth={3} /> : String(index + 1).padStart(2, '0')}
            </span>
            <span
              className={cn(
                'truncate text-[10px] font-semibold uppercase tracking-[0.08em] sm:text-[11px]',
                active ? 'text-app-text' : done ? 'text-app-accent' : 'text-app-muted',
              )}
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'h-0.5 min-w-2 flex-1 rounded-full transition-colors',
                  index < current ? 'bg-app-accent' : 'bg-app-border-strong',
                )}
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}
