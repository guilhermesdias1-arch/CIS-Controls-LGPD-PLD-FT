import React, { useState } from 'react';
import { IGLevel, MaturityScore } from '../types/grc';
import { MATURITY_LEVELS } from '../data/cisControls';
import { ControlAssessmentResult, PortfolioMetrics } from '../utils/scoring';

interface HeatmapViewProps {
  results: ControlAssessmentResult[];
  metrics: PortfolioMetrics;
  targetIG: IGLevel;
}

type SortKey = 'id' | 'exposure' | 'adherence';

export const HeatmapView: React.FC<HeatmapViewProps> = ({ results, metrics, targetIG }) => {
  const [sortBy, setSortBy] = useState<SortKey>('id');

  const sorted = [...results].sort((a, b) => {
    if (sortBy === 'exposure') return b.weightedRiskExposure - a.weightedRiskExposure;
    if (sortBy === 'adherence') return a.adherencePct - b.adherencePct;
    return a.control.id - b.control.id;
  });

  const cellStyle = (score: number) => {
    const rounded = Math.round(Math.max(0, Math.min(5, score))) as MaturityScore;
    return MATURITY_LEVELS[rounded];
  };

  return (
    <div className="space-y-6">
      {/* Scoring Method */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="space-y-1">
          <h1 className="text-xl lg:text-2xl font-bold text-slate-900">
            2. Método de Pontuação e Heatmap de Maturidade
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl">
            Modelo híbrido inspirado em CMMI/NIST e CIS Controls v8: cada controle recebe notas 0–5 por
            grupo de implementação (IG1/IG2/IG3), ponderadas pelo peso de risco regulatório (1–5) para
            o contexto LGPD e PLD/FT.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-800">Nota do Controle</p>
            <p className="font-mono text-xs text-[#1E3A5F]">
              Média(IG aplicáveis até {targetIG})
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Controles são avaliados apenas nas camadas até o IG selecionado. Média atual:{' '}
              <span className="font-mono font-semibold">{metrics.avgMaturity.toFixed(1)}/5,0</span>.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-800">Aderência Ponderada (%)</p>
            <p className="font-mono text-xs text-[#1E3A5F]">
              Σ [ min(1, Atual/Meta) × Peso ] ÷ Σ Peso
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Evita que controles de baixo risco mascarem lacunas em IAM, Proteção de Dados e TPRM.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-800">Exposição de Risco do Gap</p>
            <p className="font-mono text-xs text-[#1E3A5F]">
              max(0, Meta − Atual) × Peso(1–5)
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Soma atual: <span className="font-mono font-semibold">{metrics.totalRiskExposure.toFixed(1)}</span> pts
              de <span className="font-mono">{metrics.maxPossibleRiskExposure.toFixed(1)}</span> máx.
            </p>
          </div>
        </div>

        {/* Rubric */}
        <div className="overflow-x-auto grc-scroll">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3 text-left font-medium w-36">Nível</th>
                <th className="py-2 text-left font-medium">Critério objetivo de auditoria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {([0, 1, 2, 3, 4, 5] as MaturityScore[]).map((level) => {
                const info = MATURITY_LEVELS[level];
                return (
                  <tr key={level}>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 font-mono font-semibold rounded ${info.bgClass} ${info.textClass}`}
                      >
                        {info.label}
                      </span>
                    </td>
                    <td className="py-2 text-slate-700">{info.criteria}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Heatmap Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Heatmap CIS Controls v8 (01–18) · Alvo {targetIG}
            </h2>
            <p className="text-xs text-slate-500">
              Cor sempre acompanhada de nota numérica e classificação textual (acessibilidade WCAG).
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md shrink-0">
            {(
              [
                { id: 'id', label: 'Ordem CIS' },
                { id: 'exposure', label: 'Maior Risco' },
                { id: 'adherence', label: 'Menor Aderência' },
              ] as { id: SortKey; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  sortBy === opt.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto grc-scroll">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 bg-slate-50">
                <th className="py-2.5 px-3 text-left font-semibold min-w-[230px]">Controle CIS v8</th>
                <th className="py-2.5 px-2 text-center font-semibold w-14">Peso</th>
                <th className="py-2.5 px-2 text-center font-semibold w-24">IG1</th>
                <th className="py-2.5 px-2 text-center font-semibold w-24">IG2</th>
                <th className="py-2.5 px-2 text-center font-semibold w-24">IG3</th>
                <th className="py-2.5 px-2 text-center font-semibold w-28">Média ({targetIG})</th>
                <th className="py-2.5 px-2 text-right font-semibold w-16">Meta</th>
                <th className="py-2.5 px-2 text-right font-semibold w-20">Ader. %</th>
                <th className="py-2.5 px-3 text-right font-semibold w-20">Expos.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sorted.map((r) => {
                const c1 = cellStyle(r.ig1Score);
                const c2 = cellStyle(r.ig2Score);
                const c3 = cellStyle(r.ig3Score);
                const cAvg = cellStyle(r.currentAvg);
                return (
                  <tr key={r.control.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <span className="font-mono font-semibold text-[#1E3A5F] mr-2">
                        {r.control.code}
                      </span>
                      <span className="text-slate-900 font-medium">{r.control.titlePt}</span>
                      <p className="text-[11px] text-slate-500">{r.control.domain}</p>
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-700">
                      {r.control.riskWeight}/5
                    </td>
                    <td className="p-1.5 text-center">
                      <div className={`rounded py-1.5 px-1 font-mono tabular-nums ${c1.bgClass} ${c1.textClass}`}>
                        <span className="font-semibold">{r.ig1Score}</span>{' '}
                        <span className="text-[10px] font-sans">{c1.short}</span>
                      </div>
                    </td>
                    <td className="p-1.5 text-center">
                      <div className={`rounded py-1.5 px-1 font-mono tabular-nums ${c2.bgClass} ${c2.textClass}`}>
                        <span className="font-semibold">{r.ig2Score}</span>{' '}
                        <span className="text-[10px] font-sans">{c2.short}</span>
                      </div>
                    </td>
                    <td className="p-1.5 text-center">
                      <div className={`rounded py-1.5 px-1 font-mono tabular-nums ${c3.bgClass} ${c3.textClass}`}>
                        <span className="font-semibold">{r.ig3Score}</span>{' '}
                        <span className="text-[10px] font-sans">{c3.short}</span>
                      </div>
                    </td>
                    <td className="p-1.5 text-center">
                      <div className={`rounded py-1.5 px-1 font-mono tabular-nums border border-slate-300/60 ${cAvg.bgClass} ${cAvg.textClass}`}>
                        <span className="font-semibold">{r.currentAvg.toFixed(1)}</span>{' '}
                        <span className="text-[10px] font-sans">{cAvg.short}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-600">
                      {r.targetScore.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {r.adherencePct.toFixed(0)}%
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums ${
                        r.weightedRiskExposure >= 10
                          ? 'text-red-700'
                          : r.weightedRiskExposure >= 6
                          ? 'text-amber-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {r.weightedRiskExposure.toFixed(1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
