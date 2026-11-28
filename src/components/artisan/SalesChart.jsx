import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { CRAFTORA_CHART_COLORS } from '../../features/artisan/data/mockRevenue';
import { formatINR } from '../../features/artisan/utils/currencyFormatter';

function CraftTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      style={{
        background: '#FFFDF9',
        border: '1px solid #D3C2AE',
        borderRadius: '10px',
        padding: '0.65rem 0.85rem',
        boxShadow: '0 6px 18px rgba(48, 41, 35, 0.12)',
        fontSize: '0.82rem',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: '0.3rem', color: '#302923' }}>
        {label}
      </div>
      {payload.map((entry) => (
        <div key={entry.dataKey} style={{ color: entry.color || '#302923' }}>
          {entry.name}:{' '}
          <strong>
            {entry.dataKey === 'revenue' ? formatINR(entry.value) : entry.value}
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function SalesChart({
  mode = 'monthly-revenue',
  data = [],
}) {
  if (mode === 'weekly-sales') {
    return (
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5D9CA" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: '#6E6257', fontSize: 12 }} />
            <YAxis
              tick={{ fill: '#6E6257', fontSize: 12 }}
              tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
            />
            <Tooltip content={<CraftTooltip />} />
            <Bar
              dataKey="revenue"
              name="Daily Sales"
              fill={CRAFTORA_CHART_COLORS.terracotta}
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (mode === 'order-trends') {
    return (
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5D9CA" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#6E6257', fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fill: '#6E6257', fontSize: 12 }} />
            <Tooltip content={<CraftTooltip />} />
            <Line
              type="monotone"
              dataKey="orders"
              name="Orders"
              stroke={CRAFTORA_CHART_COLORS.forestGreen}
              strokeWidth={3}
              dot={{ r: 4, fill: CRAFTORA_CHART_COLORS.mutedGold, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="units"
              name="Units Sold"
              stroke={CRAFTORA_CHART_COLORS.terracotta}
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="craftoraRevenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={CRAFTORA_CHART_COLORS.terracotta} stopOpacity={0.28} />
              <stop offset="95%" stopColor={CRAFTORA_CHART_COLORS.terracotta} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5D9CA" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: '#6E6257', fontSize: 12 }} />
          <YAxis
            tick={{ fill: '#6E6257', fontSize: 12 }}
            tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
          />
          <Tooltip content={<CraftTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke={CRAFTORA_CHART_COLORS.terracotta}
            strokeWidth={3}
            fill="url(#craftoraRevenueFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
