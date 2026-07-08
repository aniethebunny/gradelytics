import { useState, useCallback } from 'react';
import { Menu, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/Dashboard/DashboardView';
import SyllabusArchitectView from './components/SyllabusArchitect/SyllabusArchitectView';
import VibeGradingView from './components/VibeGrading/VibeGradingView';
import AnalyticsView from './components/Analytics/AnalyticsView';
import ApiSettingsModal from './components/Settings/ApiSettingsModal';
import { NavView } from './types';

const SIDEBAR_COLLAPSED_KEY = 'gradelytics-sidebar-collapsed';

function getInitialCollapsed(): boolean {
  try {
    const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    return stored === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialCollapsed);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleNavigate = useCallback((view: NavView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  }, []);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'syllabus':
        return <SyllabusArchitectView />;
      case 'grading':
        return <VibeGradingView />;
      case 'analytics':
        return <AnalyticsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenSettings={() => setSettingsOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
      />

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-border flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
            <span className="text-white text-xs font-bold">G</span>
          </div>
          <span className="font-bold text-foreground text-sm">Gradelytics</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute left-0 top-14 bottom-0 w-64 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <Sidebar
              activeView={activeView}
              onNavigate={handleNavigate}
              onOpenSettings={() => { setSettingsOpen(true); setMobileMenuOpen(false); }}
              collapsed={false}
              onToggleCollapse={() => {}}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`pt-14 lg:pt-0 transition-all duration-300 ease-out ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
          <div key={activeView} className="animate-slide-up">
            {renderView()}
          </div>
        </div>
      </main>

      {/* API Settings Modal */}
      <ApiSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}