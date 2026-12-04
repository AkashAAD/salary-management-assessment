import { humanize } from '@/lib/format'

const toOptions = (values) => values.map((value) => ({ value, label: humanize(value) }))

// Keep in step with the enums in backend/app/models/employee.rb.
export const PAY_FREQUENCY_OPTIONS = toOptions(['weekly', 'biweekly', 'monthly', 'annual'])
export const STATUS_OPTIONS = toOptions(['active', 'on_leave', 'terminated'])

export const toCountryOptions = (countries) =>
  countries.map((country) => ({ value: String(country.id), label: country.name }))

export const toJobOptions = (jobs) =>
  jobs.map((job) => ({
    value: String(job.id),
    label: `${job.title} · ${job.level} (${job.department})`,
  }))
