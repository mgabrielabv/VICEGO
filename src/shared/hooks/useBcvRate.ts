import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchBcvRate, readCachedBcvRate, type BcvRate } from '../lib/bcv'

const HALF_HOUR = 30 * 60 * 1000

/**
 * BCV reference rate used to show prices in both USD and bolívares.
 * Falls back to the last cached rate when the public API is unreachable.
 */
export function useBcvRate() {
  const [cached] = useState<BcvRate | null>(() => readCachedBcvRate())

  const query = useQuery({
    queryKey: ['bcv-rate'],
    queryFn: fetchBcvRate,
    initialData: cached ?? undefined,
    initialDataUpdatedAt: cached?.fetchedAt,
    staleTime: HALF_HOUR,
    gcTime: 12 * 60 * 60 * 1000,
    refetchInterval: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  })

  return {
    rate: query.data?.usd ?? null,
    updatedAt: query.data?.updatedAt ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}
