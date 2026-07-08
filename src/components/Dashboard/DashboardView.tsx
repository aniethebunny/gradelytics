import { FileCheck, TrendingUp, Clock, BookOpen } from 'lucide-react';
import MetricCard from './MetricCard';
import GradeDistributionChart from './GradeDistributionChart';
import { mockGradingRecords, mockGradeDistribution } from '../../data/mockData';

function getScoreColor(score: number): string {
  if (score >= 85) return 'text-emerald-600 bg-emerald-50';
  if (score >= 70) return 'text-blue-600 bg-blue-50';
  if (score >= 60) return 'text-amber-600 bg-amber-50';
  return 'text-red-600 bg-red-50';
}

function getGradeBadge(grade: string): string {
  const map: Record<string, string> = {
    'A': 'bg-emerald-100 text-emerald-700',
    'B': 'bg-blue-100 text-blue-700',
    'C': 'bg-amber-100 text-amber-700',
    'D': 'bg-orange-100 text-orange-700',
    'F': 'bg-red-100 text-red-700',
  };
  return map[grade] || 'bg-gray-100 text-gray-700';
}

export default function DashboardView() {
  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Essays Graded"
          value="142"
          subtitle="+12 this week"
          icon={FileCheck}
          delay={0}
        />
        <MetricCard
          title="Average Class Score"
          value="78.4"
          subtitle="/ 100 — B+ Average"
          icon={TrendingUp}
          colorClass="text-blue-600"
          delay={100}
        />
        <MetricCard
          title="Time Saved"
          value="24.5"
          subtitle="Hours this semester"
          icon={Clock}
          colorClass="text-amber-600"
          delay={200}
        />
        <MetricCard
          title="Active Courses"
          value="3"
          subtitle="CS, MATH, ENG"
          icon={BookOpen}
          colorClass="text-violet-600"
          delay={300}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Recent Grading Activity */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-border p-5 shadow-sm animate-fade-in" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          <h3 className="text-base font-semibold text-foreground mb-4">Recent Grading Activity</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Student</th>
                  <th className="text-left py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Course</th>
                  <th className="text-center py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Score</th>
                  <th className="text-center py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Grade</th>
                  <th className="text-right py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Date</th>
                  <th className="text-right py-3 px-2" />
                </tr>
              </thead>
              <tbody>
                {mockGradingRecords.map((record, i) => (
                  <tr
                    key={record.id}
                    className="border-b border-border/50 hover:bg-muted/50 transition-colors duration-150 cursor-pointer"
                    style={{ animationDelay: `${150 + i * 50}ms` }}
                  >
                    <td className="py-3 px-2">
                      <span className="font-medium text-foreground">{record.studentName}</span>
                    </td>
                    <td className="py-3 px-2 text-secondary">{record.course}</td>
                    <td className={`py-3 px-2 text-center font-semibold ${getScoreColor(record.score).split(' ')[0]}`}>
                      {record.score}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${getGradeBadge(record.grade)}`}>
                        {record.grade}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-secondary text-xs">{record.date}</td>
                    <td className="py-3 px-2 text-right">
                      <button className="text-xs text-emerald-600 hover:text-emerald-700 font-medium hover:underline cursor-pointer transition-colors">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Grade Distribution Chart */}
        <div className="lg:col-span-2">
          <GradeDistributionChart data={mockGradeDistribution} />
        </div>
      </div>
    </div>
  );
}