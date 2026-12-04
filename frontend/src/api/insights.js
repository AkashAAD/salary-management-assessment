import { request } from './client'

export const getOverview = async (signal) => (await request('/insights/overview', { signal })).data

export const getCountrySalaries = async (countryId, jobTitle, signal) =>
  (
    await request(`/insights/countries/${countryId}/salaries`, {
      params: { job_title: jobTitle },
      signal,
    })
  ).data

export const getCountryBreakdown = async (countryId, groupBy, signal) =>
  (
    await request(`/insights/countries/${countryId}/breakdown`, {
      params: { group_by: groupBy },
      signal,
    })
  ).data
