/** Thin Recharts wrappers so every chart shares the same axes, tooltip and theming. */
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface Series {
  key: string
  name: string
  color: string
}

const axis = { stroke: 'var(--muted)', fontSize: 11, tickLine: false, axisLine: false } as const
const tooltip = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 6, fontSize: 12 },
  labelStyle: { color: 'var(--fg)', fontWeight: 600 },
  itemStyle: { color: 'var(--fg)' },
  cursor: { fill: 'var(--subtle)' },
}

function Legend({ series }: { series: Series[] }) {
  if (series.length < 2) return null
  return (
    <ul className="mb-2 flex gap-4 text-xs text-muted">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm" style={{ background: s.color }} aria-hidden />{s.name}
        </li>
      ))}
    </ul>
  )
}

interface ChartProps {
  data: object[]
  series: Series[]
  label: string
  height?: number
}

export function BarSeriesChart({ data, series, label, height = 220 }: ChartProps) {
  return (
    <figure aria-label={label}>
      <Legend series={series} />
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" {...axis} />
          <YAxis allowDecimals={false} {...axis} />
          <Tooltip {...tooltip} />
          {series.map((s) => <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[3, 3, 0, 0]} maxBarSize={22} />)}
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}

export function LineSeriesChart({ data, series, label, height = 240 }: ChartProps) {
  return (
    <figure aria-label={label}>
      <Legend series={series} />
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -28 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" minTickGap={28} {...axis} />
          <YAxis allowDecimals={false} {...axis} />
          <Tooltip {...tooltip} />
          {series.map((s) => <Line key={s.key} dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} dot={false} type="monotone" />)}
        </LineChart>
      </ResponsiveContainer>
    </figure>
  )
}

/** Horizontal bars for categories: easier to compare than a pie chart. */
export function CategoryChart({ data, label, height = 200 }: { data: { name: string; value: number; color: string }[]; label: string; height?: number }) {
  return (
    <figure aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={82} {...axis} />
          <Tooltip {...tooltip} />
          <Bar dataKey="value" name="Tasks" radius={3} maxBarSize={18} label={{ position: 'insideRight', fill: '#fff', fontSize: 11, formatter: (v) => (v ? v : '') }}>
            {data.map((d) => <Cell key={d.name} fill={d.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}
