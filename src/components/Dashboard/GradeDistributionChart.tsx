import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { GradeDistribution } from '../../types';

interface GradeDistributionChartProps {
  data: GradeDistribution[];
}

export default function GradeDistributionChart({ data }: GradeDistributionChartProps) {
  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-sm animate-fade-in" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
      <h3 className="text-base font-semibold text-foreground mb-4">Grade Distribution</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis dataKey="grade" tick={{ fill: '#64748B', fontSize: 13 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748B', fontSize: 13 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                fontSize: '13px',
              }}
              cursor={{ fill: 'rgba(5, 150, 105, 0.08)' }}
            />
            <Bar
              dataKey="count"
              radius={[6, 6, 0, 0]}
              barSize={48}
              animationDuration={800}
              animationBegin={300}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-center gap-4 mt-3 text-xs text-secondary">
        {data.map((d) => (
          <div key={d.grade} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.fill }} />
            <span>{d.grade}: {d.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}