import {
  RidesCarIcon,
  RidesDestinationIcon,
  RidesHistoryIcon,
  RidesProfileIcon,
} from '../../shared/ui'
import { ShellLayout, type ShellNavItem } from './ShellLayout'

export function RidesShell({ forceDark = false }: { forceDark?: boolean }) {
  const nav: ShellNavItem[] = [
    { key: 'travel', to: '/rides', label: 'Viajar', icon: RidesCarIcon, end: true },
    { key: 'activity', to: '/rides/history', label: 'Actividad', icon: RidesHistoryIcon, end: true },
    { key: 'saved', to: '/profile/addresses', label: 'Guardados', icon: RidesDestinationIcon, end: true },
    { key: 'profile', to: '/profile', label: 'Perfil', icon: RidesProfileIcon },
  ]

  return <ShellLayout app="rides" nav={nav} forceDark={forceDark} />
}
