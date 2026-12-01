import { AlertCircle } from 'lucide-react'
import { Button } from './Button'

export function ErrorState({
  message,
  onRetry,
  title = 'Algo salió mal',
}: {
  message: string
  onRetry?: () => void
  title?: string
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-card border border-app-danger/30 bg-app-danger/[0.06] px-6 py-10 text-center"
      role="alert"
    >
      <AlertCircle className="mb-3 text-app-danger" size={26} aria-hidden="true" />
      <h2 className="font-display text-lg text-app-text">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-app-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
