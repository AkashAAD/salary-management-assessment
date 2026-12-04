import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { asha, employeePage, lookupRoutes } from '@/test/fixtures'
import { mockApi, reply } from '@/test/mockApi'
import { renderApp } from '@/test/renderApp'

function setup(routes = {}, path = '/employees') {
  const requests = mockApi({ ...lookupRoutes, 'GET /employees': employeePage(), ...routes })
  const app = renderApp(path)
  const lastQuery = () => requests.filter(({ path }) => path === '/employees').at(-1).query

  return { ...app, requests, lastQuery }
}

const findRow = async () => (await screen.findByRole('link', { name: 'Asha Rao' })).closest('tr')

describe('EmployeeListPage', () => {
  it('lists employees with job, country, annual salary and status', async () => {
    setup()
    const row = await findRow()

    for (const text of ['Software Engineer', 'India', '₹1,800,000', 'On leave']) {
      expect(within(row).getByText(text)).toBeInTheDocument()
    }
  })

  it('redirects the home page to the list', async () => {
    const { router } = setup({}, '/')

    await findRow()
    expect(router.state.location.pathname).toBe('/employees')
  })

  it('searches and filters through the API', async () => {
    const { user, lastQuery } = setup()
    await findRow()

    await user.type(screen.getByLabelText('Search name or email'), ' asha ')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    await user.selectOptions(screen.getByLabelText('Country'), 'India')
    await user.selectOptions(screen.getByLabelText('Department'), 'Design')
    await user.selectOptions(screen.getByLabelText('Status'), 'On leave')

    await waitFor(() =>
      expect(lastQuery()).toEqual({
        sort: 'full_name',
        direction: 'asc',
        q: 'asha',
        country_id: '1',
        department: 'Design',
        status: 'on_leave',
      }),
    )
  })

  it('removes a filter when it is cleared', async () => {
    const { user, lastQuery } = setup({}, '/employees?status=active')
    await findRow()

    await user.selectOptions(screen.getByLabelText('Status'), 'All statuses')

    await waitFor(() => expect(lastQuery()).not.toHaveProperty('status'))
  })

  it('toggles server-side sorting from the column header', async () => {
    const { user, lastQuery } = setup()
    await findRow()

    await user.click(screen.getByRole('button', { name: 'Annual salary' }))
    await waitFor(() =>
      expect(lastQuery()).toMatchObject({ sort: 'annual_salary', direction: 'asc' }),
    )

    await user.click(screen.getByRole('button', { name: 'Annual salary' }))
    await waitFor(() => expect(lastQuery()).toMatchObject({ direction: 'desc' }))
    expect(screen.getByRole('columnheader', { name: 'Annual salary' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
  })

  it('pages through results', async () => {
    const { user, lastQuery } = setup({
      'GET /employees': ({ query }) =>
        employeePage([asha], { page: Number(query.page ?? 1), total: 50, total_pages: 2 }),
    })
    await findRow()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByText('50 employees · page 2 of 2')).toBeInTheDocument()
    expect(lastQuery()).toMatchObject({ page: '2' })
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('shows a message when nothing matches', async () => {
    setup({ 'GET /employees': employeePage([]) })

    expect(await screen.findByText('No employees match these filters.')).toBeInTheDocument()
  })

  it('offers a retry when loading fails', async () => {
    let attempts = 0
    const { user } = setup({
      'GET /employees': () => (++attempts === 1 ? reply(500, null) : employeePage()),
    })

    await user.click(await screen.findByRole('button', { name: 'Retry' }))

    expect(await findRow()).toBeInTheDocument()
  })

  it('deletes after confirmation and reloads the list', async () => {
    let employees = [asha]
    const { user, requests } = setup({
      'GET /employees': () => employeePage(employees),
      'DELETE /employees/7': () => {
        employees = []
        return reply(204)
      },
    })
    await findRow()

    await user.click(screen.getByRole('button', { name: 'Delete Asha Rao' }))
    await user.click(screen.getByRole('button', { name: 'Delete employee' }))

    expect(await screen.findByText('No employees match these filters.')).toBeInTheDocument()
    expect(requests).toContainEqual(expect.objectContaining({ method: 'DELETE' }))
  })

  it('does not delete when the dialog is cancelled', async () => {
    const { user, requests } = setup()
    await findRow()

    await user.click(screen.getByRole('button', { name: 'Delete Asha Rao' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(requests.map(({ method }) => method)).not.toContain('DELETE')
  })

  it('keeps the dialog open and explains a failed delete', async () => {
    const { user } = setup({
      'DELETE /employees/7': reply(404, { error: 'Employee not found' }),
    })
    await findRow()

    await user.click(screen.getByRole('button', { name: 'Delete Asha Rao' }))
    await user.click(screen.getByRole('button', { name: 'Delete employee' }))

    const dialog = screen.getByRole('alertdialog')
    expect(await within(dialog).findByText('Employee not found')).toBeInTheDocument()
  })
})
