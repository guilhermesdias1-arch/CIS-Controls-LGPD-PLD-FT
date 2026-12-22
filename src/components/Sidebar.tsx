import React from 'react';
import {
  LayoutDashboard,
  ClipboardCheck,
  Grid3X3,
  AlertTriangle,
  GitCompareArrows,
  BarChart3,
  FileText,
  BookOpen,
  X,
} from 'lucide-react';
import { ActiveSection } from '../types/grc';

interface SidebarProps {
  activeSection: ActiveSection;
  onSelect: (section: ActiveSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: ActiveSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'questionnaire', label: 'Questionário IG1–IG3', icon: ClipboardCheck },
  { id: 'heatmap', label: 'Pontuação & Heatmap', icon: Grid3X3 },
  { id: 'gaps', label: 'Top 10 Gaps & Plano', icon: AlertTriangle },
  { id: 'mapping', label: 'Mapeamento LGPD/PLD', icon: GitCompareArrows },
  { id: 'metrics', label: 'Métricas & Impacto', icon: BarChart3 },
  { id: 'executive', label: 'Relatório Executivo', icon: FileText },
  { id: 'sources', label: 'Fontes & Normativos', icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
}) => {
  const handlePick = (id: ActiveSection) => {
    onSelect(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden no-print"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-out no-print lg:sticky lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={() => handlePick('overview')}
              className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
                GRC Lab
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
              aria-label="Fechar menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E3A5F] ${
                    isActive
                      ? 'bg-[#1E3A5F] text-white font-medium'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-normal'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-200 text-xs text-slate-500 space-y-1.5 leading-relaxed">
          <p className="font-medium text-slate-700">Escopo Lab / Portfólio</p>
          <p>CIS Controls v8 (01–18)</p>
          <p>LGPD · Lei 9.613 · BCB 3.978</p>
          <p className="pt-1 text-slate-400">Dados sintéticos · Sem dados reais de clientes</p>
        </div>
      </aside>
    </>
  );
};
