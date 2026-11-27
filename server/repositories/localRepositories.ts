import { 
  IUserRepository, 
  IComplaintRepository, 
  IComplaintTimelineRepository, 
  IChatHistoryRepository, 
  IDepartmentRepository, 
  INotificationRepository, 
  IFeedbackRepository, 
  IAuditLogRepository, 
  ISavedDraftRepository 
} from "./interfaces";
import { User, Complaint, ComplaintTimeline, ChatHistory, Department, Notification, Feedback, AuditLog, SavedDraft } from "../models/index";
import { LocalDb } from "../database/localDb";

export class LocalUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    const list = LocalDb.getCollection("users");
    const found = list.find((u) => u.id === id);
    return found ? { ...found } : null;
  }

  async findByFirebaseUid(uid: string): Promise<User | null> {
    const list = LocalDb.getCollection("users");
    const found = list.find((u) => u.firebase_uid === uid);
    return found ? { ...found } : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const list = LocalDb.getCollection("users");
    const found = list.find((u) => u.email.toLowerCase() === email.toLowerCase());
    return found ? { ...found } : null;
  }

  async create(user: Omit<User, "id" | "created_at" | "updated_at"> & { id?: string }): Promise<User> {
    const list = LocalDb.getCollection("users");
    const now = new Date().toISOString();
    const newUser: User = {
      ...user,
      id: user.id || LocalDb.generateUuid(),
      created_at: now,
      updated_at: now
    };
    list.push(newUser);
    LocalDb.saveCollection("users", list);
    return newUser;
  }

  async update(id: string, updates: Partial<User>): Promise<User> {
    const list = LocalDb.getCollection("users");
    const index = list.findIndex((u) => u.id === id);
    if (index === -1) throw new Error("User not found");
    
    const updated = {
      ...list[index],
      ...updates,
      updated_at: new Date().toISOString()
    };
    list[index] = updated;
    LocalDb.saveCollection("users", list);
    return updated;
  }
}

export class LocalComplaintRepository implements IComplaintRepository {
  async findById(id: string): Promise<Complaint | null> {
    const list = LocalDb.getCollection("complaints");
    const found = list.find((c) => c.id === id);
    return found ? { ...found } : null;
  }

  async findByUserId(userId: string): Promise<Complaint[]> {
    const list = LocalDb.getCollection("complaints");
    return list.filter((c) => c.user_id === userId).map((c) => ({ ...c }));
  }

  async create(complaint: Omit<Complaint, "id" | "created_at" | "updated_at"> & { id?: string }): Promise<Complaint> {
    const list = LocalDb.getCollection("complaints");
    const now = new Date().toISOString();
    const newComplaint: Complaint = {
      ...complaint,
      id: complaint.id || LocalDb.generateUuid(),
      created_at: now,
      updated_at: now
    };
    list.push(newComplaint);
    LocalDb.saveCollection("complaints", list);
    return newComplaint;
  }

  async update(id: string, updates: Partial<Complaint>): Promise<Complaint> {
    const list = LocalDb.getCollection("complaints");
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) throw new Error("Complaint not found");

    const updated = {
      ...list[index],
      ...updates,
      updated_at: new Date().toISOString()
    };
    list[index] = updated;
    LocalDb.saveCollection("complaints", list);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const list = LocalDb.getCollection("complaints");
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) return false;

    list.splice(index, 1);
    LocalDb.saveCollection("complaints", list);
    return true;
  }
}

export class LocalComplaintTimelineRepository implements IComplaintTimelineRepository {
  async findByComplaintId(complaintId: string): Promise<ComplaintTimeline[]> {
    const list = LocalDb.getCollection("complaintTimeline");
    return list.filter((t) => t.complaint_id === complaintId).map((t) => ({ ...t }));
  }

  async create(timeline: Omit<ComplaintTimeline, "id" | "created_at">): Promise<ComplaintTimeline> {
    const list = LocalDb.getCollection("complaintTimeline");
    const now = new Date().toISOString();
    const newTimeline: ComplaintTimeline = {
      ...timeline,
      id: LocalDb.generateUuid(),
      created_at: now
    };
    list.push(newTimeline);
    LocalDb.saveCollection("complaintTimeline", list);
    return newTimeline;
  }
}

export class LocalChatHistoryRepository implements IChatHistoryRepository {
  async findByUserId(userId: string): Promise<ChatHistory[]> {
    const list = LocalDb.getCollection("chatHistory");
    return list.filter((ch) => ch.user_id === userId).map((ch) => ({ ...ch }));
  }

