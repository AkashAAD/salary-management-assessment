import { request } from './client'

export async function getLookups(signal) {
  const [countries, jobs] = await Promise.all([
    request('/countries', { signal }),
    request('/jobs', { signal }),
  ])

  return { countries: countries.data, jobs: jobs.data }
}
