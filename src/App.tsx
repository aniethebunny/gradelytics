import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/Dashboard/DashboardView';
import SyllabusArchitectView from './components/SyllabusArchitect/SyllabusArchitectView';
import VibeGradingView from './components/VibeGrading/VibeGradingView';
import AnalyticsView from './components/Analytics/AnalyticsView';
import ApiSettingsModal from './components/Settings/ApiSettingsModal';
import { NavView } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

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
      <Sidebar activeView={activeView} onNavigate={setActiveView} onOpenSettings={() => setSettingsOpen(true)} />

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
        >
          {mobileMenuOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute left-0 top-14 bottom-0 w-64 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <Sidebar activeView={activeView} onNavigate={(v) => { setActiveView(v); setMobileMenuOpen(false); }} onOpenSettings={() => { setSettingsOpen(true); setMobileMenuOpen(false); }} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64 pt-0 lg:pt-0 pt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
          {renderView()}
        </div>
      </main>

      {/* API Settings Modal */}
      <ApiSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}