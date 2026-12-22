import React from 'react';
import { ExternalLink } from 'lucide-react';
import { OFFICIAL_SOURCES } from '../data/gapsAndMappings';
import { TOTAL_SAFEGUARDS_SUMMARY } from '../data/cisControls';

export const SourcesView: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
        <h1 className="text-xl lg:text-2xl font-bold text-slate-900">
          Fontes Oficiais e Normativos Citados
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Todas as referências utilizadas neste laboratório de portfólio apontam diretamente para
          publicações oficiais de reguladores e mantenedores de frameworks. Nenhuma norma foi
          citada sem fonte verificável.
        </p>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto grc-scroll">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-4 text-left font-semibold w-32">Código</th>
                <th className="py-3 px-4 text-left font-semibold min-w-[260px]">
                  Norma / Framework
                </th>
                <th className="py-3 px-4 text-left font-semibold min-w-[160px]">Órgão Emissor</th>
                <th className="py-3 px-4 text-left font-semibold w-24">Ano</th>
                <th className="py-3 px-4 text-left font-semibold min-w-[220px]">
                  Aplicação no Case
                </th>
                <th className="py-3 px-4 text-right font-semibold w-24">Fonte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {OFFICIAL_SOURCES.map((src) => (
                <tr key={src.id} className="hover:bg-slate-50 align-top">
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#1E3A5F] whitespace-nowrap">
                    {src.code}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-900 leading-relaxed">
                    {src.title}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{src.issuer}</td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {src.year}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 leading-relaxed">{src.scope}</td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#1E3A5F] hover:underline"
                    >
                      Abrir
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-xs text-slate-700 leading-relaxed space-y-1.5">
        <p className="font-semibold text-slate-900">
          Verificação da estrutura CIS Controls v8
        </p>
        <p>
          {TOTAL_SAFEGUARDS_SUMMARY.source}: 18 controles e{' '}
          <span className="font-mono font-semibold">{TOTAL_SAFEGUARDS_SUMMARY.total}</span>{' '}
          safeguards no total — IG1 ({TOTAL_SAFEGUARDS_SUMMARY.ig1} essenciais), IG2 (+
          {TOTAL_SAFEGUARDS_SUMMARY.ig2Incremental}, {TOTAL_SAFEGUARDS_SUMMARY.ig2Cumulative}{' '}
          acumulados) e IG3 (+{TOTAL_SAFEGUARDS_SUMMARY.ig3Incremental},{' '}
          {TOTAL_SAFEGUARDS_SUMMARY.ig3Cumulative} acumulados).
        </p>
      </section>
    </div>
  );
};
