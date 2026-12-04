import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { Button } from '@/components/ui/button'
import { STATUS_OPTIONS, toCountryOptions } from './constants'

export function EmployeeFilters({ params, countries, jobs, onChange }) {
  const departments = [...new Set(jobs.map((job) => job.department))]
  const filterBy = (name) => ({
    value: params[name] ?? '',
    onChange: (event) => onChange({ [name]: event.target.value }),
  })

  function search(event) {
    event.preventDefault()
    onChange({ q: new FormData(event.target).get('q').trim() })
  }

  return (
    <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <form onSubmit={search} className="flex items-end gap-2" role="search">
        {/* Remount when the URL changes so the box follows browser back/forward. */}
        <TextField
          key={params.q ?? ''}
          label="Search name or email"
          name="q"
          defaultValue={params.q ?? ''}
        />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      <SelectField
        label="Country"
        placeholder="All countries"
        options={toCountryOptions(countries)}
        {...filterBy('country_id')}
      />
      <SelectField
        label="Department"
        placeholder="All departments"
        options={departments.map((name) => ({ value: name, label: name }))}
        {...filterBy('department')}
      />
      <SelectField
        label="Status"
        placeholder="All statuses"
        options={STATUS_OPTIONS}
        {...filterBy('status')}
      />
    </div>
  )
}
