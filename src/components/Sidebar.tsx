import { GraduationCap, LayoutDashboard, FileText, BrainCircuit, BarChart3 } from 'lucide-react';
import { NavView } from '../types';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
}

const navItems: { id: NavView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'syllabus', label: 'Syllabus Architect', icon: FileText },
  { id: 'grading', label: 'VibeGrading Simulator', icon: BrainCircuit },
  { id: 'analytics', label: 'Analytics & History', icon: BarChart3 },
];

export default function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-border flex flex-col z-50">
      {/* Logo */}
      <div className="px-6 pt-6 pb-4 flex items-center gap-3 border-b border-border">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-md">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground tracking-tight">Gradelytics</h1>
          <p className="text-[11px] text-secondary font-medium">AI Grading Platform</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 nav-active'
                  : 'text-secondary hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="px-4 py-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            MA
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">Prof. Muhammad Ayyas</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-sm shadow-green-400/50" />
              <span className="text-[11px] text-secondary truncate">Connected to Fireworks AI</span>
            </div>
          </div>
        </div>
        <div className="mt-2 px-2.5 py-1.5 bg-emerald-50 rounded-md border border-emerald-100">
          <p className="text-[11px] text-emerald-700 font-medium text-center">Gemma 4 Model Active</p>
        </div>
      </div>
    </aside>
  );
}