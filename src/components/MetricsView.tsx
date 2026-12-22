import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { IGLevel } from '../types/grc';
import { TOP_10_GAPS } from '../data/gapsAndMappings';
import { ControlAssessmentResult, PortfolioMetrics } from '../utils/scoring';

interface MetricsViewProps {
  results: ControlAssessmentResult[];
  metrics: PortfolioMetrics;
  targetIG: IGLevel;
}

export const MetricsView: React.FC<MetricsViewProps> = ({ results, metrics, targetIG }) => {
  const adherenceChartData = results.map((r) => ({
    code: r.control.code.replace('CIS ', 'C'),
    name: r.control.titlePt,
    Atual: r.adherencePct,
    Meta: 100,
  }));

  const risk90 = TOP_10_GAPS.filter((g) => g.horizon === '90 dias').reduce(
    (s, g) => s + g.estimatedRiskReductionPct,
    0
  );
  const risk180 = TOP_10_GAPS.filter((g) => g.horizon === '180 dias').reduce(
    (s, g) => s + g.estimatedRiskReductionPct,
    0
  );
  const risk365 = TOP_10_GAPS.filter((g) => g.horizon === '365 dias').reduce(
    (s, g) => s + g.estimatedRiskReductionPct,
    0
  );
  const totalRaw = risk90 + risk180 + risk365 || 1;
  const maxRed = metrics.estimatedRiskReductionPct;

  const trajectoryData = [
    { fase: 'Hoje (Baseline)', riscoResidual: 100, aderencia: Math.round(metrics.weightedAdherencePct) },
    {
      fase: '90 dias',
      riscoResidual: Math.round(100 - maxRed * (risk90 / totalRaw)),
      aderencia: Math.min(95, Math.round(metrics.weightedAdherencePct + (100 - metrics.weightedAdherencePct) * 0.45)),
    },
    {
      fase: '180 dias',
      riscoResidual: Math.round(100 - maxRed * ((risk90 + risk180) / totalRaw)),
      aderencia: Math.min(98, Math.round(metrics.weightedAdherencePct + (100 - metrics.weightedAdherencePct) * 0.8)),
    },
    {
      fase: '365 dias',
      riscoResidual: Math.round(100 - maxRed),
      aderencia: Math.min(100, Math.round(Math.max(metrics.weightedAdherencePct, 94))),
    },
  ];

  const auditBreakdown = [
    {
      frente: 'Coleta de evidências de acesso & SoD (CIS 05/06)',
      atual: 165,
      projetado: 82,
    },
    {
      frente: 'Due diligence e dossiês de terceiros (CIS 15)',
      atual: 210,
      projetado: 112,
    },
    {
      frente: 'Conciliação RoPA, retenção LGPD e PLD (CIS 03/08)',
      atual: 195,
      projetado: 100,
    },
    {
      frente: 'Testes de vulnerabilidade & AppSec (CIS 07/16/18)',
      atual: 180,
      projetado: 108,
    },
    {
      frente: 'Resposta a incidentes & evidência regulatória (CIS 17)',
      atual: 170,
      projetado: 94,
    },
  ];

  const sumBaselineAudit = auditBreakdown.reduce((s, r) => s + r.atual, 0);
  const sumProjectedAudit = auditBreakdown.reduce((s, r) => s + r.projetado, 0);
  const sumSavedAudit = sumBaselineAudit - sumProjectedAudit;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
        <h1 className="text-xl lg:text-2xl font-bold text-slate-900">
          5. Métricas: Aderência Atual vs Meta, Risco Reduzido e Horas de Auditoria
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Premissas transparentes para o cenário sintético <span className="font-mono">LAB-FINTECH-01</span>:
          cálculos dinâmicos conectados às notas do questionário e aos ganhos operacionais de
          padronização ("coletar uma vez, reutilizar para CIS, LGPD e BCB").
        </p>
      </section>

      {/* Summary Metric Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Aderência atual vs meta ({targetIG})</p>
          <p className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {metrics.weightedAdherencePct}% <span className="text-base text-slate-400">vs 100%</span>
          </p>
          <p className="text-xs text-slate-600 tabular-nums">
            Gap ponderado restante: {(100 - metrics.weightedAdherencePct).toFixed(1)} p.p.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Redução de risco estimada (12 meses)</p>
          <p className="font-mono text-3xl font-semibold text-[#1E3A5F] tabular-nums">
            −{metrics.estimatedRiskReductionPct}%
          </p>
          <p className="text-xs text-slate-600">
            Índice residual cai de 100 para {100 - metrics.estimatedRiskReductionPct} (modelo não-aditivo)
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Horas de auditoria economizadas/ano</p>
          <p className="font-mono text-3xl font-semibold text-emerald-700 tabular-nums">
            {metrics.annualAuditHoursSaved}h / ano
          </p>
          <p className="text-xs text-slate-600 tabular-nums">
            Esforço anual cai de {metrics.annualAuditHoursBaseline}h para {metrics.annualAuditHoursProjected}h (−{metrics.auditEfficiencyPct}%)
          </p>
        </div>
      </section>

      {/* Adherence by Control Chart */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            % de Aderência por Controle CIS v8 vs Meta ({targetIG})
          </h2>
          <p className="text-xs text-slate-500">
            Controles em 100% atingiram a nota-alvo definida para o nível {targetIG}
          </p>
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={adherenceChartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#334155' }} />
              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 11, fill: '#475569' }}
              />
              <Tooltip
                formatter={(value: unknown) => [`${value}%`, 'Aderência']}
                contentStyle={{ borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
              />
              <Bar dataKey="Atual" fill="#1E3A5F" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Risk Trajectory + Audit Hours Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Trajetória de Redução de Risco Residual (365 dias)
            </h2>
            <p className="text-xs text-slate-500">
              Base 100 no diagnóstico inicial vs aderência projetada (%)
            </p>
          </div>
          <div className="flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trajectoryData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="fase" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="riscoResidual"
                  name="Índice de risco residual"
                  stroke="#DC2626"
                  fill="#FEE2E2"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="aderencia"
                  name="Aderência projetada (%)"
                  stroke="#1E3A5F"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Premissa de Horas de Auditoria Economizadas / Ano
            </h2>
            <p className="text-xs text-slate-500">
              Estimativa de preparação e testes (auditoria interna, LGPD e PLD/FT)
            </p>
          </div>
          <div className="overflow-x-auto grc-scroll flex-1">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 text-left font-medium">Frente de auditoria</th>
                  <th className="py-2 text-right font-medium w-16">Atual</th>
                  <th className="py-2 text-right font-medium w-16">Proj.</th>
                  <th className="py-2 text-right font-medium w-16">Econ.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditBreakdown.map((item) => (
                  <tr key={item.frente}>
                    <td className="py-2.5 pr-3 text-slate-800">{item.frente}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                      {item.atual}h
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                      {item.projetado}h
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-emerald-700">
                      −{item.atual - item.projetado}h
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold border-t border-slate-200">
                  <td className="py-2.5 px-2 text-slate-900">Total anual de referência (LAB)</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {sumBaselineAudit}h
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {sumProjectedAudit}h
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-emerald-800">
                    −{sumSavedAudit}h
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            Nota: O painel superior recalcula a economia líquida dinamicamente conforme a maturidade
            simulada no questionário (intervalo realista entre 210h e 540h/ano).
          </p>
        </div>
      </section>
    </div>
  );
};
