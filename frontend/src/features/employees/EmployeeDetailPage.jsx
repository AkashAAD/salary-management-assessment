import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getEmployee } from '@/api/employees'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Loading } from '@/components/Loading'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAsync } from '@/hooks/useAsync'
import { formatMoney, humanize } from '@/lib/format'
import { DeleteEmployeeButton } from './DeleteEmployeeButton'

function toDetails(employee) {
  const { currency_code: currency } = employee

  return [
    ['Email', employee.email],
    ['Job title', employee.job.title],
    ['Level', employee.job.level],
    ['Department', employee.job.department],
    ['Country', employee.country.name],
    ['Salary per pay period', formatMoney(employee.salary_amount, currency, { decimals: 2 })],
    ['Pay frequency', humanize(employee.pay_frequency)],
    ['Annual salary', formatMoney(employee.annual_salary, currency, { decimals: 2 })],
    ['Status', humanize(employee.status)],
  ]
}

export function EmployeeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const load = useCallback((signal) => getEmployee(id, signal), [id])
  const { data: employee, error, loading, reload } = useAsync(load)

  if (error) return <ErrorAlert error={error} onRetry={reload} />
  if (loading) return <Loading />

  return (
    <>
      <PageHeader title={employee.full_name}>
        <Button asChild variant="outline">
          <Link to="/employees">Back to list</Link>
        </Button>
        <Button asChild>
          <Link to={`/employees/${employee.id}/edit`}>Edit</Link>
        </Button>
        <DeleteEmployeeButton employee={employee} onDeleted={() => navigate('/employees')} />
      </PageHeader>
      <Card>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            {toDetails(employee).map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </>
  )
}
