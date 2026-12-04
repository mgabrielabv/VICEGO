import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { formatBs } from '../lib/bcv'
import { DualPrice } from './Price'

describe('DualPrice', () => {
  it('muestra el equivalente en bolívares con la tasa BCV en línea', () => {
    const client = new QueryClient()
    client.setQueryData(['bcv-rate'], {
      usd: 36.5,
      updatedAt: '2026-12-03',
      fetchedAt: Date.now(),
    })

    render(
      <QueryClientProvider client={client}>
        <DualPrice value={2.5} inline />
      </QueryClientProvider>,
    )

    expect(screen.getByText('$2.50')).toBeInTheDocument()
    expect(screen.getByText(formatBs(2.5, 36.5))).toBeInTheDocument()
  })

  it('aplica el prefijo también al equivalente', () => {
    const client = new QueryClient()
    client.setQueryData(['bcv-rate'], {
      usd: 36.5,
      updatedAt: '2026-12-03',
      fetchedAt: Date.now(),
    })

    render(
      <QueryClientProvider client={client}>
        <DualPrice value={2.5} prefix="- " inline />
      </QueryClientProvider>,
    )

    expect(screen.getByText('- $2.50')).toBeInTheDocument()
    expect(screen.getByText(`- ${formatBs(2.5, 36.5)}`)).toBeInTheDocument()
  })
})
