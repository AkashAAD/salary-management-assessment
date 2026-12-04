import { formatMoney, formatNumber } from '@/lib/format'
import { StatCard } from './StatCard'

const MONEY_STATS = [
  ['min', 'Minimum'],
  ['average', 'Average'],
  ['median', 'Median'],
  ['max', 'Maximum'],
  ['total', 'Total payroll'],
]

/** One row of figures per currency; currencies are never combined. */
export function SalarySummary({ salaries }) {
  if (salaries.length === 0) {
    return <p className="text-muted-foreground">No current employees match this selection.</p>
  }

  return salaries.map((stats) => (
    <div key={stats.currency_code} role="group" aria-label={`${stats.currency_code} salaries`}>
      <p className="mb-2 text-sm text-muted-foreground">Annual salaries in {stats.currency_code}</p>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Employees" value={formatNumber(stats.headcount)} />
        {MONEY_STATS.map(([key, label]) => (
          <StatCard key={key} label={label} value={formatMoney(stats[key], stats.currency_code)} />
        ))}
      </div>
    </div>
  ))
}
