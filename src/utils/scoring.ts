import { CISControl, ControlDomain, IGLevel, MaturityScore } from '../types/grc';
import { TOP_10_GAPS } from '../data/gapsAndMappings';

export type QuestionScoresMap = Record<string, MaturityScore>;

const IG_ORDER: Record<IGLevel, number> = {
  IG1: 1,
  IG2: 2,
  IG3: 3,
};

export function getInitialQuestionScores(controls: CISControl[]): QuestionScoresMap {
  const initial: QuestionScoresMap = {};
  for (const ctrl of controls) {
    for (const q of ctrl.questions) {
      // Slightly realistic step-down from IG1 to IG3 around baseline score
      const delta = q.ig === 'IG1' ? 0 : q.ig === 'IG2' ? -0.5 : -1;
      const raw = Math.round(Math.max(0, Math.min(5, ctrl.baselineScore + delta)));
      initial[q.id] = raw as MaturityScore;
    }
  }
  return initial;
}

export function getTargetForControl(ctrl: CISControl, targetIG: IGLevel): MaturityScore {
  if (targetIG === 'IG1') return ctrl.targetIG1;
  if (targetIG === 'IG2') return ctrl.targetIG2;
  return ctrl.targetIG3;
}

export interface ControlAssessmentResult {
  control: CISControl;
  currentAvg: number; // 0.0 - 5.0
  roundedScore: MaturityScore;
  targetScore: MaturityScore;
  adherencePct: number; // currentAvg / targetScore (capped at 100%)
  rawPctOf5: number; // currentAvg / 5
  gapPoints: number; // max(0, targetScore - currentAvg)
  weightedRiskExposure: number; // gapPoints * riskWeight
  ig1Score: number;
  ig2Score: number;
  ig3Score: number;
}

export function computeControlResults(
  controls: CISControl[],
  scores: QuestionScoresMap,
  targetIG: IGLevel
): ControlAssessmentResult[] {
  const maxOrder = IG_ORDER[targetIG];

  return controls.map((control) => {
    const applicableQuestions = control.questions.filter((q) => IG_ORDER[q.ig] <= maxOrder);
    const activeQs = applicableQuestions.length > 0 ? applicableQuestions : control.questions;

    const avg =
      activeQs.reduce((acc, q) => acc + (scores[q.id] ?? control.baselineScore), 0) /
      activeQs.length;

    const q1 = control.questions.find((q) => q.ig === 'IG1');
    const q2 = control.questions.find((q) => q.ig === 'IG2');
    const q3 = control.questions.find((q) => q.ig === 'IG3');

    const targetScore = getTargetForControl(control, targetIG);
    const adherencePct = targetScore > 0 ? Math.min(100, (avg / targetScore) * 100) : 100;
    const gapPoints = Math.max(0, targetScore - avg);
    const weightedRiskExposure = gapPoints * control.riskWeight;

    return {
      control,
      currentAvg: Number(avg.toFixed(1)),
      roundedScore: Math.round(avg) as MaturityScore,
      targetScore,
      adherencePct: Number(adherencePct.toFixed(1)),
      rawPctOf5: Number(((avg / 5) * 100).toFixed(1)),
      gapPoints: Number(gapPoints.toFixed(1)),
      weightedRiskExposure: Number(weightedRiskExposure.toFixed(1)),
      ig1Score: q1 ? (scores[q1.id] ?? control.baselineScore) : control.baselineScore,
      ig2Score: q2 ? (scores[q2.id] ?? control.baselineScore) : control.baselineScore,
      ig3Score: q3 ? (scores[q3.id] ?? control.baselineScore) : control.baselineScore,
    };
  });
}

export interface PortfolioMetrics {
  weightedAdherencePct: number;
  targetAdherencePct: number;
  avgMaturity: number;
  targetAvgMaturity: number;
  totalRiskExposure: number;
  maxPossibleRiskExposure: number;
  estimatedRiskReductionPct: number;
  annualAuditHoursBaseline: number;
  annualAuditHoursProjected: number;
  annualAuditHoursSaved: number;
  auditEfficiencyPct: number;
  controlsMeetingTarget: number;
  criticalGapCount: number;
  domainStats: {
    domain: ControlDomain;
    avgCurrent: number;
    avgTarget: number;
    adherencePct: number;
    controlCount: number;
    weightedExposure: number;
  }[];
}

