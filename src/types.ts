export interface Grievance {
  id: string;
  employee_name: string;
  employee_id: string;
  department: string;
  grievance_type: string;
  description: string;
  status: 'pending' | 'reviewed' | 'resolved';
  created_at: string;
  analysis?: string;
  recommendation?: string;
}

export type DocumentType = 
  | 'circular' 
  | 'decision' 
  | 'memo' 
  | 'official_response' 
  | 'admin_letter' 
  | 'regulation_draft' 
  | 'policy_draft';

export interface ComplianceAlert {
  severity: 'warning' | 'error' | 'info';
  message: string;
  article?: string;
  suggestion?: string;
}

export interface ApprovalStep {
  step: string;
  status: 'pending' | 'completed' | 'current';
  actor?: string;
  date?: string;
}

export interface JudgeAnalysis {
  caseSummary: string;
  decisionAnalysis: {
    legalBasis: string;
    complianceScore: number;
    observations: string[];
  };
  grievanceAnalysis: {
    strengths: string[];
    weaknesses: string[];
  };
  documentAnalysis: {
    supportingEvidence: string[];
    contradictions: string[];
  };
  strengthScore: number;
  prediction: {
    acceptanceProbability: number;
    rejectionProbability: number;
    reasoning: string;
  };
}

export interface FairnessAlert {
  id: string;
  type: 'performance' | 'promotion' | 'penalty' | 'other';
  message: string;
  severity: 'high' | 'medium' | 'low';
  department: string;
  details: string;
}

export type Screen = 
  | 'welcome' 
  | 'login' 
  | 'home' 
  | 'new_grievance' 
  | 'analysis' 
  | 'report' 
  | 'follow_up' 
  | 'laws' 
  | 'profile' 
  | 'library' 
  | 'ops_center'
  | 'architecture'
  | 'drafting'
  | 'compliance_check'
  | 'approval_workflow'
  | 'ai_judge'
  | 'fairness_dashboard'
  | 'gfi_dashboard';

export interface GFIData {
  overallScore: number;
  classification: 'high' | 'medium' | 'low';
  departmentAnalysis: {
    name: string;
    score: number;
    status: 'high' | 'medium' | 'low';
  }[];
  grievanceCauses: {
    category: string;
    percentage: number;
  }[];
  temporalTrends: {
    year: string;
    score: number;
  }[];
  smartAlerts: {
    id: string;
    title: string;
    message: string;
    severity: 'high' | 'medium' | 'low';
  }[];
  recommendations: string[];
}
