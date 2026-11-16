import { useCartStore } from '../../../features/vicego/cartStore'

export function useCartCount() {
  return useCartStore((s) => s.lines.reduce((a, l) => a + l.qty, 0))
}
