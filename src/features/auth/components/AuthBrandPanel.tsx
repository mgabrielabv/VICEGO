import { useTranslation } from 'react-i18next'
import logoGo from '../../../assets/brand/logo_vicego.png'
import logoRides from '../../../assets/brand/logo_vicerides.png'

/**
 * Panel de marca del acceso VICE (`stich/vice_acceso`): propuesta de valor,
 * los dos productos y el concepto de cuenta única.
 */
export function AuthBrandPanel() {
  const { t } = useTranslation()

  return (
    <section className="relative overflow-hidden rounded-card border border-white/10 bg-[#090817] p-5 text-[#faf8f7] shadow-elevated sm:p-6 md:p-8">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-[#FF3D91]/25 blur-[80px]" />
        <div className="absolute -bottom-28 -right-16 h-72 w-72 rounded-full bg-[#7C3AED]/30 blur-[90px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(255,255,255,0.08),transparent_55%)]" />
      </div>

      <div className="relative flex flex-col gap-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#28D8D0]">
          {t('auth.heroEyebrow')}
        </p>

        <div className="space-y-3">
          <h2 className="font-display text-3xl leading-[1.08] text-[#faf8f7] text-balance md:text-4xl">
            {t('auth.heroTitle')}
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-[#b8b2cc] text-pretty">
            {t('auth.heroSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <div className="rounded-xl border border-[#fff4e8] bg-[#fffaf3] p-3 shadow-[0_8px_24px_rgba(255,255,255,0.12)] sm:p-4">
            <img
              src={logoGo}
              alt="ViceGO"
              loading="lazy"
              decoding="async"
              className="h-5 w-auto object-contain sm:h-6"
            />
            <p className="mt-2 text-[11px] text-[#55465f] sm:text-xs">{t('auth.heroGoTag')}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3 sm:p-4">
            <img
              src={logoRides}
              alt="ViceRides"
              loading="lazy"
              decoding="async"
              className="h-5 w-auto object-contain sm:h-6"
            />
            <p className="mt-2 text-[11px] text-[#b8b2cc] sm:text-xs">{t('auth.heroRidesTag')}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#8f88a6]">
          <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
          <span className="text-center">{t('auth.heroFooter')}</span>
          <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
