import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { createEmployee, getEmployee, updateEmployee } from '@/api/employees'
import { getLookups } from '@/api/lookups'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Loading } from '@/components/Loading'
import { PageHeader } from '@/components/PageHeader'
import { useAsync } from '@/hooks/useAsync'
import { EmployeeForm } from './EmployeeForm'

/** Adds a new employee, or edits one when the route has an :id. */
export function EmployeeFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const load = useCallback(
    async (signal) => {
      const [lookups, employee] = await Promise.all([
        getLookups(signal),
        id ? getEmployee(id, signal) : null,
      ])

      return { ...lookups, employee }
    },
    [id],
  )
  const { data, error, loading, reload } = useAsync(load)

  async function save(values) {
    const saved = id ? await updateEmployee(id, values) : await createEmployee(values)

    navigate(`/employees/${saved.id}`)
  }

  return (
    <>
      <PageHeader title={id ? 'Edit employee' : 'Add employee'} />
      {error && <ErrorAlert error={error} onRetry={reload} />}
      {loading && <Loading />}
      {!loading && data && (
        <EmployeeForm
          key={id ?? 'new'}
          {...data}
          submitLabel={id ? 'Save changes' : 'Add employee'}
          onSubmit={save}
          onCancel={() => navigate(id ? `/employees/${id}` : '/employees')}
        />
      )}
    </>
  )
}
