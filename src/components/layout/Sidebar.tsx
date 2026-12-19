import { LayoutTemplate, Layers, Palette, ShieldCheck } from 'lucide-react';
import { SectionsPanel } from '../sidebar/SectionsPanel';
import { TemplatesPanel } from '../sidebar/TemplatesPanel';
import { DesignPanel } from '../sidebar/DesignPanel';
import { AtsScorePanel } from '../sidebar/AtsScorePanel';

export type SidebarTab = 'sections' | 'templates' | 'design' | 'ats';

interface SidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  onOpenAddSection: () => void;
}

const TABS: { id: SidebarTab; label: string; icon: typeof Layers }[] = [
  { id: 'sections', label: 'Sections', icon: Layers },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'ats', label: 'ATS Score', icon: ShieldCheck },
];

export function Sidebar({ activeTab, onTabChange, onOpenAddSection }: SidebarProps) {
  return (
    <aside className="no-print flex h-[calc(100vh-3.5rem)] w-full shrink-0 flex-col border-r border-slate-200 bg-white lg:w-[324px] xl:w-[356px]">
      {/* Tab Bar */}
      <nav className="grid grid-cols-4 border-b border-slate-200 bg-slate-50/70 p-1 gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[10.5px] font-semibold transition sm:flex-row sm:gap-1 sm:py-2 sm:text-[11px] ${
                active
                  ? 'bg-white text-teal-700 shadow-sm ring-1 ring-slate-200'
                  : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.id === 'ats' ? 'ATS' : tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Scrollable Panel Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'sections' && (
          <SectionsPanel onOpenAddSection={onOpenAddSection} />
        )}
        {activeTab === 'templates' && <TemplatesPanel />}
        {activeTab === 'design' && <DesignPanel />}
        {activeTab === 'ats' && <AtsScorePanel />}
      </div>
    </aside>
  );
}
