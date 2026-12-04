import { ErrorAlert } from '@/components/ErrorAlert'
import { Loading } from '@/components/Loading'
import { getOverview } from '@/api/insights'
import { useAsync } from '@/hooks/useAsync'
import { formatNumber, humanize } from '@/lib/format'
import { HorizontalBarChart } from './HorizontalBarChart'
import { StatCard } from './StatCard'

/** Organization-wide headcount. */
export function OverviewSection() {
  const { data, error, reload } = useAsync(getOverview)

  if (error) return <ErrorAlert error={error} onRetry={reload} />
  if (!data) return <Loading />

  return (
    <section aria-labelledby="overview-heading" className="space-y-4">
      <h2 id="overview-heading" className="text-lg font-semibold">
        Organization overview
      </h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {Object.entries(data.headcount_by_status).map(([status, count]) => (
          <StatCard key={status} label={humanize(status)} value={formatNumber(count)} />
        ))}
      </div>
      <HorizontalBarChart
        title="Current employees by country"
        data={data.countries}
        valueKey="headcount"
        valueLabel="Employees"
      />
    </section>
  )
}
