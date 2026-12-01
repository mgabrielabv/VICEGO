import { Icon, type IconProps } from './base'

export const RidesCarIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 15l2-6h12l2 6" />
    <path d="M3 15h18v4H3z" />
    <path d="M6 19v1M18 19v1" />
    <path d="M6 12h12" />
  </Icon>
)

export const RidesDriverIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="7" r="3" />
    <path d="M5 20v-2a7 7 0 0 1 14 0v2" />
    <path d="m9 14 6 5" />
  </Icon>
)

export const RidesOriginIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" />
    <circle cx="12" cy="12" r="2" />
  </Icon>
)

export const RidesDestinationIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 21V4" />
    <path d="M6 4h11l-2 4 2 4H6" />
  </Icon>
)

export const RidesRouteIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="5" cy="18" r="2" />
    <circle cx="19" cy="6" r="2" />
    <path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6" />
  </Icon>
)

export const RidesTripIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 16h18v3H3z" />
    <path d="m6 16 2-5h8l2 5" />
    <path d="M2 8h4M2 11h3" />
  </Icon>
)

export const RidesBookingIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
    <path d="M12 14v3l2 1" />
  </Icon>
)

export const RidesHistoryIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 12a8 8 0 1 0 2.3-5.7L4 9" />
    <path d="M4 4v5h5" />
    <path d="M12 8v4l4 2" />
  </Icon>
)

export const RidesVehicleTypesIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 16h11l2-4h5l-2 4v3H3z" />
    <circle cx="7" cy="19" r="1.5" />
    <circle cx="17" cy="19" r="1.5" />
  </Icon>
)

export const RidesFareIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
    <path d="M9 8h6M9 12h6" />
  </Icon>
)

export const RidesClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l4 2" />
  </Icon>
)

export const RidesShieldIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6l8-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
)

export const RidesProfileIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M4 21h16" />
    <path d="M7 20v-2a5 5 0 0 1 10 0v2" />
  </Icon>
)

export const RidesPaymentIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2" y="6" width="20" height="14" rx="2" />
    <path d="M2 11h20" />
    <rect x="6" y="14" width="5" height="3" />
  </Icon>
)
