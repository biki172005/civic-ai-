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
import { query } from "../database/postgresDb";
import { LocalDb } from "../database/localDb";

export class PostgresUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    const res = await query("SELECT * FROM users WHERE id = $1 LIMIT 1", [id]);
    return res.rows[0] || null;
  }

  async findByFirebaseUid(uid: string): Promise<User | null> {
    const res = await query("SELECT * FROM users WHERE firebase_uid = $1 LIMIT 1", [uid]);
    return res.rows[0] || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const res = await query("SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1", [email]);
    return res.rows[0] || null;
  }

  async create(user: Omit<User, "id" | "created_at" | "updated_at"> & { id?: string }): Promise<User> {
    const id = user.id || LocalDb.generateUuid();
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO users (id, firebase_uid, name, email, profile_photo, phone, preferred_language, theme, last_login, login_count, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    const params = [
      id,
      user.firebase_uid,
      user.name,
      user.email,
      user.profile_photo || null,
      user.phone || null,
      user.preferred_language,
      user.theme,
      user.last_login || null,
      user.login_count,
      now,
      now
    ];
    const res = await query(sql, params);
    return res.rows[0];
  }

  async update(id: string, updates: Partial<User>): Promise<User> {
    const now = new Date().toISOString();
    const setClauses: string[] = ["updated_at = $" + (Object.keys(updates).length + 2)];
    const params: any[] = [id];

    let i = 2;
    for (const [key, val] of Object.entries(updates)) {
      setClauses.push(`${key} = $${i}`);
      params.push(val);
      i++;
    }
    params.push(now);

    const sql = `
      UPDATE users 
      SET ${setClauses.join(", ")}
      WHERE id = $1
      RETURNING *
    `;
    const res = await query(sql, params);
    return res.rows[0];
  }
}

export class PostgresComplaintRepository implements IComplaintRepository {
  async findById(id: string): Promise<Complaint | null> {
    const res = await query("SELECT * FROM complaints WHERE id = $1 LIMIT 1", [id]);
    return res.rows[0] || null;
  }

