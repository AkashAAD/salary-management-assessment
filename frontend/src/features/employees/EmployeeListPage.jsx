import { useCallback, useMemo } from 'react'
import { Link } from 'react-router'
import { listEmployees } from '@/api/employees'
import { getLookups } from '@/api/lookups'
import { DataTable } from '@/components/DataTable'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Loading } from '@/components/Loading'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { useAsync } from '@/hooks/useAsync'
import { employeeColumns } from './columns'
import { EmployeeFilters } from './EmployeeFilters'
import { Pagination } from './Pagination'
import { useListParams } from './useListParams'

export function EmployeeListPage() {
  const { params, query, update } = useListParams()
  const lookups = useAsync(getLookups)

  const load = useCallback(
    (signal) =>
      listEmployees(
        { sort: 'full_name', direction: 'asc', ...Object.fromEntries(new URLSearchParams(query)) },
        signal,
      ),
    [query],
  )
  const { data: result, error, loading, reload } = useAsync(load)
  const columns = useMemo(() => employeeColumns({ onDeleted: reload }), [reload])
  const sorting = [{ id: params.sort, desc: params.direction === 'desc' }]

  function changeSorting(updater) {
    const [next] = updater(sorting)

    update({ sort: next.id, direction: next.desc ? 'desc' : 'asc' })
  }

  return (
    <>
      <PageHeader title="Employees">
        <Button asChild>
          <Link to="/employees/new">Add employee</Link>
        </Button>
      </PageHeader>

      <EmployeeFilters
        params={params}
        countries={lookups.data?.countries ?? []}
        jobs={lookups.data?.jobs ?? []}
        onChange={update}
      />
      {lookups.error && <ErrorAlert error={lookups.error} onRetry={lookups.reload} />}

      {error && <ErrorAlert error={error} onRetry={reload} />}
      {!result && loading && <Loading />}
      {result && !error && (
        <div aria-busy={loading} className={loading ? 'space-y-3 opacity-60' : 'space-y-3'}>
          <DataTable
            columns={columns}
            data={result.data}
            sorting={sorting}
            onSortingChange={changeSorting}
            emptyMessage="No employees match these filters."
          />
          <Pagination meta={result.meta} onPageChange={(page) => update({ page: String(page) })} />
        </div>
      )}
    </>
  )
}
