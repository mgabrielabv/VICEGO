import { createContext, useContext } from 'react'
import type { Product } from '../../shared/stores/appStore'

export type SwitchRequest = { to: Product; targetPath?: string }

type Ctx = {
  switchTo: (req: SwitchRequest) => void
  isSwitching: boolean
}

export const AppSwitchContext = createContext<Ctx | null>(null)

export function useAppSwitch() {
  const ctx = useContext(AppSwitchContext)
  if (!ctx) throw new Error('useAppSwitch must be used within AppSwitchTransition')
  return ctx
}