  async findByUserId(userId: string): Promise<Complaint[]> {
    const res = await query("SELECT * FROM complaints WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return res.rows;
  }

  async create(complaint: Omit<Complaint, "id" | "created_at" | "updated_at"> & { id?: string }): Promise<Complaint> {
    const id = complaint.id || LocalDb.generateUuid();
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO complaints (id, user_id, title, description, category, department, priority, severity, status, complaint_score, language, generated_pdf_url, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;
    const params = [
      id,
      complaint.user_id,
      complaint.title,
      complaint.description,
      complaint.category,
      complaint.department,
      complaint.priority,
      complaint.severity,
      complaint.status,
      complaint.complaint_score,
      complaint.language,
      complaint.generated_pdf_url || null,
      now,
      now
    ];
    const res = await query(sql, params);
    return res.rows[0];
  }

  async update(id: string, updates: Partial<Complaint>): Promise<Complaint> {
    const now = new Date().toISOString();
    const setClauses: string[] = ["updated_at = $" + (Object.keys(updates).length + 2)];
    const params: any[] = [id];

    let i = 2;
    for (const [key, val] of Object.entries(updates)) {
      setClauses.push(`${key} = $${i}`);
      params.push(val);
      i++;
    }
    params.push(now);

    const sql = `
      UPDATE complaints
      SET ${setClauses.join(", ")}
      WHERE id = $1
      RETURNING *
    `;
    const res = await query(sql, params);
    return res.rows[0];
  }

  async delete(id: string): Promise<boolean> {
    const res = await query("DELETE FROM complaints WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }
}

export class PostgresComplaintTimelineRepository implements IComplaintTimelineRepository {
  async findByComplaintId(complaintId: string): Promise<ComplaintTimeline[]> {
    const res = await query("SELECT * FROM complaint_timeline WHERE complaint_id = $1 ORDER BY created_at ASC", [complaintId]);
    return res.rows;
  }

  async create(timeline: Omit<ComplaintTimeline, "id" | "created_at">): Promise<ComplaintTimeline> {
    const id = LocalDb.generateUuid();
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO complaint_timeline (id, complaint_id, status, description, created_at)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const res = await query(sql, [id, timeline.complaint_id, timeline.status, timeline.description, now]);
    return res.rows[0];
  }
}

export class PostgresChatHistoryRepository implements IChatHistoryRepository {
  async findByUserId(userId: string): Promise<ChatHistory[]> {
    const res = await query("SELECT * FROM chat_history WHERE user_id = $1 ORDER BY created_at ASC", [userId]);
    return res.rows;
  }

  async create(chat: Omit<ChatHistory, "id" | "created_at">): Promise<ChatHistory> {
    const id = LocalDb.generateUuid();
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO chat_history (id, user_id, conversation_id, user_prompt, ai_response, intent, confidence, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const res = await query(sql, [
      id,
      chat.user_id,
      chat.conversation_id,
      chat.user_prompt,
      chat.ai_response,
      chat.intent || null,
      chat.confidence || null,
      now
    ]);
    return res.rows[0];
  }
}

export class PostgresDepartmentRepository implements IDepartmentRepository {
  async findAll(): Promise<Department[]> {
    const res = await query("SELECT * FROM departments ORDER BY department_name ASC");
    return res.rows;
  }

  async findById(id: string): Promise<Department | null> {
    const res = await query("SELECT * FROM departments WHERE id = $1 LIMIT 1", [id]);
    return res.rows[0] || null;
  }

  async create(department: Department): Promise<Department> {
    const id = department.id || LocalDb.generateUuid();
    const sql = `
      INSERT INTO departments (id, department_name, description, email, phone, website, office_hours, address, district, latitude, longitude)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    const res = await query(sql, [
      id,
      department.department_name,
      department.description,
      department.email || null,
      department.phone || null,
      department.website || null,
      department.office_hours || null,
      department.address || null,
      department.district || null,
      department.latitude || null,
      department.longitude || null
    ]);
    return res.rows[0];
  }
}

export class PostgresNotificationRepository implements INotificationRepository {
  async findByUserId(userId: string): Promise<Notification[]> {
    const res = await query("SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return res.rows;
  }

  async create(notification: Omit<Notification, "id" | "created_at">): Promise<Notification> {
    const id = LocalDb.generateUuid();
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO notifications (id, user_id, title, message, type, read_status, delivery_channel, email_sent, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const res = await query(sql, [
      id,
      notification.user_id,
      notification.title,
      notification.message,
      notification.type,
      notification.read_status,
      notification.delivery_channel,
      notification.email_sent,
      now
    ]);
    return res.rows[0];
  }

  async markAsRead(id: string): Promise<boolean> {
    const res = await query("UPDATE notifications SET read_status = true WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }

  async getUnreadCount(userId: string): Promise<number> {
    const res = await query("SELECT COUNT(*)::int as count FROM notifications WHERE user_id = $1 AND read_status = false", [userId]);
    return res.rows[0]?.count ?? 0;
  }
}

export class PostgresFeedbackRepository implements IFeedbackRepository {
  async findByComplaintId(complaintId: string): Promise<Feedback | null> {
    const res = await query("SELECT * FROM feedback WHERE complaint_id = $1 LIMIT 1", [complaintId]);
    return res.rows[0] || null;
  }

  async create(feedback: Omit<Feedback, "id" | "created_at">): Promise<Feedback> {
    const id = LocalDb.generateUuid();
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO feedback (id, complaint_id, rating, feedback, created_at)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const res = await query(sql, [id, feedback.complaint_id, feedback.rating, feedback.feedback || null, now]);
    return res.rows[0];
  }
}

export class PostgresAuditLogRepository implements IAuditLogRepository {
  async create(log: Omit<AuditLog, "id" | "created_at">): Promise<AuditLog> {
    const id = LocalDb.generateUuid();
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO audit_logs (id, user_id, action, ip_address, browser, device, location, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const res = await query(sql, [
      id,
      log.user_id || null,
      log.action,
      log.ip_address || null,
      log.browser || null,
      log.device || null,
      log.location || null,
      now
    ]);
    return res.rows[0];
  }

  async findByUserId(userId: string): Promise<AuditLog[]> {
    const res = await query("SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return res.rows;
  }
}

export class PostgresSavedDraftRepository implements ISavedDraftRepository {
  async findByUserId(userId: string): Promise<SavedDraft | null> {
    const res = await query("SELECT * FROM saved_drafts WHERE user_id = $1 LIMIT 1", [userId]);
    return res.rows[0] || null;
  }

  async upsert(userId: string, draftData: any): Promise<SavedDraft> {
    const now = new Date().toISOString();
    // Use upsert pattern
    const selectRes = await this.findByUserId(userId);
    if (!selectRes) {
      const id = LocalDb.generateUuid();
      const sql = `
        INSERT INTO saved_drafts (id, user_id, draft_data, updated_at)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;
      const res = await query(sql, [id, userId, JSON.stringify(draftData), now]);
      return res.rows[0];
    } else {
      const sql = `
        UPDATE saved_drafts
        SET draft_data = $2, updated_at = $3
        WHERE user_id = $1
        RETURNING *
      `;
      const res = await query(sql, [userId, JSON.stringify(draftData), now]);
      return res.rows[0];
    }
  }
}
