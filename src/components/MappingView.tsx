import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { REGULATORY_MAPPING } from '../data/gapsAndMappings';

export const MappingView: React.FC = () => {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return REGULATORY_MAPPING;
    return REGULATORY_MAPPING.filter((row) =>
      [
        row.lgpdRef,
        row.lgpdTheme,
        row.pldftRef,
        row.cisControls.join(' '),
        row.internalPolicyCode,
        row.internalPolicyTitle,
        row.controlOwner,
        row.auditEvidence,
        row.sourceNorm,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [search]);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl lg:text-2xl font-bold text-slate-900">
              4. Mapeamento LGPD ↔ CIS Controls v8 ↔ PLD/FT ↔ Políticas Internas
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl">
              Rastreabilidade ponta a ponta ("testar uma vez, atender a múltiplos reguladores"):
              cada obrigação legal é conectada aos controles técnicos CIS v8, à política interna
              sintética do laboratório e à evidência exigida em auditoria.
            </p>
          </div>
          <p className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            {filtered.length} / {REGULATORY_MAPPING.length} vínculos
          </p>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por artigo LGPD, CIS, BCB 3.978 ou política..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto grc-scroll">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 text-left font-semibold min-w-[200px]">
                  LGPD (Lei 13.709/2018)
                </th>
                <th className="py-3 px-4 text-left font-semibold min-w-[210px]">
                  PLD/FT & Regulação BCB
                </th>
                <th className="py-3 px-4 text-left font-semibold min-w-[140px]">
                  CIS Controls v8
                </th>
                <th className="py-3 px-4 text-left font-semibold min-w-[210px]">
                  Política Interna (Lab)
                </th>
                <th className="py-3 px-4 text-left font-semibold min-w-[230px]">
                  Evidência de Auditoria
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50 align-top">
                  <td className="py-3.5 px-4 space-y-1">
                    <p className="font-mono font-semibold text-slate-900">{row.lgpdRef}</p>
                    <p className="text-slate-600 leading-relaxed">{row.lgpdTheme}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 leading-relaxed">{row.pldftRef}</td>
                  <td className="py-3.5 px-4 font-mono font-medium text-[#1E3A5F] leading-relaxed">
                    {row.cisControls.join(' · ')}
                  </td>
                  <td className="py-3.5 px-4 space-y-1">
                    <p className="font-mono font-semibold text-slate-900">
                      {row.internalPolicyCode}
                    </p>
                    <p className="text-slate-700 leading-relaxed">{row.internalPolicyTitle}</p>
                    <p className="text-[11px] text-slate-500">Dono: {row.controlOwner}</p>
                  </td>
                  <td className="py-3.5 px-4 space-y-1">
                    <p className="text-slate-700 leading-relaxed">{row.auditEvidence}</p>
                    <p className="font-mono text-[11px] text-slate-400">{row.sourceNorm}</p>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    Nenhum mapeamento encontrado para "{search}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-xs text-slate-700 leading-relaxed space-y-1.5">
        <p className="font-semibold text-slate-900">
          Nota de conciliação regulatória (LGPD × PLD/FT)
        </p>
        <p>
          O Art. 16, inciso I, da LGPD autoriza a conservação de dados pessoais após o término do
          tratamento para cumprimento de obrigação legal ou regulatória. Isso harmoniza
          diretamente a minimização/eliminação da LGPD com a guarda mínima de 10 anos exigida pelo
          Art. 67 da Circular BCB nº 3.978/2020 e pelo Art. 10 da Lei nº 9.613/1998 — mantendo os
          dossiês em base segregada e com acesso restrito após o encerramento da relação comercial.
        </p>
      </section>
    </div>
  );
};
