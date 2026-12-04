import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '@/components/DataTable'
import { formatMoney, formatNumber } from '@/lib/format'
import { HorizontalBarChart } from './HorizontalBarChart'

const column = createColumnHelper()
const money = (key, header) =>
  column.accessor(key, {
    header,
    cell: ({ row }) => formatMoney(row.original[key], row.original.currency_code),
  })

const COLUMNS = column.columns([
  column.accessor('name', { header: 'Group' }),
  column.accessor('headcount', {
    header: 'Employees',
    cell: ({ getValue }) => formatNumber(getValue()),
  }),
  money('min', 'Minimum'),
  money('average', 'Average'),
  money('max', 'Maximum'),
])

/** A chart and matching table for each currency, so scales are never mixed. */
export function SalaryBreakdown({ groups }) {
  const currencies = [...new Set(groups.map((group) => group.currency_code))]

  return currencies.map((currency) => {
    const rows = groups.filter((group) => group.currency_code === currency)

    return (
      <div key={currency} className="space-y-3">
        <HorizontalBarChart
          title={`Average annual salary (${currency})`}
          data={rows}
          valueKey="average"
          valueLabel="Average"
        />
        <DataTable columns={COLUMNS} data={rows} />
      </div>
    )
  })
}
