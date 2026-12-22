import { useEffect, useMemo, useState } from 'react';
import { Download, Menu, RotateCcw } from 'lucide-react';
import { ActiveSection, IGLevel, MaturityScore } from './types/grc';
import { CIS_CONTROLS } from './data/cisControls';
import {
  computeControlResults,
  computePortfolioMetrics,
  exportAssessmentCsv,
  getInitialQuestionScores,
  QuestionScoresMap,
} from './utils/scoring';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { QuestionnaireView } from './components/QuestionnaireView';
import { HeatmapView } from './components/HeatmapView';
import { GapsRoadmapView } from './components/GapsRoadmapView';
import { MappingView } from './components/MappingView';
import { MetricsView } from './components/MetricsView';
import { ExecutiveReportView } from './components/ExecutiveReportView';
import { SourcesView } from './components/SourcesView';

const STORAGE_KEY_SCORES = 'grc-lab-cisv8-scores-v1';
const STORAGE_KEY_IG = 'grc-lab-cisv8-target-ig-v1';

const SECTION_LABELS: Record<ActiveSection, string> = {
  overview: 'Visão Geral',
  questionnaire: 'Questionário IG1–IG3',
  heatmap: 'Pontuação & Heatmap',
  gaps: 'Top 10 Gaps & Plano',
  mapping: 'Mapeamento LGPD / PLD-FT',
  metrics: 'Métricas & Impacto',
  executive: 'Relatório Executivo',
  sources: 'Fontes & Normativos',
};

function loadInitialScores(): QuestionScoresMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SCORES);
    if (raw) {
      const parsed = JSON.parse(raw) as QuestionScoresMap;
      return { ...getInitialQuestionScores(CIS_CONTROLS), ...parsed };
    }
  } catch {
    // ignore storage errors
  }
  return getInitialQuestionScores(CIS_CONTROLS);
}

function loadInitialIG(): IGLevel {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_IG);
    if (raw === 'IG1' || raw === 'IG2' || raw === 'IG3') return raw;
  } catch {
    // ignore
  }
  return 'IG2';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [targetIG, setTargetIG] = useState<IGLevel>(loadInitialIG);
  const [scores, setScores] = useState<QuestionScoresMap>(loadInitialScores);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SCORES, JSON.stringify(scores));
    } catch {
      // ignore
    }
  }, [scores]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_IG, targetIG);
    } catch {
      // ignore
    }
  }, [targetIG]);

  const results = useMemo(
    () => computeControlResults(CIS_CONTROLS, scores, targetIG),
    [scores, targetIG]
  );

  const metrics = useMemo(() => computePortfolioMetrics(results), [results]);

  const handleScoreChange = (questionId: string, score: MaturityScore) => {
    setScores((prev) => ({ ...prev, [questionId]: score }));
  };

  const handleReset = () => {
    const baseline = getInitialQuestionScores(CIS_CONTROLS);
    setScores(baseline);
    setTargetIG('IG2');
  };

  const handleNavigate = (section: ActiveSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onSelect={handleNavigate}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav className="flex items-center gap-2 text-sm min-w-0" aria-label="Breadcrumb">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                Case CIS v8 · LGPD · PLD/FT
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden sm:flex items-center gap-0.5 p-1 bg-slate-100 rounded-md"
              role="group"
              aria-label="Grupo de implementação alvo"
            >
              {(['IG1', 'IG2', 'IG3'] as IGLevel[]).map((ig) => (
                <button
                  key={ig}
                  type="button"
                  onClick={() => setTargetIG(ig)}
                  className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors whitespace-nowrap ${
                    targetIG === ig
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {ig}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReset}
              title="Restaurar notas do cenário sintético"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Restaurar</span>
            </button>

            <button
              type="button"
              onClick={() => exportAssessmentCsv(results, targetIG)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Exportar CSV</span>
            </button>
          </div>
        </header>

        {/* Mobile IG selector strip */}
        <div className="sm:hidden px-4 py-2 bg-white border-b border-slate-200 flex items-center justify-between text-xs no-print">
          <span className="text-slate-600 font-medium">Nível alvo:</span>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
            {(['IG1', 'IG2', 'IG3'] as IGLevel[]).map((ig) => (
              <button
                key={ig}
                type="button"
                onClick={() => setTargetIG(ig)}
                className={`px-2.5 py-1 font-mono font-medium rounded ${
                  targetIG === ig ? 'bg-[#1E3A5F] text-white' : 'text-slate-600'
                }`}
              >
                {ig}
              </button>
            ))}
          </div>
        </div>

        {/* Main Viewport */}
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8 max-w-[1280px] w-full mx-auto">
          {activeSection === 'overview' && (
            <OverviewView
              metrics={metrics}
              results={results}
              targetIG={targetIG}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'questionnaire' && (
            <QuestionnaireView
              results={results}
              scores={scores}
              targetIG={targetIG}
              onScoreChange={handleScoreChange}
            />
          )}
          {activeSection === 'heatmap' && (
            <HeatmapView results={results} metrics={metrics} targetIG={targetIG} />
          )}
          {activeSection === 'gaps' && <GapsRoadmapView />}
          {activeSection === 'mapping' && <MappingView />}
          {activeSection === 'metrics' && (
            <MetricsView results={results} metrics={metrics} targetIG={targetIG} />
          )}
          {activeSection === 'executive' && (
            <ExecutiveReportView metrics={metrics} results={results} targetIG={targetIG} />
          )}
          {activeSection === 'sources' && <SourcesView />}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 lg:px-8 py-4 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2 no-print">
          <span>
            GRC Lab · Portfólio Técnico — CIS Controls v8, LGPD (Lei 13.709/2018) e PLD/FT (Lei
            9.613/1998 · Circ. BCB 3.978/2020)
          </span>
          <span>Cenário sintético · Sem dados sensíveis de clientes</span>
        </footer>
      </div>
    </div>
  );
}
