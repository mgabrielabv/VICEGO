import type { RideType } from '../../../features/viceRides/types'

export function VehicleVisual({ type, selected = false }: { type: RideType; selected?: boolean }) {
  const body = selected ? '#7C3AED' : '#2D2942'
  const glass = selected ? '#EDE9FE' : '#E4E2EE'
  const accent = selected ? '#E65AAE' : '#A855F7'

  if (type === 'moto') {
    return (
      <svg viewBox="0 0 88 44" className="h-11 w-20 shrink-0" fill="none" aria-hidden="true">
        <ellipse cx="44" cy="39" rx="30" ry="3" fill="currentColor" fillOpacity="0.08" />
        <circle cx="22" cy="30" r="8" stroke={body} strokeWidth="3.2" />
        <circle cx="22" cy="30" r="3" fill={accent} />
        <circle cx="65" cy="30" r="8" stroke={body} strokeWidth="3.2" />
        <circle cx="65" cy="30" r="3" fill={accent} />
        <path d="M23 30h16l10-12h10l6 12" stroke={body} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M35 19c4-3 10-3 15 0l5 4H35v-4Z" fill={body} />
        <path d="M56 12h7" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  }

  if (type === 'xl') {
    return (
      <svg viewBox="0 0 88 44" className="h-11 w-20 shrink-0" fill="none" aria-hidden="true">
        <ellipse cx="44" cy="39" rx="36" ry="3" fill="currentColor" fillOpacity="0.08" />
        <path
          d="M11 26c0-2 1-4 3-5l6-9c2-2.5 5-4 9-4h28c4 0 8 2 10 5l6 7c3 1 5 3 5 6v4H11v-4Z"
          fill={body}
        />
        <path d="M23 11h17v8H18l5-8Zm20 0h13l6 8H43v-8Z" fill={glass} />
        <circle cx="24" cy="31" r="6" fill="#171522" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="64" cy="31" r="6" fill="#171522" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="70" y="23" width="6" height="2.5" rx="1.2" fill={accent} />
      </svg>
    )
  }

  if (type === 'comfort') {
    return (
      <svg viewBox="0 0 88 44" className="h-11 w-20 shrink-0" fill="none" aria-hidden="true">
        <ellipse cx="44" cy="39" rx="36" ry="3" fill="currentColor" fillOpacity="0.08" />
        <path
          d="M10 26c0-2.5 2-4.5 5-5.5l10-8.5c3-2.5 7-4 12-4h16c5 0 9 2 12 5l6 7c3 1 5 3 5 6v4H10v-4Z"
          fill={body}
        />
        <path d="M26 11h15v8H19l7-8Zm18 0h10c3 0 5 1 7 3l4 5H44v-8Z" fill={glass} />
        <path d="M18 23h52" stroke={accent} strokeWidth="1.5" strokeOpacity="0.65" />
        <circle cx="24" cy="31" r="6" fill="#171522" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="64" cy="31" r="6" fill="#171522" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="70" y="23" width="6" height="2.5" rx="1.2" fill={accent} />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 88 44" className="h-11 w-20 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="44" cy="39" rx="34" ry="3" fill="currentColor" fillOpacity="0.08" />
      <path
        d="M12 27c0-2.5 2-4.5 5-5.5l8-8c3-2.5 6-4 11-4h15c4.5 0 8 1.8 11 4.5l6 6.5c3 1 5 3 5 6.5v3H12v-3Z"
        fill={body}
      />
      <path d="M26 12h14v7.5H20l6-7.5Zm17 0h9c2.5 0 4.5 1 6.5 3l3.5 4.5H43V12Z" fill={glass} />
      <circle cx="25" cy="31" r="5.8" fill="#171522" stroke="#FFFFFF" strokeWidth="2.4" />
      <circle cx="63" cy="31" r="5.8" fill="#171522" stroke="#FFFFFF" strokeWidth="2.4" />
      <rect x="68" y="23.5" width="5" height="2.2" rx="1" fill={accent} />
    </svg>
  )
}
