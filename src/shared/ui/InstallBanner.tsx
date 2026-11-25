import { Download, X } from 'lucide-react'
import { useInstallPrompt } from '../lib/useInstallPrompt'

export function InstallBanner() {
  const { showBanner, canPrompt, install, dismiss } = useInstallPrompt()
  if (!showBanner) return null

  return (
    <div
      className="flex items-center gap-3 px-3 py-2 rounded-input border border-vice-cyan/20 bg-vice-bg/70 backdrop-blur-md text-sm"
      role="status"
      aria-label="Instalar aplicación"
    >
      <Download size={14} className="text-vice-cyan shrink-0" aria-hidden="true" />
      <span className="text-vice-text/90 flex-1 truncate">Instala Vice para acceso rápido</span>
      <button
        type="button"
        onClick={() => void install()}
        disabled={!canPrompt}
        title={!canPrompt ? 'Disponible cuando el navegador lo permita' : undefined}
        className="shrink-0 px-2.5 py-1 rounded-chip text-xs font-semibold bg-vice-cyan/15 text-vice-cyan hover:bg-vice-cyan/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Instalar
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Cerrar aviso de instalación"
        className="shrink-0 p-1 rounded-input text-vice-muted hover:text-vice-text hover:bg-white/5"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}