  async create(chat: Omit<ChatHistory, "id" | "created_at">): Promise<ChatHistory> {
    const list = LocalDb.getCollection("chatHistory");
    const now = new Date().toISOString();
    const newChat: ChatHistory = {
      ...chat,
      id: LocalDb.generateUuid(),
      created_at: now
    };
    list.push(newChat);
    LocalDb.saveCollection("chatHistory", list);
    return newChat;
  }
}

export class LocalDepartmentRepository implements IDepartmentRepository {
  async findAll(): Promise<Department[]> {
    return LocalDb.getCollection("departments").map((d) => ({ ...d }));
  }

  async findById(id: string): Promise<Department | null> {
    const list = LocalDb.getCollection("departments");
    const found = list.find((d) => d.id === id);
    return found ? { ...found } : null;
  }

  async create(department: Department): Promise<Department> {
    const list = LocalDb.getCollection("departments");
    const newDept: Department = {
      ...department,
      id: department.id || LocalDb.generateUuid()
    };
    list.push(newDept);
    LocalDb.saveCollection("departments", list);
    return newDept;
  }
}

export class LocalNotificationRepository implements INotificationRepository {
  async findByUserId(userId: string): Promise<Notification[]> {
    const list = LocalDb.getCollection("notifications");
    return list.filter((n) => n.user_id === userId).map((n) => ({ ...n }));
  }

  async create(notification: Omit<Notification, "id" | "created_at">): Promise<Notification> {
    const list = LocalDb.getCollection("notifications");
    const now = new Date().toISOString();
    const newNotification: Notification = {
      ...notification,
      id: LocalDb.generateUuid(),
      created_at: now
    };
    list.push(newNotification);
    LocalDb.saveCollection("notifications", list);
    return newNotification;
  }

  async markAsRead(id: string): Promise<boolean> {
    const list = LocalDb.getCollection("notifications");
    const index = list.findIndex((n) => n.id === id);
    if (index === -1) return false;

    list[index].read_status = true;
    LocalDb.saveCollection("notifications", list);
    return true;
  }

  async getUnreadCount(userId: string): Promise<number> {
    const list = LocalDb.getCollection("notifications");
    return list.filter((n) => n.user_id === userId && !n.read_status).length;
  }
}

export class LocalFeedbackRepository implements IFeedbackRepository {
  async findByComplaintId(complaintId: string): Promise<Feedback | null> {
    const list = LocalDb.getCollection("feedback");
    const found = list.find((f) => f.complaint_id === complaintId);
    return found ? { ...found } : null;
  }

  async create(feedback: Omit<Feedback, "id" | "created_at">): Promise<Feedback> {
    const list = LocalDb.getCollection("feedback");
    const now = new Date().toISOString();
    const newFeedback: Feedback = {
      ...feedback,
      id: LocalDb.generateUuid(),
      created_at: now
    };
    list.push(newFeedback);
    LocalDb.saveCollection("feedback", list);
    return newFeedback;
  }
}

export class LocalAuditLogRepository implements IAuditLogRepository {
  async create(log: Omit<AuditLog, "id" | "created_at">): Promise<AuditLog> {
    const list = LocalDb.getCollection("auditLogs");
    const now = new Date().toISOString();
    const newLog: AuditLog = {
      ...log,
      id: LocalDb.generateUuid(),
      created_at: now
    };
    list.push(newLog);
    LocalDb.saveCollection("auditLogs", list);
    return newLog;
  }

  async findByUserId(userId: string): Promise<AuditLog[]> {
    const list = LocalDb.getCollection("auditLogs");
    return list.filter((l) => l.user_id === userId).map((l) => ({ ...l }));
  }
}

export class LocalSavedDraftRepository implements ISavedDraftRepository {
  async findByUserId(userId: string): Promise<SavedDraft | null> {
    const list = LocalDb.getCollection("savedDrafts");
    const found = list.find((d) => d.user_id === userId);
    return found ? { ...found } : null;
  }

  async upsert(userId: string, draftData: any): Promise<SavedDraft> {
    const list = LocalDb.getCollection("savedDrafts");
    const index = list.findIndex((d) => d.user_id === userId);
    const now = new Date().toISOString();

    if (index === -1) {
      const newDraft: SavedDraft = {
        id: LocalDb.generateUuid(),
        user_id: userId,
        draft_data: draftData,
        updated_at: now
      };
      list.push(newDraft);
      LocalDb.saveCollection("savedDrafts", list);
      return newDraft;
    } else {
      const updated = {
        ...list[index],
        draft_data: draftData,
        updated_at: now
      };
      list[index] = updated;
      LocalDb.saveCollection("savedDrafts", list);
      return updated;
    }
  }
}
