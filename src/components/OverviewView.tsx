import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { ActiveSection, IGLevel } from '../types/grc';
import { LAB_SCENARIO, TOTAL_SAFEGUARDS_SUMMARY } from '../data/cisControls';
import { ControlAssessmentResult, PortfolioMetrics } from '../utils/scoring';

interface OverviewViewProps {
  metrics: PortfolioMetrics;
  results: ControlAssessmentResult[];
  targetIG: IGLevel;
  onNavigate: (section: ActiveSection) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  metrics,
  results,
  targetIG,
  onNavigate,
}) => {
  const domainChartData = metrics.domainStats.map((d) => ({
    domain: d.domain.replace(' & ', '\n& '),
    Atual: d.avgCurrent,
    Meta: d.avgTarget,
  }));

  const deliverables: { num: string; title: string; desc: string; target: ActiveSection }[] = [
    {
      num: '01',
      title: 'Questionário IG1 / IG2 / IG3',
      desc: '54 perguntas distribuídas nos 18 controles CIS v8 com evidências esperadas e simulação interativa de notas 0–5.',
      target: 'questionnaire',
    },
    {
      num: '02',
      title: 'Método de Pontuação & Heatmap',
      desc: 'Fórmula ponderada por criticidade regulatória, rubrica CMMI/CIS (0–5) e matriz visual de calor por controle e IG.',
      target: 'heatmap',
    },
    {
      num: '03',
      title: 'Top 10 Gaps & Plano 90/180/365',
      desc: 'Priorização baseada em exposição de risco com responsável, entregável auditável e horizonte de remediação.',
      target: 'gaps',
    },
    {
      num: '04',
      title: 'Mapeamento LGPD ↔ CIS ↔ PLD/FT',
      desc: 'Correlação cruzada entre Lei 13.709/2018, Lei 9.613/1998, Circular BCB 3.978/2020 e políticas internas.',
      target: 'mapping',
    },
    {
      num: '05',
      title: 'Métricas & Impacto Quantitativo',
      desc: 'Aderência atual vs meta, redução estimada de risco residual e horas anuais de auditoria economizadas.',
      target: 'metrics',
    },
    {
      num: '06',
      title: 'Relatório Executivo (1 Slide + 1 Página)',
      desc: 'Material pronto para diretoria e comitê de auditoria, otimizado para visualização e impressão em PDF.',
      target: 'executive',
    },
  ];

  const topExposed = [...results]
    .sort((a, b) => b.weightedRiskExposure - a.weightedRiskExposure)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Lab scenario header */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
        <div className="max-w-4xl space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 font-medium">
            <span>{LAB_SCENARIO.codename}</span>
            <span aria-hidden="true">·</span>
            <span>Alvo atual: {targetIG}</span>
            <span aria-hidden="true">·</span>
            <span>18 controles CIS v8 ({TOTAL_SAFEGUARDS_SUMMARY.total} safeguards)</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
            Avaliação Integrada de Maturidade e Conformidade — CIS Controls v8, LGPD e PLD/FT
          </h1>
          <p className="text-sm lg:text-base text-slate-600 leading-relaxed max-w-3xl">
            {LAB_SCENARIO.profile}. {LAB_SCENARIO.employees}. {LAB_SCENARIO.disclaimer}
          </p>
        </div>
      </section>

      {/* Primary KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Aderência ponderada vs meta ({targetIG})</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {metrics.weightedAdherencePct}%
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            Meta 100% · {metrics.controlsMeetingTarget}/18 controles na meta
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Maturidade média ponderada</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {metrics.avgMaturity.toFixed(1)}
            <span className="text-lg font-normal text-slate-400"> / 5,0</span>
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            Meta {targetIG}: {metrics.targetAvgMaturity.toFixed(1)} · {metrics.criticalGapCount} lacunas críticas
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Redução de risco residual estimada</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#1E3A5F] tabular-nums">
            -{metrics.estimatedRiskReductionPct}%
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            Ao concluir o Top 10 Gaps em 365 dias
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Horas de auditoria economizadas/ano</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-emerald-700 tabular-nums">
            {metrics.annualAuditHoursSaved}h
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            De {metrics.annualAuditHoursBaseline}h para {metrics.annualAuditHoursProjected}h (-{metrics.auditEfficiencyPct}%)
          </p>
        </div>
      </section>

      {/* Domain Chart + Top Exposure Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Maturidade Média por Domínio ({targetIG})
              </h2>
              <p className="text-xs text-slate-500">Escala 0 a 5 ponderada por criticidade regulatória</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('heatmap')}
              className="text-xs font-medium text-[#1E3A5F] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Ver heatmap
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={domainChartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 16, bottom: 4 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 5]}
                  ticks={[0, 1, 2, 3, 4, 5]}
                  tick={{ fontSize: 12, fill: '#475569' }}
                />
                <YAxis
                  type="category"
                  dataKey="domain"
                  width={150}
                  tick={{ fontSize: 12, fill: '#0F172A' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Atual" fill="#1E3A5F" radius={[0, 3, 3, 0]} barSize={14} />
                <Bar dataKey="Meta" fill="#94A3B8" radius={[0, 3, 3, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Maior Exposição Ponderada</h2>
              <p className="text-xs text-slate-500">Gap × peso de risco (1–5)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gaps')}
              className="text-xs font-medium text-[#1E3A5F] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Ver Top 10
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto grc-scroll flex-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 text-left font-medium">Controle</th>
                  <th className="py-2 text-right font-medium">Atual</th>
                  <th className="py-2 text-right font-medium">Meta</th>
                  <th className="py-2 text-right font-medium">Exp.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topExposed.map((r) => (
                  <tr key={r.control.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3">
                      <p className="font-mono text-xs text-slate-500">{r.control.code}</p>
                      <p className="text-slate-900 font-medium text-xs leading-snug">
                        {r.control.titlePt}
                      </p>
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {r.currentAvg.toFixed(1)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-500">
                      {r.targetScore.toFixed(1)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-red-700">
                      {r.weightedRiskExposure.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Deliverables Index */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Entregáveis do Case de Portfólio</h2>
          <p className="text-xs text-slate-500">Selecione qualquer módulo para explorar</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {deliverables.map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => onNavigate(item.target)}
              className="group text-left bg-white border border-slate-200 hover:border-[#1E3A5F] rounded-lg p-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#1E3A5F] tabular-nums">
                  {item.num}.
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1E3A5F] transition-transform group-hover:translate-x-0.5" />
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
