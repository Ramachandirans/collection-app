import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ReactNode } from 'react'
import type { Agent, CollectionRecord } from '../types/collection'
import { formatCurrency } from '../utils/format'

const chartColors = { green: '#176a52', cash: '#c88d32', upi: '#4185bd', grid: '#e8ede8', text: '#738078' }
const cashUpiColors = [chartColors.cash, chartColors.upi]

function localDateKey(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function activeRecords(records: CollectionRecord[], agentId?: string) {
  return records.filter((record) => record.state === 'active' && (!agentId || record.agentId === agentId))
}

function trendData(records: CollectionRecord[], agentId?: string) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    return {
      key: localDateKey(date),
      label: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date),
      total: 0,
    }
  })
  const byDay = new Map(days.map((day) => [day.key, day]))
  activeRecords(records, agentId).forEach((record) => {
    const day = byDay.get(record.collectedAt.slice(0, 10))
    if (day) day.total += record.amount
  })
  return days
}

function ChartCard({
  title,
  subtitle,
  children,
  className = '',
}: Readonly<{ title: string; subtitle: string; children: ReactNode; className?: string }>) {
  return (
    <section className={`chart-card ${className}`}>
      <div className="chart-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

export function CollectionTrendChart({
  records,
  agentId,
  title = 'Collection trend',
}: Readonly<{ records: CollectionRecord[]; agentId?: string; title?: string }>) {
  const data = trendData(records, agentId)
  const total = data.reduce((sum, day) => sum + day.total, 0)
  return (
    <ChartCard title={title} subtitle="Active collections · last 7 days">
      <div className="chart-total numeric">
        {formatCurrency(total)} <span>in this period</span>
      </div>
      <div className="chart-plot chart-plot-area">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColors.green} stopOpacity={0.22} />
                <stop offset="100%" stopColor={chartColors.green} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: chartColors.text, fontSize: 13 }} />
            <YAxis
              width={48}
              axisLine={false}
              tickLine={false}
              tick={{ fill: chartColors.text, fontSize: 13 }}
              tickFormatter={(value: number) => (value === 0 ? '0' : `${Math.round(value / 1000)}k`)}
            />
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
              contentStyle={{ border: '1px solid #e4e9e3', borderRadius: 8, fontSize: 14 }}
            />
            <Area
              type="monotone"
              dataKey="total"
              name="Collected"
              stroke={chartColors.green}
              strokeWidth={3}
              fill="url(#trendFill)"
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function PaymentModeChart({ records, agentId }: Readonly<{ records: CollectionRecord[]; agentId?: string }>) {
  const relevant = activeRecords(records, agentId)
  const data = ['Cash', 'UPI'].map((mode, index) => ({
    name: mode,
    value: relevant.filter((record) => record.mode === mode).reduce((sum, record) => sum + record.amount, 0),
    fill: cashUpiColors[index],
  }))
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <ChartCard title="Payment mix" subtitle="Cash and UPI · active records">
      <div className="mode-chart-wrap">
        <div className="chart-plot chart-plot-donut">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="63%"
                outerRadius="88%"
                paddingAngle={3}
                stroke="none"
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{ border: '1px solid #e4e9e3', borderRadius: 8, fontSize: 14 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-total">
            <strong className="numeric">{formatCurrency(total)}</strong>
            <span>collected</span>
          </div>
        </div>
        <div className="mode-legend">
          {data.map((item, index) => (
            <div key={item.name}>
              <span className="legend-dot" style={{ backgroundColor: cashUpiColors[index] }} />
              <span>{item.name}</span>
              <strong className="numeric">{formatCurrency(item.value)}</strong>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  )
}

export function AgentComparisonChart({ records, agents }: Readonly<{ records: CollectionRecord[]; agents: Agent[] }>) {
  const data = agents.map((agent) => {
    const agentRecords = activeRecords(records, agent.id)
    return {
      name: agent.name.split(' ')[0],
      Cash: agentRecords.filter((record) => record.mode === 'Cash').reduce((sum, record) => sum + record.amount, 0),
      UPI: agentRecords.filter((record) => record.mode === 'UPI').reduce((sum, record) => sum + record.amount, 0),
    }
  })
  return (
    <ChartCard title="Agent comparison" subtitle="Cash and UPI collected · all dates" className="chart-card-wide">
      <div className="chart-plot chart-plot-bar">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: chartColors.text, fontSize: 13 }} />
            <YAxis
              width={48}
              axisLine={false}
              tickLine={false}
              tick={{ fill: chartColors.text, fontSize: 13 }}
              tickFormatter={(value: number) => (value === 0 ? '0' : `${Math.round(value / 1000)}k`)}
            />
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
              contentStyle={{ border: '1px solid #e4e9e3', borderRadius: 8, fontSize: 14 }}
            />
            <Legend wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
            <Bar dataKey="Cash" stackId="payments" fill={chartColors.cash} radius={[0, 0, 0, 0]} />
            <Bar dataKey="UPI" stackId="payments" fill={chartColors.upi} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
