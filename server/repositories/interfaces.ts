import { User, Complaint, ComplaintTimeline, ChatHistory, Department, Notification, Feedback, AuditLog, SavedDraft } from "../models/index";

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByFirebaseUid(uid: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(user: Omit<User, "id" | "created_at" | "updated_at"> & { id?: string }): Promise<User>;
  update(id: string, updates: Partial<User>): Promise<User>;
}

export interface IComplaintRepository {
  findById(id: string): Promise<Complaint | null>;
  findByUserId(userId: string): Promise<Complaint[]>;
  create(complaint: Omit<Complaint, "id" | "created_at" | "updated_at"> & { id?: string }): Promise<Complaint>;
  update(id: string, updates: Partial<Complaint>): Promise<Complaint>;
  delete(id: string): Promise<boolean>;
}

export interface IComplaintTimelineRepository {
  findByComplaintId(complaintId: string): Promise<ComplaintTimeline[]>;
  create(timeline: Omit<ComplaintTimeline, "id" | "created_at">): Promise<ComplaintTimeline>;
}

export interface IChatHistoryRepository {
  findByUserId(userId: string): Promise<ChatHistory[]>;
  create(chat: Omit<ChatHistory, "id" | "created_at">): Promise<ChatHistory>;
}

export interface IDepartmentRepository {
  findAll(): Promise<Department[]>;
  findById(id: string): Promise<Department | null>;
  create(department: Department): Promise<Department>;
}

export interface INotificationRepository {
  findByUserId(userId: string): Promise<Notification[]>;
  create(notification: Omit<Notification, "id" | "created_at">): Promise<Notification>;
  markAsRead(id: string): Promise<boolean>;
  getUnreadCount(userId: string): Promise<number>;
}

export interface IFeedbackRepository {
  findByComplaintId(complaintId: string): Promise<Feedback | null>;
  create(feedback: Omit<Feedback, "id" | "created_at">): Promise<Feedback>;
}

export interface IAuditLogRepository {
  create(log: Omit<AuditLog, "id" | "created_at">): Promise<AuditLog>;
  findByUserId(userId: string): Promise<AuditLog[]>;
}

export interface ISavedDraftRepository {
  findByUserId(userId: string): Promise<SavedDraft | null>;
  upsert(userId: string, draftData: any): Promise<SavedDraft>;
}
