import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { asha, lookupRoutes } from '@/test/fixtures'
import { mockApi, reply } from '@/test/mockApi'
import { renderApp } from '@/test/renderApp'

function setup(path, routes = {}) {
  const requests = mockApi({ ...lookupRoutes, 'GET /employees/7': { data: asha }, ...routes })

  return { ...renderApp(path), requests }
}

async function fillNewEmployee(user) {
  await user.type(await screen.findByLabelText('Full name'), 'Ravi Kumar')
  await user.type(screen.getByLabelText('Email'), 'ravi@example.com')
  await user.selectOptions(screen.getByLabelText('Job title'), '10')
  await user.selectOptions(screen.getByLabelText('Country'), 'India')
  await user.type(screen.getByLabelText('Salary per pay period'), '200000')
  await user.type(screen.getByLabelText('Currency code'), 'INR')
}

const submit = (user, name = 'Add employee') => user.click(screen.getByRole('button', { name }))

describe('EmployeeFormPage', () => {
  it('validates required fields before calling the API', async () => {
    const { user, requests } = setup('/employees/new')
    await screen.findByLabelText('Full name')

    await submit(user)

    expect(await screen.findAllByText('This field is required')).toHaveLength(6)
    expect(requests.map(({ method }) => method)).not.toContain('POST')
  })

  it('validates email, salary and currency formats', async () => {
    const { user } = setup('/employees/new')

    await user.type(await screen.findByLabelText('Email'), 'nope')
    await user.type(screen.getByLabelText('Salary per pay period'), '0')
    await user.type(screen.getByLabelText('Currency code'), 'R1')
    await submit(user)

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Salary must be greater than 0')).toBeInTheDocument()
    expect(screen.getByText('Use a 3-letter code, such as USD')).toBeInTheDocument()
  })

  it('creates an employee and opens their page', async () => {
    const { user, router, requests } = setup('/employees/new', {
      'POST /employees': reply(201, { data: asha }),
    })
    await fillNewEmployee(user)

    await submit(user)

    await waitFor(() => expect(router.state.location.pathname).toBe('/employees/7'))
    expect(requests.find(({ method }) => method === 'POST').body.employee).toEqual({
      full_name: 'Ravi Kumar',
      email: 'ravi@example.com',
      job_id: '10',
      country_id: '1',
      salary_amount: '200000',
      currency_code: 'INR',
      pay_frequency: 'monthly',
      status: 'active',
    })
  })

  it('shows server validation errors next to their fields', async () => {
    const { user } = setup('/employees/new', {
      'POST /employees': reply(422, { errors: { email: ['has already been taken'] } }),
    })
    await fillNewEmployee(user)

    await submit(user)

    expect(await screen.findByText('Has already been taken')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows other server errors above the form', async () => {
    const { user } = setup('/employees/new', {
      'POST /employees': reply(409, { error: 'Record already exists' }),
    })
    await fillNewEmployee(user)

    await submit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Record already exists')
  })

  it('prefills and updates an existing employee', async () => {
    const { user, router, requests } = setup('/employees/7/edit', {
      'PATCH /employees/7': { data: asha },
    })
    const salary = await screen.findByLabelText('Salary per pay period')
    expect(screen.getByLabelText('Full name')).toHaveValue('Asha Rao')
    expect(screen.getByLabelText('Status')).toHaveValue('on_leave')

    await user.clear(salary)
    await user.type(salary, '175000')
    await submit(user, 'Save changes')

    await waitFor(() => expect(router.state.location.pathname).toBe('/employees/7'))
    expect(requests.find(({ method }) => method === 'PATCH').body.employee).toMatchObject({
      salary_amount: '175000',
    })
  })

  it.each([
    ['/employees/new', '/employees'],
    ['/employees/7/edit', '/employees/7'],
  ])('cancels from %s back to %s', async (from, to) => {
    const { user, router } = setup(from, { 'GET /employees': { data: [], meta: {} } })

    await user.click(await screen.findByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(router.state.location.pathname).toBe(to))
  })
})
