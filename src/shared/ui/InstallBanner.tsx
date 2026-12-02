import { X } from 'lucide-react'
import { useInstallPrompt } from '../lib/useInstallPrompt'

export function InstallBanner() {
  const { showBanner, canPrompt, install, dismiss } = useInstallPrompt()
  if (!showBanner) return null

  return (
    <div
      className="flex items-center gap-3 rounded-card bg-app-surface px-4 py-2.5 text-sm shadow-card dark:border dark:border-app-border"
      role="status"
      aria-label="Instalar aplicación"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 text-app-accent" aria-hidden="true">
        <path d="M8 2v8m0 0L5 7m3 3 3-3M3 12.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="flex-1 truncate text-app-text">Instala VICE para acceso rápido</span>
      <button
        type="button"
        onClick={() => void install()}
        disabled={!canPrompt}
        title={!canPrompt ? 'Disponible cuando el navegador lo permita' : undefined}
        className="shrink-0 rounded-chip bg-app-accent px-3 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Instalar
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Cerrar aviso de instalación"
        className="shrink-0 rounded-input p-1 text-app-muted transition-colors hover:text-app-text"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}
