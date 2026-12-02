import { useCartStore } from '../../features/vicego/cartStore'
import {
  GoCartIcon,
  GoOrderBagIcon,
  GoPinIcon,
  GoRestaurantIcon,
  GoUserIcon,
} from '../../shared/ui'
import { ShellLayout, type ShellNavItem } from './ShellLayout'

export function GoShell() {
  const cartCount = useCartStore((s) => s.lines.reduce((total, line) => total + line.qty, 0))

  const nav: ShellNavItem[] = [
    { key: 'home', to: '/go', label: 'Inicio', icon: GoPinIcon, end: true },
    { key: 'search', to: '/go/search', label: 'Buscar', icon: GoRestaurantIcon, end: true },
    { key: 'cart', to: '/go/cart', label: 'Carrito', icon: GoCartIcon, end: true, badge: cartCount },
    { key: 'orders', to: '/go/orders', label: 'Pedidos', icon: GoOrderBagIcon, end: true },
    { key: 'profile', to: '/profile', label: 'Perfil', icon: GoUserIcon },
  ]

  return <ShellLayout app="go" nav={nav} />
}