export function computePortfolioMetrics(results: ControlAssessmentResult[]): PortfolioMetrics {
  const totalWeight = results.reduce((sum, r) => sum + r.control.riskWeight, 0);
  const weightedAdherence =
    results.reduce((sum, r) => sum + r.adherencePct * r.control.riskWeight, 0) / totalWeight;

  const avgMaturity =
    results.reduce((sum, r) => sum + r.currentAvg * r.control.riskWeight, 0) / totalWeight;
  const targetAvgMaturity =
    results.reduce((sum, r) => sum + r.targetScore * r.control.riskWeight, 0) / totalWeight;

  const totalRiskExposure = results.reduce((sum, r) => sum + r.weightedRiskExposure, 0);
  const maxPossibleRiskExposure = results.reduce(
    (sum, r) => sum + r.targetScore * r.control.riskWeight,
    0
  );

  // Baseline estimated risk reduction when executing the Top 10 gaps (sum = 84% capped to realistic residual reduction of ~68-74%)
  const top10ReductionSum = TOP_10_GAPS.reduce((s, g) => s + g.estimatedRiskReductionPct, 0);
  const coverageRatio =
    maxPossibleRiskExposure > 0 ? totalRiskExposure / maxPossibleRiskExposure : 0;
  // Realistic net risk reduction (non-additive residual risk model clamped 18%..74%)
  const estimatedRiskReductionPct = Math.min(
    74,
    Math.max(18, Number((top10ReductionSum * 0.78 * (0.65 + 0.55 * coverageRatio)).toFixed(0)))
  );

  // Audit hours model: manual evidence gathering & testing across 18 controls + LGPD + PLD/FT
  // Baseline ~920h/year; Top 10 standardization & automation saves ~430h/year (adjusted by current maturity)
  const annualAuditHoursBaseline = 920;
  const maturityBonus = Math.round((avgMaturity / 5) * 160);
  const rawSaved = TOP_10_GAPS.reduce((s, g) => s + g.estimatedAuditHoursSaved, 0);
  const annualAuditHoursSaved = Math.min(540, Math.max(210, rawSaved - Math.round(maturityBonus * 0.35)));
  const annualAuditHoursProjected = annualAuditHoursBaseline - annualAuditHoursSaved;
  const auditEfficiencyPct = Number(
    ((annualAuditHoursSaved / annualAuditHoursBaseline) * 100).toFixed(0)
  );

  const controlsMeetingTarget = results.filter((r) => r.currentAvg >= r.targetScore - 0.1).length;
  const criticalGapCount = results.filter(
    (r) => r.control.riskWeight >= 4 && r.gapPoints >= 2
  ).length;

  const domainMap = new Map<ControlDomain, ControlAssessmentResult[]>();
  for (const r of results) {
    const list = domainMap.get(r.control.domain) ?? [];
    list.push(r);
    domainMap.set(r.control.domain, list);
  }

  const domainStats = Array.from(domainMap.entries()).map(([domain, items]) => {
    const dWeight = items.reduce((s, i) => s + i.control.riskWeight, 0);
    return {
      domain,
      avgCurrent: Number(
        (items.reduce((s, i) => s + i.currentAvg * i.control.riskWeight, 0) / dWeight).toFixed(1)
      ),
      avgTarget: Number(
        (items.reduce((s, i) => s + i.targetScore * i.control.riskWeight, 0) / dWeight).toFixed(1)
      ),
      adherencePct: Number(
        (items.reduce((s, i) => s + i.adherencePct * i.control.riskWeight, 0) / dWeight).toFixed(1)
      ),
      controlCount: items.length,
      weightedExposure: Number(items.reduce((s, i) => s + i.weightedRiskExposure, 0).toFixed(1)),
    };
  });

  return {
    weightedAdherencePct: Number(weightedAdherence.toFixed(1)),
    targetAdherencePct: 100,
    avgMaturity: Number(avgMaturity.toFixed(1)),
    targetAvgMaturity: Number(targetAvgMaturity.toFixed(1)),
    totalRiskExposure: Number(totalRiskExposure.toFixed(1)),
    maxPossibleRiskExposure: Number(maxPossibleRiskExposure.toFixed(1)),
    estimatedRiskReductionPct,
    annualAuditHoursBaseline,
    annualAuditHoursProjected,
    annualAuditHoursSaved,
    auditEfficiencyPct,
    controlsMeetingTarget,
    criticalGapCount,
    domainStats,
  };
}

export function exportAssessmentCsv(results: ControlAssessmentResult[], targetIG: IGLevel) {
  const headers = [
    'Controle',
    'Titulo',
    'Dominio',
    'Safeguards',
    'Peso_Risco',
    `Meta_${targetIG}`,
    'Maturidade_Atual',
    'IG1',
    'IG2',
    'IG3',
    'Aderencia_%',
    'Gap_Pontos',
    'Exposicao_Ponderada',
    'LGPD',
    'PLD_FT',
    'Politicas_Internas',
  ];

  const escapeCell = (val: string | number) => {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = results.map((r) => [
    r.control.code,
    r.control.titlePt,
    r.control.domain,
    r.control.totalSafeguards,
    r.control.riskWeight,
    r.targetScore,
    r.currentAvg,
    r.ig1Score,
    r.ig2Score,
    r.ig3Score,
    r.adherencePct,
    r.gapPoints,
    r.weightedRiskExposure,
    r.control.lgpdArticles.join('; '),
    r.control.pldftArticles.join('; '),
    r.control.internalPolicies.join('; '),
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((row) => row.map(escapeCell).join(','))].join(
      '\n'
    );

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `GRC_Lab_CISv8_Avaliacao_${targetIG}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
