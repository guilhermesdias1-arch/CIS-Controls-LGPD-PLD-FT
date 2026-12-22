export type IGLevel = 'IG1' | 'IG2' | 'IG3';

export type MaturityScore = 0 | 1 | 2 | 3 | 4 | 5;

export type RiskSeverity = 'Crítico' | 'Alto' | 'Médio' | 'Baixo';

export type Horizon = '90 dias' | '180 dias' | '365 dias';

export type ControlDomain =
  | 'Governança & Ativos'
  | 'Proteção de Dados & Acesso'
  | 'Defesa & Detecção'
  | 'Operações & Resiliência';

export interface QuestionItem {
  id: string;
  safeguardRef: string;
  ig: IGLevel;
  question: string;
  expectedEvidence: string;
  lgpdRef?: string;
  pldftRef?: string;
}

export interface CISControl {
  id: number;
  code: string;
  titlePt: string;
  titleEn: string;
  domain: ControlDomain;
  totalSafeguards: number;
  igCoverage: IGLevel[];
  riskWeight: 1 | 2 | 3 | 4 | 5; // 5 = máxima criticidade para o perfil regulado (Fintech/Serviços)
  baselineScore: MaturityScore;
  targetIG1: MaturityScore;
  targetIG2: MaturityScore;
  targetIG3: MaturityScore;
  lgpdArticles: string[];
  pldftArticles: string[];
  internalPolicies: string[];
  summary: string;
  sourceRef: string;
  questions: QuestionItem[];
}

export interface GapActionItem {
  rank: number;
  id: string;
  controlId: number;
  controlCode: string;
  safeguardRef: string;
  title: string;
  currentScore: MaturityScore;
  targetScore: MaturityScore;
  riskSeverity: RiskSeverity;
  associatedRisk: string;
  regulatoryImpact: string;
  horizon: Horizon;
  owner: string;
  actionPlan: string;
  deliverable: string;
  estimatedRiskReductionPct: number;
  estimatedAuditHoursSaved: number;
  sourceRef: string;
}

export interface RegulatoryMappingRow {
  id: string;
  lgpdRef: string;
  lgpdTheme: string;
  pldftRef: string;
  cisControls: string[];
  internalPolicyCode: string;
  internalPolicyTitle: string;
  controlOwner: string;
  auditEvidence: string;
  sourceNorm: string;
}

export interface OfficialSource {
  id: string;
  code: string;
  title: string;
  issuer: string;
  year: string;
  scope: string;
  url: string;
}

export type ActiveSection =
  | 'overview'
  | 'questionnaire'
  | 'heatmap'
  | 'gaps'
  | 'mapping'
  | 'metrics'
  | 'executive'
  | 'sources';
