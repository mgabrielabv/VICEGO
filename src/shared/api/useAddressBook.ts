import { useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import type { Address } from '../../features/viceRides/types'
import { useRidesStore } from '../../features/viceRides/store'
import { addDeliveryAddress, fetchDeliveryAddresses } from './delivery'

const keyOf = (address: Address) =>
  `${address.label ?? ''}:${address.line1.trim().toLowerCase()}`

/**
 * Une las direcciones locales (con coordenadas) y las del backend.
 * Las locales ganan para conservar la geolocalización; las remotas se agregan
 * al final y cualquier alta se sincroniza con el backend sin bloquear la UI.
 */
export function useAddressBook() {
  const local = useRidesStore((state) => state.savedPlaces)
  const addSavedPlace = useRidesStore((state) => state.addSavedPlace)
  const removeSavedPlace = useRidesStore((state) => state.removeSavedPlace)

  const remoteQuery = useQuery({
    queryKey: ['delivery-addresses'],
    queryFn: fetchDeliveryAddresses,
    retry: false,
    staleTime: 60_000,
  })

  const remote = remoteQuery.data ?? []

  const addresses = useMemo(() => {
    const seen = new Set(local.map(keyOf))
    const merged = [...local]
    for (const address of remote) {
      const key = keyOf(address)
      if (seen.has(key)) continue
      seen.add(key)
      merged.push(address)
    }
    return merged
  }, [local, remote])

  const addAddress = useCallback(
    async (address: Address) => {
      addSavedPlace(address)
      try {
        await addDeliveryAddress(address)
      } catch {
        // El backend puede no tener perfil de delivery aún: la copia local sigue.
      }
    },
    [addSavedPlace],
  )

  const removeAddress = useCallback(
    (id: string) => {
      removeSavedPlace(id)
    },
    [removeSavedPlace],
  )

  return {
    addresses,
    local,
    remote,
    isLoading: remoteQuery.isLoading,
    addAddress,
    removeAddress,
  }
}
