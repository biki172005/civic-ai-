import { ComplaintStatus, ComplaintPriority, NotificationType, DeliveryChannel } from "../constants/index";

export interface User {
  id: string; // UUID
  firebase_uid: string;
  name: string;
  email: string;
  profile_photo?: string;
  phone?: string;
  preferred_language: string; // 'english' | 'hindi'
  theme: string; // 'slate' | 'emerald'
  last_login?: string; // ISO string
  login_count: number;
  created_at: string;
  updated_at: string;
}

export interface Complaint {
  id: string; // UUID
  user_id: string; // references User
  title: string;
  description: string;
  category: string;
  department: string;
  priority: ComplaintPriority;
  severity: number; // 1-10
  status: ComplaintStatus;
  complaint_score: number; // 0-100
  language: string; // 'english' | 'hindi'
  generated_pdf_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ComplaintTimeline {
  id: string; // UUID
  complaint_id: string; // references Complaint
  status: ComplaintStatus;
  description: string;
  created_at: string;
}

export interface ChatHistory {
  id: string; // UUID
  user_id: string; // references User
  conversation_id: string;
  user_prompt: string;
  ai_response: string;
  intent?: string;
  confidence?: number;
  created_at: string;
}

export interface Department {
  id: string; // UUID
  department_name: string;
  description: string;
  email?: string;
  phone?: string;
  website?: string;
  office_hours?: string;
  address?: string;
  district?: string;
  latitude?: number;
  longitude?: number;
}

export interface Notification {
  id: string; // UUID
  user_id: string; // references User
  title: string;
  message: string;
  type: NotificationType;
  read_status: boolean;
  delivery_channel: DeliveryChannel;
  email_sent: boolean;
  created_at: string;
}

export interface Feedback {
  id: string; // UUID
  complaint_id: string; // references Complaint
  rating: number; // 1-5
  feedback?: string;
  created_at: string;
}

export interface AuditLog {
  id: string; // UUID
  user_id?: string; // references User (optional for guests)
  action: string;
  ip_address?: string;
  browser?: string;
  device?: string;
  location?: string;
  created_at: string;
}

export interface SavedDraft {
  id: string; // UUID
  user_id: string; // references User
  draft_data: any; // JSON string / Object
  updated_at: string;
}
