import { createColumnHelper } from '@tanstack/react-table'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatMoney, humanize } from '@/lib/format'
import { DeleteEmployeeButton } from './DeleteEmployeeButton'

const column = createColumnHelper()

// Column ids of sortable columns match the API's `sort` values.
export function employeeColumns({ onDeleted }) {
  return column.columns([
    column.accessor('full_name', {
      header: 'Name',
      cell: ({ row }) => (
        <Link className="font-medium underline" to={`/employees/${row.original.id}`}>
          {row.original.full_name}
        </Link>
      ),
    }),
    column.accessor('job.title', {
      id: 'job_title',
      header: 'Job title',
      enableSorting: false,
    }),
    column.accessor('country.name', { id: 'country', header: 'Country', enableSorting: false }),
    column.accessor('annual_salary', {
      header: 'Annual salary',
      sortDescFirst: false,
      cell: ({ row }) => formatMoney(row.original.annual_salary, row.original.currency_code),
    }),
    column.accessor('status', {
      header: 'Status',
      enableSorting: false,
      cell: ({ getValue }) => <Badge variant="secondary">{humanize(getValue())}</Badge>,
    }),
    column.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link
              to={`/employees/${row.original.id}/edit`}
              aria-label={`Edit ${row.original.full_name}`}
            >
              Edit
            </Link>
          </Button>
          <DeleteEmployeeButton employee={row.original} onDeleted={onDeleted} size="sm" />
        </div>
      ),
    }),
  ])
}
