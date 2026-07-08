import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  colorClass?: string;
  delay?: number;
}

export default function MetricCard({ title, value, subtitle, icon: Icon, colorClass = 'text-emerald-600', delay = 0 }: MetricCardProps) {
  return (
    <div
      className="bg-white rounded-xl border border-border p-5 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-secondary">{title}</p>
          <p className="text-2xl font-bold text-foreground tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-emerald-600 font-medium">{subtitle}</p>
          )}
        </div>
        <div className={`p-2.5 rounded-lg bg-muted group-hover:scale-110 group-hover:${colorClass.replace('text-', 'bg-').replace('600', '50').replace('500', '50')} transition-all duration-300`}>
          <Icon className={`w-5 h-5 ${colorClass}`} />
        </div>
      </div>
    </div>
  );
}