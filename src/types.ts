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

export interface IssueAnalysis {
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

export type ComplaintStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Assigned"
  | "Inspection"
  | "Resolved"
  | "Rejected"
  | "Escalated";

export interface Complaint {
  id: string;
  description: string;
  category: string;
  department: string;
  priority: "Low" | "Medium" | "High" | "Emergency";
  status: ComplaintStatus;
  createdAt: string;
  analysis: IssueAnalysis;
  citizenName: string;
  evidenceFiles: string[]; // paths or base64 files
  location?: string; // Ward/Sector info
  coordinates?: { lat: number; lng: number }; // Geographic coordinates for heatmap map view
  bookmarked?: boolean;
  isDraft?: boolean;
  syncStatus?: "Synced" | "Pending Sync" | "Sync Failed";
  queuedAt?: string;
  feedback?: {
    isUpvoted?: boolean;
    rating?: number;
    comment?: string;
  };
  timeline: {
    status: ComplaintStatus;
    updatedAt: string;
    comment: string;
  }[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

