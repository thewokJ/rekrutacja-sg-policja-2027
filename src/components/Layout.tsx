import type { ReactNode } from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  Dumbbell,
  LayoutDashboard,
  ListChecks,
  Moon,
  Settings,
  Shield,
  Sun,
} from 'lucide-react';
import type { Formation, NavTab, TargetPlan, ThemeMode } from '../types/app';

interface LayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  formation: Formation;
  onFormationChange: (f: Formation) => void;
  targetPlan: TargetPlan;
  onTargetPlanChange: (p: TargetPlan) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Pulpit', shortLabel: 'Pulpit', icon: LayoutDashboard },
  { id: 'knowledge', label: 'Test wiedzy', shortLabel: 'Wiedza', icon: BookOpen },
  { id: 'fitness', label: 'Sprawność fizyczna', shortLabel: 'Sprawność', icon: Dumbbell },
  { id: 'guides', label: 'Porady i dokumenty', shortLabel: 'Porady', icon: Compass },
  { id: 'timeline', label: 'Terminarz', shortLabel: 'Terminarz', icon: ListChecks },
  { id: 'calendar', label: 'Kalendarz', shortLabel: 'Kalendarz', icon: Calendar },
  { id: 'settings', label: 'Ustawienia', shortLabel: 'Więcej', icon: Settings },
];

export function Layout({
  activeTab,
  onTabChange,
  formation,
  onFormationChange,
  targetPlan,
  onTargetPlanChange,
  theme,
  onToggleTheme,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-subtle bg-[var(--surface-card)]">
        <div className="px-5 py-5 border-b border-subtle flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sg-800 text-amber-100 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm tracking-tight leading-tight">Rekrutacja 2027</div>
            <div className="text-xs text-muted truncate">SG (NwOSG) · KSP</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-sg-800 text-white dark:bg-sg-600'
                    : 'text-secondary hover:bg-[var(--surface-muted)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-subtle space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Cel główny SG
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl surface-muted">
            <button
              onClick={() => onTargetPlanChange('2027-03-08')}
              className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                targetPlan === '2027-03-08'
                  ? 'bg-[var(--surface-card)] text-sg-800 dark:text-sg-100 shadow-xs'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              8 mar
            </button>
            <button
              onClick={() => onTargetPlanChange('2027-06-28')}
              className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                targetPlan === '2027-06-28'
                  ? 'bg-[var(--surface-card)] text-amber-600 dark:text-amber-500 shadow-xs'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              28 cze
            </button>
          </div>
          <button
            onClick={onToggleTheme}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-subtle text-xs font-medium text-secondary hover:bg-[var(--surface-muted)] transition cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            {theme === 'light' ? 'Motyw ciemny' : 'Motyw jasny'}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-subtle bg-[var(--surface-card)]/92 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="w-8 h-8 rounded-lg bg-sg-800 text-amber-100 flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm">Rekrutacja 2027</span>
            </div>

            {/* Formation Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl surface-muted">
              {(
                [
                  { id: 'both', label: 'Obie' },
                  { id: 'sg', label: 'SG' },
                  { id: 'policja', label: 'KSP' },
                ] as { id: Formation; label: string }[]
              ).map((opt) => {
                const active = formation === opt.id;
                const activeClass =
                  opt.id === 'policja'
                    ? 'bg-pol-800 text-white'
                    : opt.id === 'sg'
                      ? 'bg-sg-800 text-white'
                      : 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs';
                return (
                  <button
                    key={opt.id}
                    onClick={() => onFormationChange(opt.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      active ? activeClass : 'text-secondary hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-muted">
              <span>M · do 30 lat ·</span>
              <span className="font-semibold text-[var(--text-primary)]">
                Cel: {targetPlan === '2027-03-08' ? '8 marca 2027 (Plan A)' : '28 czerwca 2027 (Plan B)'}
              </span>
            </div>

            <button
              onClick={onToggleTheme}
              aria-label="Przełącz motyw"
              className="lg:hidden p-2 rounded-lg border border-subtle text-secondary hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-subtle bg-[var(--surface-card)]/95 backdrop-blur-md">
        <div className="grid grid-cols-7 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition cursor-pointer ${
                  active ? 'text-sg-800 dark:text-sg-100' : 'text-muted'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
