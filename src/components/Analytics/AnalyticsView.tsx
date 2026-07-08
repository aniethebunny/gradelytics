import { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Award, FileText, Users } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyticsHistoryData, mockTrendData } from '../../data/mockData';

function getScoreColor(score: number): string {
  if (score >= 85) return 'text-emerald-600';
  if (score >= 70) return 'text-blue-600';
  if (score >= 60) return 'text-amber-600';
  return 'text-red-600';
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

const statsCards = [
  {
    title: 'Total Essays',
    value: '142',
    change: '+12.7%',
    up: true,
    icon: FileText,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    title: 'Average Score',
    value: '78.4',
    change: '+3.2%',
    up: true,
    icon: TrendingUp,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    title: 'Top Performer',
    value: 'Aisha M.',
    change: '95% avg',
    up: true,
    icon: Award,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
  },
  {
    title: 'Pass Rate',
    value: '89.4%',
    change: '-2.1%',
    up: false,
    icon: Users,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
];

export default function AnalyticsView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('All Courses');

  const filteredRecords = analyticsHistoryData.filter((record) => {
    const matchesSearch = record.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = selectedCourse === 'All Courses' || record.course === selectedCourse;
    return matchesSearch && matchesCourse;
  });

  const courses = ['All Courses', ...new Set(analyticsHistoryData.map((r) => r.course))];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Analytics & History</h2>
        <p className="text-sm text-secondary mt-1">Track grading trends, performance metrics, and historical data</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="bg-white rounded-xl border border-border p-5 shadow-sm animate-fade-in hover:shadow-md transition-all duration-300"
              style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-secondary">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <div className={`flex items-center gap-1 text-xs font-medium ${stat.up ? 'text-emerald-600' : 'text-red-500'}`}>
                    {stat.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {stat.change}
                  </div>
                </div>
                <div className={`p-2.5 rounded-lg ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trend Chart */}
      <div className="bg-white rounded-xl border border-border p-5 shadow-sm animate-fade-in" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
        <h3 className="text-base font-semibold text-foreground mb-4">Grading Activity (Past Week)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockTrendData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 13 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 13 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  fontSize: '13px',
                }}
              />
              <Line
                type="monotone"
                dataKey="essays"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ fill: '#059669', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#059669' }}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-border p-5 shadow-sm animate-fade-in" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-semibold text-foreground">Grading History</h3>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or course..."
                className="pl-9 pr-4 py-2 rounded-lg border border-border bg-white text-sm text-foreground placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all w-full sm:w-56"
              />
            </div>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="px-3 py-2 rounded-lg border border-border bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all cursor-pointer"
            >
              {courses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Student</th>
                <th className="text-left py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Course</th>
                <th className="text-center py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Score</th>
                <th className="text-center py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Grade</th>
                <th className="text-right py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Date</th>
                <th className="text-center py-3 px-2 text-secondary font-medium text-xs uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-8 h-8 text-border" />
                      <p className="text-sm text-secondary">No records match your search criteria</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record, i) => (
                  <tr
                    key={record.id}
                    className="border-b border-border/50 hover:bg-muted/50 transition-colors duration-150 cursor-pointer"
                  >
                    <td className="py-3 px-2">
                      <span className="font-medium text-foreground">{record.studentName}</span>
                    </td>
                    <td className="py-3 px-2 text-secondary">{record.course}</td>
                    <td className={`py-3 px-2 text-center font-semibold ${getScoreColor(record.score)}`}>
                      {record.score}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${getGradeBadge(record.grade)}`}>
                        {record.grade}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-secondary text-xs">{record.date}</td>
                    <td className="py-3 px-2 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        record.score >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {record.score >= 70 ? 'Passed' : 'Needs Review'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
          <p className="text-xs text-secondary">
            Showing {filteredRecords.length} of {analyticsHistoryData.length} records
          </p>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1.5 rounded-md bg-muted text-secondary text-xs font-medium hover:bg-border transition-colors cursor-pointer">
              Previous
            </button>
            <button className="px-3 py-1.5 rounded-md bg-emerald-600 text-white text-xs font-medium cursor-pointer">
              1
            </button>
            <button className="px-3 py-1.5 rounded-md bg-muted text-secondary text-xs font-medium hover:bg-border transition-colors cursor-pointer">
              2
            </button>
            <button className="px-3 py-1.5 rounded-md bg-muted text-secondary text-xs font-medium hover:bg-border transition-colors cursor-pointer">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}