import { getLookups } from '@/api/lookups'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Loading } from '@/components/Loading'
import { PageHeader } from '@/components/PageHeader'
import { useAsync } from '@/hooks/useAsync'
import { CountryInsights } from './CountryInsights'
import { OverviewSection } from './OverviewSection'

export function InsightsPage() {
  const { data, error, reload } = useAsync(getLookups)

  return (
    <>
      <PageHeader title="Salary insights" />
      <p className="text-sm text-muted-foreground">
        Figures are annualized and exclude terminated employees.
      </p>
      {error && <ErrorAlert error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && data.countries.length === 0 && <p>Add countries to see salary insights.</p>}
      {data && data.countries.length > 0 && <CountryInsights {...data} />}
      <OverviewSection />
    </>
  )
}
