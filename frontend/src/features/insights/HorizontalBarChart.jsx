import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

const ROW_HEIGHT = 36
const AXIS_HEIGHT = 40
const compact = new Intl.NumberFormat('en-US', { notation: 'compact' })

/** One series of magnitudes by category, so a single hue and no legend. */
export function HorizontalBarChart({ data, valueKey, valueLabel, title }) {
  const config = { [valueKey]: { label: valueLabel, color: 'var(--chart-1)' } }
  const height = data.length * ROW_HEIGHT + AXIS_HEIGHT

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <ChartContainer config={config} className="aspect-auto w-full" style={{ height }}>
        <BarChart data={data} layout="vertical" accessibilityLayer margin={{ right: 16 }}>
          <CartesianGrid horizontal={false} />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => compact.format(value)}
          />
          <YAxis type="category" dataKey="name" width={140} tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey={valueKey}
            fill={`var(--color-${valueKey})`}
            radius={[0, 4, 4, 0]}
            maxBarSize={22}
            isAnimationActive={false}
          />
        </BarChart>
      </ChartContainer>
    </figure>
  )
}
