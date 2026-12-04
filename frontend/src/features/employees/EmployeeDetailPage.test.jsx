import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { asha, employeePage, lookupRoutes } from '@/test/fixtures'
import { mockApi, reply } from '@/test/mockApi'
import { renderApp } from '@/test/renderApp'

describe('EmployeeDetailPage', () => {
  it('shows pay per period and per year', async () => {
    mockApi({ 'GET /employees/7': { data: asha } })

    renderApp('/employees/7')

    expect(await screen.findByRole('heading', { name: 'Asha Rao' })).toBeInTheDocument()
    expect(screen.getByText('₹150,000.00')).toBeInTheDocument()
    expect(screen.getByText('₹1,800,000.00')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/employees/7/edit')
  })

  it('explains a missing employee', async () => {
    mockApi({ 'GET /employees/99': reply(404, { error: 'Employee not found' }) })

    renderApp('/employees/99')

    expect(await screen.findByRole('alert')).toHaveTextContent('Employee not found')
  })

  it('returns to the list after deleting', async () => {
    mockApi({
      ...lookupRoutes,
      'GET /employees/7': { data: asha },
      'GET /employees': employeePage([]),
      'DELETE /employees/7': reply(204),
    })
    const { user, router } = renderApp('/employees/7')

    await user.click(await screen.findByRole('button', { name: 'Delete Asha Rao' }))
    await user.click(screen.getByRole('button', { name: 'Delete employee' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/employees'))
  })
})
