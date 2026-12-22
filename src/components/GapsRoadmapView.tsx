import React, { useMemo, useState } from 'react';
import { TOP_10_GAPS } from '../data/gapsAndMappings';
import { Horizon, RiskSeverity } from '../types/grc';

const SEVERITIES: ('Todos' | RiskSeverity)[] = ['Todos', 'Crítico', 'Alto', 'Médio'];
const HORIZONS: ('Todos' | Horizon)[] = ['Todos', '90 dias', '180 dias', '365 dias'];

const SEVERITY_STYLE: Record<RiskSeverity, string> = {
  Crítico: 'text-red-800 bg-red-50',
  Alto: 'text-orange-800 bg-orange-50',
  Médio: 'text-amber-800 bg-amber-50',
  Baixo: 'text-emerald-800 bg-emerald-50',
};

export const GapsRoadmapView: React.FC = () => {
  const [severityFilter, setSeverityFilter] = useState<'Todos' | RiskSeverity>('Todos');
  const [horizonFilter, setHorizonFilter] = useState<'Todos' | Horizon>('Todos');

  const filteredGaps = useMemo(() => {
    return TOP_10_GAPS.filter((g) => {
      if (severityFilter !== 'Todos' && g.riskSeverity !== severityFilter) return false;
      if (horizonFilter !== 'Todos' && g.horizon !== horizonFilter) return false;
      return true;
    });
  }, [severityFilter, horizonFilter]);

  const byHorizon = useMemo(() => {
    const horizons: Horizon[] = ['90 dias', '180 dias', '365 dias'];
    return horizons.map((h) => {
      const items = TOP_10_GAPS.filter((g) => g.horizon === h);
      return {
        horizon: h,
        count: items.length,
        riskSum: items.reduce((s, g) => s + g.estimatedRiskReductionPct, 0),
        hoursSum: items.reduce((s, g) => s + g.estimatedAuditHoursSaved, 0),
        subtitle:
          h === '90 dias'
            ? 'Ganhos rápidos & risco crítico (IAM, TPRM, Vuln., Incidentes)'
            : h === '180 dias'
            ? 'Controles estruturais (DLP/RoPA, SIEM, Logs WORM, PAM)'
            : 'Maturidade avançada (DevSecOps SAST/DAST, Pentest/Purple)',
      };
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="space-y-1">
          <h1 className="text-xl lg:text-2xl font-bold text-slate-900">
            3. Top 10 Gaps com Risco Associado e Plano 90 / 180 / 365 Dias
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl">
            Priorização guiada pelo impacto regulatório (LGPD, Circular BCB 3.978/2020 e Resolução CMN
            4.893/2021) e exposição ponderada CIS Controls v8.
          </p>
        </div>

        {/* 90 / 180 / 365 Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          {byHorizon.map((b) => (
            <button
              key={b.horizon}
              type="button"
              onClick={() =>
                setHorizonFilter((cur) => (cur === b.horizon ? 'Todos' : b.horizon))
              }
              className={`text-left p-4 rounded-md border transition-colors ${
                horizonFilter === b.horizon
                  ? 'border-[#1E3A5F] bg-slate-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-display text-sm font-semibold text-slate-900">
                  Onda {b.horizon}
                </span>
                <span className="font-mono text-xs text-[#1E3A5F] font-semibold tabular-nums">
                  {b.count} gaps
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{b.subtitle}</p>
              <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">
                Contribuição bruta: −{b.riskSum}% risco · {b.hoursSum}h/ano economizadas
              </p>
            </button>
          ))}
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
            {SEVERITIES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeverityFilter(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  severityFilter === s
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
            {HORIZONS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizonFilter(h)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  horizonFilter === h
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gap Cards / Structured Table */}
      <div className="space-y-4">
        {filteredGaps.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-600">
            Nenhum gap encontrado para a combinação selecionada.
          </div>
        )}

        {filteredGaps.map((g) => (
          <article
            key={g.id}
            className="bg-white border border-slate-200 rounded-lg p-5 lg:p-6 space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    #{String(g.rank).padStart(2, '0')} · {g.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#1E3A5F] font-semibold">
                    {g.controlCode} ({g.safeguardRef})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Horizonte: {g.horizon}</span>
                  <span aria-hidden="true">·</span>
                  <span>Dono: {g.owner}</span>
                </div>
                <h2 className="text-base font-semibold text-slate-900">{g.title}</h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`px-2.5 py-1 rounded text-xs font-semibold whitespace-nowrap ${SEVERITY_STYLE[g.riskSeverity]}`}
                >
                  Risco {g.riskSeverity}
                </span>
                <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                  Nota {g.currentScore} → {g.targetScore}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs leading-relaxed">
              <div className="space-y-1">
                <p className="font-semibold text-slate-800">Risco associado & norma</p>
                <p className="text-slate-600">{g.associatedRisk}</p>
                <p className="text-slate-500 pt-1">{g.regulatoryImpact}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800">Plano de ação ({g.horizon})</p>
                <p className="text-slate-600">{g.actionPlan}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800">Entregável auditável & impacto</p>
                <p className="text-slate-600">{g.deliverable}</p>
                <p className="font-mono text-[11px] text-slate-700 pt-1 tabular-nums">
                  −{g.estimatedRiskReductionPct}% exposição · {g.estimatedAuditHoursSaved}h/ano economizadas
                </p>
              </div>
            </div>
            <p className="text-[11px] font-mono text-slate-400">Fonte: {g.sourceRef}</p>
          </article>
        ))}
      </div>
    </div>
  );
};
