import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-app-border bg-app-surface px-6 py-12 text-center">
      {icon && (
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-card bg-app-accent/10 text-app-accent">
          {icon}
        </div>
      )}
      <h2 className="font-display text-lg text-app-text">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-app-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
