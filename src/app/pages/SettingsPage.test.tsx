import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import '../../shared/lib/i18n'
import SettingsPage from './SettingsPage'

vi.mock('../../shared/hooks/useBcvRate', () => ({
  useBcvRate: () => ({ rate: null, updatedAt: null, isError: false, refetch: vi.fn() }),
}))

describe('SettingsPage', () => {
  it('keeps the language selector out of settings', () => {
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Ajustes' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Moneda' })).toBeInTheDocument()
    expect(screen.queryByText('English (EN)')).not.toBeInTheDocument()
    expect(screen.queryByText('Español (ES)')).not.toBeInTheDocument()
  })
})
