import { useCallback, useState } from 'react'
import { getCountryBreakdown, getCountrySalaries } from '@/api/insights'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Loading } from '@/components/Loading'
import { SelectField } from '@/components/SelectField'
import { useAsync } from '@/hooks/useAsync'
import { SalaryBreakdown } from './SalaryBreakdown'
import { SalarySummary } from './SalarySummary'

const GROUP_OPTIONS = [
  { value: 'job_title', label: 'Job title' },
  { value: 'department', label: 'Department' },
  { value: 'level', label: 'Level' },
]

function AsyncSection({ state, children }) {
  if (state.error) return <ErrorAlert error={state.error} onRetry={state.reload} />
  if (!state.data) return <Loading />

  return (
    <div aria-busy={state.loading} className={state.loading ? 'space-y-4 opacity-60' : 'space-y-4'}>
      {children(state.data)}
    </div>
  )
}

export function CountryInsights({ countries, jobs }) {
  const [countryId, setCountryId] = useState(String(countries[0].id))
  const [jobTitle, setJobTitle] = useState('')
  const [groupBy, setGroupBy] = useState('job_title')

  const salaries = useAsync(
    useCallback((signal) => getCountrySalaries(countryId, jobTitle, signal), [countryId, jobTitle]),
  )
  const breakdown = useAsync(
    useCallback((signal) => getCountryBreakdown(countryId, groupBy, signal), [countryId, groupBy]),
  )
  const jobTitles = [...new Set(jobs.map((job) => job.title))]

  return (
    <section aria-labelledby="country-heading" className="space-y-4">
      <h2 id="country-heading" className="text-lg font-semibold">
        Salaries by country
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          label="Country"
          value={countryId}
          onChange={(event) => setCountryId(event.target.value)}
          options={countries.map(({ id, name }) => ({ value: String(id), label: name }))}
        />
        <SelectField
          label="Job title"
          placeholder="All job titles"
          value={jobTitle}
          onChange={(event) => setJobTitle(event.target.value)}
          options={jobTitles.map((title) => ({ value: title, label: title }))}
        />
      </div>
      <AsyncSection state={salaries}>
        {(data) => <SalarySummary salaries={data.salaries} />}
      </AsyncSection>

      <div className="max-w-xs pt-2">
        <SelectField
          label="Compare by"
          value={groupBy}
          onChange={(event) => setGroupBy(event.target.value)}
          options={GROUP_OPTIONS}
        />
      </div>
      <AsyncSection state={breakdown}>
        {(data) => <SalaryBreakdown groups={data.groups} />}
      </AsyncSection>
    </section>
  )
}
