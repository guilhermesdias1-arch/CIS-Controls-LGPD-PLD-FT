import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { IGLevel } from '../types/grc';
import { LAB_SCENARIO, MATURITY_LEVELS, TOTAL_SAFEGUARDS_SUMMARY } from '../data/cisControls';
import { TOP_10_GAPS } from '../data/gapsAndMappings';
import { ControlAssessmentResult, PortfolioMetrics } from '../utils/scoring';

interface ExecutiveReportViewProps {
  metrics: PortfolioMetrics;
  results: ControlAssessmentResult[];
  targetIG: IGLevel;
}

export const ExecutiveReportView: React.FC<ExecutiveReportViewProps> = ({
  metrics,
  results,
  targetIG,
}) => {
  const [viewMode, setViewMode] = useState<'both' | 'slide' | 'technical'>('both');

  const handlePrint = () => {
    window.print();
  };

  const criticalCount = TOP_10_GAPS.filter((g) => g.riskSeverity === 'Crítico').length;
  const highCount = TOP_10_GAPS.filter((g) => g.riskSeverity === 'Alto').length;
  const top3Immediate = TOP_10_GAPS.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Controls bar (hidden on print) */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="space-y-0.5">
          <h1 className="text-xl font-bold text-slate-900">
            6. Relatório Executivo (1 Slide) + Página Técnica (1 Página)
          </h1>
          <p className="text-xs text-slate-600">
            Os números refletem automaticamente o estado atual do questionário ({targetIG}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {(
              [
                { id: 'both', label: 'Ambos' },
                { id: 'slide', label: '1 Slide' },
                { id: 'technical', label: '1 Página Técnica' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  viewMode === m.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            Imprimir / Salvar PDF
          </button>
        </div>
      </section>

      {/* PART A: 1-SLIDE EXECUTIVE SUMMARY */}
      {(viewMode === 'both' || viewMode === 'slide') && (
        <article className="print-frame bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm">
          {/* Slide Top Header */}
          <div className="bg-[#1E3A5F] text-white px-7 py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-mono text-slate-300 tracking-wide">
                Relatório Executivo · Comitê de Riscos e Auditoria · {LAB_SCENARIO.codename}
              </p>
              <h2 className="mt-1 text-xl lg:text-2xl font-bold tracking-tight">
                Postura de Maturidade CIS Controls v8, LGPD e PLD/FT — Alvo {targetIG}
              </h2>
            </div>
            <p className="text-xs text-slate-200 whitespace-nowrap">
              Diagnóstico sintético · Horizonte 365 dias
            </p>
          </div>

          <div className="p-7 space-y-6">
            {/* 4 Executive KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500 font-medium">Aderência atual ({targetIG})</p>
                <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {metrics.weightedAdherencePct}%
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  Meta: 100% ({metrics.controlsMeetingTarget}/18 controles)
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Maturidade ponderada</p>
                <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {metrics.avgMaturity.toFixed(1)}
                  <span className="text-base font-normal text-slate-400"> / 5,0</span>
                </p>
                <p className="text-xs text-slate-600">
                  Meta {targetIG}: {metrics.targetAvgMaturity.toFixed(1)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Redução de risco (12m)</p>
                <p className="font-mono text-3xl font-bold text-[#1E3A5F] tabular-nums">
                  −{metrics.estimatedRiskReductionPct}%
                </p>
                <p className="text-xs text-slate-600">
                  {criticalCount} gaps críticos · {highCount} altos
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Eficiência de auditoria</p>
                <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
                  {metrics.annualAuditHoursSaved}h/ano
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  −{metrics.auditEfficiencyPct}% esforço manual
                </p>
              </div>
            </div>

            {/* 3 Strategic Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs leading-relaxed">
              {/* Col 1: Situation */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Situação por domínio</h3>
                <div className="space-y-2.5">
                  {metrics.domainStats.map((d) => (
                    <div key={d.domain} className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-700 font-medium">{d.domain}</span>
                        <span className="font-mono tabular-nums text-slate-900">
                          {d.avgCurrent.toFixed(1)} / {d.avgTarget.toFixed(1)} ({d.adherencePct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded overflow-hidden">
                        <div
                          className="h-full bg-[#1E3A5F]"
                          style={{ width: `${Math.min(100, d.adherencePct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Col 2: Top 3 Priorities */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Prioridades imediatas (90 dias)
                </h3>
                <ul className="space-y-2.5">
                  {top3Immediate.map((g) => (
                    <li key={g.id} className="pb-2 border-b border-slate-100 last:border-0">
                      <p className="font-mono font-semibold text-[#1E3A5F]">
                        {g.controlCode} · Risco {g.riskSeverity}
                      </p>
                      <p className="text-slate-800 font-medium">{g.title}</p>
                      <p className="text-slate-500">Dono: {g.owner}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3: Roadmap & Decision */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Plano 90 / 180 / 365 & decisão
                </h3>
                <div className="space-y-2 text-slate-700">
                  <p>
                    <span className="font-semibold text-slate-900">90 dias:</span> MFA universal,
                    RBAC/SoD, DPA/TPRM Tier 1, SLA de vulnerabilidades e playbook ANPD (3 dias úteis).
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">180 dias:</span> RoPA e retenção
                    decenal PLD/FT, DLP, SIEM com VPC Flow Logs, logs imutáveis (WORM) e PAM.
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">365 dias:</span> SAST/DAST/SCA
                    no CI/CD, pentest independente anual e exercício Purple Team.
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded p-3 text-slate-800">
                  <span className="font-semibold">Decisão solicitada:</span> Aprovar patrocínio
                  executivo da Onda 90 dias e governança trimestral com DPO, Compliance PLD/FT e
                  Auditoria Interna.
                </div>
              </div>
            </div>

            {/* Slide Footer */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-slate-500">
              <span>
                Fontes: CIS Controls v8 (2021) · LGPD (Lei 13.709/2018) · Res. CD/ANPD 15/2024 · Lei
                9.613/1998 · Circ. BCB 3.978/2020 · Res. CMN 4.893/2021
              </span>
              <span className="font-mono whitespace-nowrap">Slide 1/1 · Uso Portfólio/Lab</span>
            </div>
          </div>
        </article>
      )}

      {/* PART B: 1-PAGE TECHNICAL REPORT */}
      {(viewMode === 'both' || viewMode === 'technical') && (
        <article
          className={`print-frame bg-white border border-slate-300 rounded-lg p-7 space-y-5 shadow-sm ${
            viewMode === 'both' ? 'print-only-break' : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-300">
            <div>
              <p className="font-mono text-[11px] text-slate-500">
                Página Técnica de Auditoria e GRC · {LAB_SCENARIO.codename}
              </p>
              <h2 className="text-lg font-bold text-slate-900">
                Memória Metodológica, Matriz de 18 Controles e Plano Técnico Priorizado
              </h2>
            </div>
            <p className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
              Base: {TOTAL_SAFEGUARDS_SUMMARY.total} safeguards (IG1: {TOTAL_SAFEGUARDS_SUMMARY.ig1} ·
              IG2: +{TOTAL_SAFEGUARDS_SUMMARY.ig2Incremental} · IG3: +{TOTAL_SAFEGUARDS_SUMMARY.ig3Incremental})
            </p>
          </div>

          {/* Method summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-[11px] leading-relaxed text-slate-700">
            <div>
              <p className="font-semibold text-slate-900 mb-0.5">1. Escopo e premissa</p>
              <p>
                Cenário sintético de instituição de pagamentos de médio porte ({LAB_SCENARIO.employees}).
                Nenhum dado pessoal ou evidência real de clientes é utilizado.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 mb-0.5">2. Equação de pontuação</p>
              <p className="font-mono text-[#1E3A5F]">
                Aderência = Σ[min(1, Atual/Meta)×Peso] ÷ ΣPeso
              </p>
              <p>
                Escala 0–5 ({MATURITY_LEVELS[0].short} a {MATURITY_LEVELS[5].short}); pesos 1–5
                conforme impacto LGPD/PLD/FT.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 mb-0.5">3. Conciliação legal crítica</p>
              <p>
                Eliminação LGPD (Art. 16) conciliada com guarda decenal obrigatória PLD/FT (Circ.
                BCB 3.978/2020 Art. 67) via base segregada e acesso restrito.
              </p>
            </div>
          </div>

          {/* Compact 18-control matrix */}
          <div className="overflow-x-auto grc-scroll">
            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="bg-slate-100 border-y border-slate-300 text-slate-700">
                  <th className="py-1.5 px-2 text-left font-semibold">Controle CIS v8</th>
                  <th className="py-1.5 px-2 text-center font-semibold">Safeg.</th>
                  <th className="py-1.5 px-2 text-center font-semibold">Peso</th>
                  <th className="py-1.5 px-2 text-right font-semibold">Atual</th>
                  <th className="py-1.5 px-2 text-right font-semibold">Meta</th>
                  <th className="py-1.5 px-2 text-right font-semibold">Ader.</th>
                  <th className="py-1.5 px-2 text-right font-semibold">Expos.</th>
                  <th className="py-1.5 px-2 text-left font-semibold">Referência LGPD / PLD-FT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {results.map((r) => (
                  <tr key={r.control.id}>
                    <td className="py-1 px-2 text-slate-900">
                      <span className="font-mono font-semibold text-[#1E3A5F] mr-1.5">
                        {r.control.code}
                      </span>
                      {r.control.titlePt}
                    </td>
                    <td className="py-1 px-2 text-center font-mono tabular-nums text-slate-600">
                      {r.control.totalSafeguards}
                    </td>
                    <td className="py-1 px-2 text-center font-mono tabular-nums text-slate-600">
                      {r.control.riskWeight}
                    </td>
                    <td className="py-1 px-2 text-right font-mono tabular-nums text-slate-900 font-medium">
                      {r.currentAvg.toFixed(1)}
                    </td>
                    <td className="py-1 px-2 text-right font-mono tabular-nums text-slate-600">
                      {r.targetScore.toFixed(1)}
                    </td>
                    <td className="py-1 px-2 text-right font-mono tabular-nums text-slate-900">
                      {r.adherencePct.toFixed(0)}%
                    </td>
                    <td
                      className={`py-1 px-2 text-right font-mono tabular-nums font-semibold ${
                        r.weightedRiskExposure >= 10
                          ? 'text-red-700'
                          : r.weightedRiskExposure >= 6
                          ? 'text-amber-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {r.weightedRiskExposure.toFixed(1)}
                    </td>
                    <td className="py-1 px-2 text-slate-600 truncate max-w-[240px]">
                      LGPD {r.control.lgpdArticles.slice(0, 2).join(', ')} · {r.control.internalPolicies[0]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Compact Top 10 summary */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-900">
              Resumo executável — Top 10 Gaps (90 / 180 / 365 dias)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 text-[11px] text-slate-700">
              {TOP_10_GAPS.map((g) => (
                <p key={g.id} className="truncate">
                  <span className="font-mono font-semibold text-slate-900">{g.id}</span>{' '}
                  <span className="font-mono text-[#1E3A5F]">[{g.horizon}]</span>{' '}
                  {g.controlCode}: {g.title}
                </p>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row justify-between gap-2 text-[10px] text-slate-500">
            <span>
              Referências oficiais: CIS Controls v8 (CIS, 2021) · Lei 13.709/2018 · Res. CD/ANPD
              15/2024 · Lei 9.613/1998 · Circ. BCB 3.978/2020 · Res. CMN 4.893/2021 · Lei 12.965/2014
            </span>
            <span className="font-mono whitespace-nowrap">Página Técnica 1/1</span>
          </div>
        </article>
      )}
    </div>
  );
};
