import type { AdmissionsDataPoint } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ErrorBar,
  ResponsiveContainer,
} from 'recharts';

interface AdmissionsChartProps {
  data: AdmissionsDataPoint[];
  regionId: string;
  yAxisLabel: string;
}

export default function AdmissionsChart({ data, regionId, yAxisLabel }: AdmissionsChartProps) {
  if (data.length === 0) return null;

  const chartData = data.map(d => ({
    name: d.ageGroupLabel,
    mean: d.mean,
    sd: d.mean == null ? 0 : Math.min(d.sd ?? 0, d.mean),
  }));

  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={460}>
        <BarChart data={chartData} margin={{ top: 20, right: 28, bottom: 44, left: 72 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="2 3" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
            label={{ value: 'Age group', position: 'insideBottom', offset: -18 }}
          />
          <YAxis
            domain={[0, 'auto']}
            tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
            label={{ value: yAxisLabel, angle: -90, position: 'insideLeft', offset: 12 }}
          />
          <Tooltip />
          <Bar dataKey="mean" name={regionId} fill="var(--color-bar)">
            <ErrorBar dataKey="sd" width={4} strokeWidth={2} stroke="var(--color-bar-stroke)" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}