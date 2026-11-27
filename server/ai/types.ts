export interface AIAnalysisRequest {
  title?: string;
  description: string;
  category?: string;
  language?: "english" | "hindi";
  userId?: string;
}

export interface LegalGuide {
  act: string;
  description: string;
  citizenRights: string;
  escalationTimeline: string;
}

export interface ComplaintDraft {
  title: string;
  subject: string;
  bodyEnglish: string;
  bodyHindi: string;
  closing: string;
}

export interface NearbyOffice {
  name: string;
  address: string;
  contact: string;
  timing: string;
  navigationTip: string;
}

export interface AIAnalysisResponse {
  category: string;
  department: string;
  priority: "Low" | "Medium" | "High" | "Emergency";
  priorityReason: string;
  evidenceNeeded: string[];
  legalGuide: LegalGuide;
  complaintDraft: ComplaintDraft;
  nearbyOffice: NearbyOffice;
  confidenceScore?: number; // 0-100
  estimatedResolution?: string; // e.g. "3-5 Days"
  severityScore?: number; // 1-10
  suggestions?: string[]; // AI suggestions for faster response
  reasoningDetails?: string; // Why this department & priority
  isGovIssue?: boolean;
  advisorResponse?: string;
  risks?: string[];
  qualityScore?: number;
  qualitySuggestions?: string[];
  actionTimeline?: { step: string; status: string; desc: string }[];
  escalationAdvisor?: string[];
  recommendedSchemes?: { name: string; desc: string; eligibility: string }[];
}
