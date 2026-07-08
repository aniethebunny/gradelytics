import { GraduationCap, LayoutDashboard, FileText, BrainCircuit, BarChart3, Settings, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NavView } from '../types';
import { hasApiKey } from '../utils/api';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenSettings: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems: { id: NavView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'syllabus', label: 'Syllabus Architect', icon: FileText },
  { id: 'grading', label: 'VibeGrading Simulator', icon: BrainCircuit },
  { id: 'analytics', label: 'Analytics & History', icon: BarChart3 },
];

export default function Sidebar({ activeView, onNavigate, onOpenSettings, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-white border-r border-border flex flex-col z-50 transition-all duration-300 ease-out ${collapsed ? 'w-20' : 'w-64'}`}
      aria-label="Main sidebar"
    >
      {/* Logo + Toggle */}
      <div className={`flex items-center border-b border-border ${collapsed ? 'px-4 py-4 justify-center' : 'px-6 pt-6 pb-4 gap-3'}`}>
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-md flex-shrink-0">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-foreground tracking-tight">Gradelytics</h1>
            <p className="text-[11px] text-secondary font-medium">AI Grading Platform</p>
          </div>
        )}
        {/* Toggle button */}
        <button
          onClick={onToggleCollapse}
          className={`flex-shrink-0 p-1.5 rounded-lg text-secondary hover:text-foreground hover:bg-muted transition-colors duration-150 cursor-pointer ${collapsed ? '-mr-1' : ''}`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                collapsed ? 'justify-center px-2' : ''
              } ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 nav-active'
                  : 'text-secondary hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-emerald-600' : ''}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {/* Tooltip on collapsed */}
              {collapsed && (
                <span className="absolute left-full ml-3 px-2.5 py-1.5 bg-foreground text-white text-xs font-medium rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 pointer-events-none z-[60] shadow-lg">
                  {item.label}
                  <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-foreground" />
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className={`border-t border-border space-y-3 ${collapsed ? 'px-3 py-4' : 'px-4 py-4'}`}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold shadow-sm flex-shrink-0">
            MA
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">Prof. Muhammad Ayyas</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`w-1.5 h-1.5 rounded-full shadow-sm ${hasApiKey() ? 'bg-green-500 shadow-green-400/50' : 'bg-amber-500 shadow-amber-400/50'}`} />
                <span className="text-[11px] text-secondary truncate">
                  {hasApiKey() ? 'Connected to Fireworks AI' : 'No API key set'}
                </span>
              </div>
            </div>
          )}
        </div>
        <button
          onClick={onOpenSettings}
          className={`group relative w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-muted/60 hover:bg-muted text-sm font-medium text-secondary hover:text-foreground transition-all cursor-pointer ${collapsed ? 'px-2' : ''}`}
        >
          <Settings className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>API Settings</span>}
          {collapsed && (
            <span className="absolute left-full ml-3 px-2.5 py-1.5 bg-foreground text-white text-xs font-medium rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 pointer-events-none z-[60] shadow-lg">
              API Settings
              <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-foreground" />
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}