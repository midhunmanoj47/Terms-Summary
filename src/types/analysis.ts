export interface SummaryData {
  title: string;
  documentType: string;
  clarityScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  tldrBullets: string[];
  dataCollection: string[];
  rightsWaived: string[];
  permissions: string[];
  redFlags: string[];
  protection: string[];
  riskAssessment: RiskAssessment;
  wordCount: number;
  estimatedReadTime: number;
}

export interface RiskAssessment {
  level: 'low' | 'medium' | 'high';
  score: number;
  factors: string[];
  recommendation: string;
}

export interface AnalysisProgress {
  step: string;
  progress: number;
  message: string;
}