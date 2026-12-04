import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { countries, lookupRoutes } from '@/test/fixtures'
import { mockApi, reply } from '@/test/mockApi'
import { renderApp } from '@/test/renderApp'

const stats = (currency, average) => ({
  currency_code: currency,
  headcount: 3,
  min: 100,
  max: 900,
  average,
  median: 400,
  total: 1500,
})

const overview = {
  headcount_by_status: { active: 9003, on_leave: 528 },
  countries: [{ id: 1, name: 'India', headcount: 3 }],
}

function routesFor(countryId, salaries, groups) {
  return {
    [`GET /insights/countries/${countryId}/salaries`]: { data: { salaries } },
    [`GET /insights/countries/${countryId}/breakdown`]: { data: { groups } },
  }
}

function setup(routes = {}) {
  const requests = mockApi({
    ...lookupRoutes,
    'GET /insights/overview': { data: overview },
    ...routesFor(1, [stats('INR', 500)], [{ name: 'Software Engineer', ...stats('INR', 500) }]),
    ...routesFor(2, [], []),
    ...routes,
  })
  const queryFor = (suffix) => requests.filter(({ path }) => path.endsWith(suffix)).at(-1).query

  return { ...renderApp('/insights'), queryFor }
}

const findSummary = (currency) => screen.findByRole('group', { name: `${currency} salaries` })

describe('InsightsPage', () => {
  it('shows salary figures and a breakdown for the first country', async () => {
    setup()
    const summary = await findSummary('INR')

    for (const text of ['₹100', '₹500', '₹400', '₹900', '₹1,500']) {
      expect(within(summary).getByText(text)).toBeInTheDocument()
    }
    expect(await screen.findByRole('cell', { name: 'Software Engineer' })).toBeInTheDocument()
    expect(screen.getByText('Average annual salary (INR)')).toBeInTheDocument()
  })

  it('shows the organization overview', async () => {
    setup()

    expect(await screen.findByText('9,003')).toBeInTheDocument()
    expect(screen.getByText('Current employees by country')).toBeInTheDocument()
  })

  it('requests figures for the chosen job title and grouping', async () => {
    const { user, queryFor } = setup()
    await findSummary('INR')

    await user.selectOptions(screen.getByLabelText('Job title'), 'Product Designer')
    await user.selectOptions(screen.getByLabelText('Compare by'), 'Level')

    await waitFor(() => {
      expect(queryFor('/salaries')).toEqual({ job_title: 'Product Designer' })
      expect(queryFor('/breakdown')).toEqual({ group_by: 'level' })
    })
  })

  it('changes country and says when nobody matches', async () => {
    const { user } = setup()
    await findSummary('INR')

    await user.selectOptions(screen.getByLabelText('Country'), countries[1].name)

    expect(
      await screen.findByText('No current employees match this selection.'),
    ).toBeInTheDocument()
  })

  it('keeps currencies apart', async () => {
    setup(routesFor(1, [stats('INR', 500), stats('USD', 700)], []))

    expect(within(await findSummary('INR')).getByText('₹500')).toBeInTheDocument()
    expect(within(await findSummary('USD')).getByText('$700')).toBeInTheDocument()
  })

  it('reports a failed section without hiding the rest', async () => {
    setup({ 'GET /insights/countries/1/salaries': reply(500, null) })

    expect(await screen.findByRole('alert')).toHaveTextContent('Request failed (HTTP 500)')
    expect(await screen.findByText('9,003')).toBeInTheDocument()
  })

  it('asks for countries when there are none', async () => {
    setup({ 'GET /countries': { data: [] } })

    expect(await screen.findByText('Add countries to see salary insights.')).toBeInTheDocument()
  })
})
