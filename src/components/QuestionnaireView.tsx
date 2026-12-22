import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { ControlDomain, IGLevel, MaturityScore } from '../types/grc';
import { MATURITY_LEVELS } from '../data/cisControls';
import { ControlAssessmentResult, QuestionScoresMap } from '../utils/scoring';

interface QuestionnaireViewProps {
  results: ControlAssessmentResult[];
  scores: QuestionScoresMap;
  targetIG: IGLevel;
  onScoreChange: (questionId: string, score: MaturityScore) => void;
}

const DOMAIN_OPTIONS: ('Todos' | ControlDomain)[] = [
  'Todos',
  'Governança & Ativos',
  'Proteção de Dados & Acesso',
  'Defesa & Detecção',
  'Operações & Resiliência',
];

const IG_FILTERS: ('Todos' | IGLevel)[] = ['Todos', 'IG1', 'IG2', 'IG3'];

export const QuestionnaireView: React.FC<QuestionnaireViewProps> = ({
  results,
  scores,
  targetIG,
  onScoreChange,
}) => {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'Todos' | ControlDomain>('Todos');
  const [igFilter, setIgFilter] = useState<'Todos' | IGLevel>('Todos');
  const [expandedIds, setExpandedIds] = useState<number[]>([3, 6, 15]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const expandAll = () => setExpandedIds(results.map((r) => r.control.id));
  const collapseAll = () => setExpandedIds([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return results.filter((r) => {
      if (domainFilter !== 'Todos' && r.control.domain !== domainFilter) return false;
      if (q) {
        const hay = [
          r.control.code,
          r.control.titlePt,
          r.control.titleEn,
          ...r.control.lgpdArticles,
          ...r.control.pldftArticles,
          ...r.control.questions.map((item) => `${item.question} ${item.expectedEvidence}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [results, domainFilter, search]);

  return (
    <div className="space-y-6">
      {/* Intro & Filters */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl lg:text-2xl font-bold text-slate-900">
              1. Questionário de Avaliação por Controle (IG1 / IG2 / IG3)
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl">
              Ajuste qualquer nota de 0 a 5 para simular a evolução da postura. O heatmap, a aderência
              ponderada ({targetIG}), a redução de risco e o relatório executivo atualizam em tempo real.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={expandAll}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
            >
              Expandir todos
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
            >
              Recolher
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-slate-100">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar controle, salvaguarda, evidência, LGPD ou BCB..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F]"
            />
          </div>

          <div className="lg:col-span-4">
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value as 'Todos' | ControlDomain)}
              aria-label="Filtrar por domínio"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
            >
              {DOMAIN_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d === 'Todos' ? 'Todos os domínios' : d}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {IG_FILTERS.map((ig) => (
              <button
                key={ig}
                type="button"
                onClick={() => setIgFilter(ig)}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  igFilter === ig
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ig}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Controls List */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900">
              Nenhum controle encontrado para os filtros atuais.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDomainFilter('Todos');
                setIgFilter('Todos');
              }}
              className="text-xs font-medium text-[#1E3A5F] hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        )}

        {filtered.map((res) => {
          const { control } = res;
          const isOpen = expandedIds.includes(control.id);
          const m = MATURITY_LEVELS[res.roundedScore];
          const visibleQuestions = control.questions.filter(
            (q) => igFilter === 'Todos' || q.ig === igFilter
          );

          return (
            <section
              key={control.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleExpand(control.id)}
                className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                aria-expanded={isOpen}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#1E3A5F]">{control.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{control.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{control.totalSafeguards} safeguards</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Peso {control.riskWeight}/5</span>
                  </div>
                  <h2 className="text-sm lg:text-base font-semibold text-slate-900">
                    {control.titlePt}
                  </h2>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <div className="text-right">
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {res.currentAvg.toFixed(1)} / {res.targetScore.toFixed(1)}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {m.short} · {res.adherencePct.toFixed(0)}%
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-slate-200 px-5 py-5 space-y-5 bg-slate-50/50">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 text-xs text-slate-600 pb-4 border-b border-slate-200">
                    <p className="max-w-2xl leading-relaxed">{control.summary}</p>
                    <div className="text-slate-500 space-y-0.5 lg:text-right shrink-0">
                      <p>LGPD: {control.lgpdArticles.join(', ')}</p>
                      <p>PLD/FT: {control.pldftArticles.join(', ')}</p>
                      <p className="font-mono text-[11px] text-slate-400">{control.sourceRef}</p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {visibleQuestions.map((q) => {
                      const val = scores[q.id] ?? control.baselineScore;
                      const qLevel = MATURITY_LEVELS[val];
                      return (
                        <div key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="space-y-1.5 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                                <span className="font-mono font-semibold text-slate-800">
                                  {q.ig}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">Safeguard {q.safeguardRef}</span>
                                {q.lgpdRef && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>LGPD {q.lgpdRef}</span>
                                  </>
                                )}
                                {q.pldftRef && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{q.pldftRef}</span>
                                  </>
                                )}
                              </div>
                              <p className="text-sm font-medium text-slate-900 leading-relaxed">
                                {q.question}
                              </p>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                <span className="font-semibold text-slate-700">
                                  Evidência esperada:
                                </span>{' '}
                                {q.expectedEvidence}
                              </p>
                            </div>

                            <div className="shrink-0 space-y-1.5 lg:text-right">
                              <p className="text-xs text-slate-500">
                                Nota: <span className="font-semibold text-slate-800">{qLevel.label}</span>
                              </p>
                              <div
                                className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-md"
                                role="radiogroup"
                                aria-label={`Nota de maturidade para ${control.code} ${q.ig}`}
                              >
                                {([0, 1, 2, 3, 4, 5] as MaturityScore[]).map((n) => (
                                  <button
                                    key={n}
                                    type="button"
                                    onClick={() => onScoreChange(q.id, n)}
                                    className={`w-8 h-8 font-mono text-xs font-semibold rounded transition-colors tabular-nums ${
                                      val === n
                                        ? 'bg-[#1E3A5F] text-white'
                                        : 'bg-white text-slate-700 hover:bg-slate-100'
                                    }`}
                                    aria-pressed={val === n}
                                  >
                                    {n}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
