import { hasSupabase } from "../config/index";
import { Logger } from "../logs/index";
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
import { 
  LocalUserRepository, 
  LocalComplaintRepository, 
  LocalComplaintTimelineRepository, 
  LocalChatHistoryRepository, 
  LocalDepartmentRepository, 
  LocalNotificationRepository, 
  LocalFeedbackRepository, 
  LocalAuditLogRepository, 
  LocalSavedDraftRepository 
} from "./localRepositories";
import { 
  PostgresUserRepository, 
  PostgresComplaintRepository, 
  PostgresComplaintTimelineRepository, 
  PostgresChatHistoryRepository, 
  PostgresDepartmentRepository, 
  PostgresNotificationRepository, 
  PostgresFeedbackRepository, 
  PostgresAuditLogRepository, 
  PostgresSavedDraftRepository 
} from "./postgresRepositories";

class RepositoryFactory {
  private usePostgres: boolean = false;

  constructor() {
    this.usePostgres = hasSupabase();
    if (this.usePostgres) {
      Logger.info("RepositoryFactory", "Database mode set to: PostgreSQL / Supabase");
    } else {
      Logger.info("RepositoryFactory", "Database mode set to: Local Storage (JSON database fallback)");
    }
  }

  getUserRepository(): IUserRepository {
    return this.usePostgres ? new PostgresUserRepository() : new LocalUserRepository();
  }

  getComplaintRepository(): IComplaintRepository {
    return this.usePostgres ? new PostgresComplaintRepository() : new LocalComplaintRepository();
  }

  getComplaintTimelineRepository(): IComplaintTimelineRepository {
    return this.usePostgres ? new PostgresComplaintTimelineRepository() : new LocalComplaintTimelineRepository();
  }

  getChatHistoryRepository(): IChatHistoryRepository {
    return this.usePostgres ? new PostgresChatHistoryRepository() : new LocalChatHistoryRepository();
  }

  getDepartmentRepository(): IDepartmentRepository {
    return this.usePostgres ? new PostgresDepartmentRepository() : new LocalDepartmentRepository();
  }

  getNotificationRepository(): INotificationRepository {
    return this.usePostgres ? new PostgresNotificationRepository() : new LocalNotificationRepository();
  }

  getFeedbackRepository(): IFeedbackRepository {
    return this.usePostgres ? new PostgresFeedbackRepository() : new LocalFeedbackRepository();
  }

  getAuditLogRepository(): IAuditLogRepository {
    return this.usePostgres ? new PostgresAuditLogRepository() : new LocalAuditLogRepository();
  }

  getSavedDraftRepository(): ISavedDraftRepository {
    return this.usePostgres ? new PostgresSavedDraftRepository() : new LocalSavedDraftRepository();
  }
}

export const repoFactory = new RepositoryFactory();
export const userRepo = repoFactory.getUserRepository();
export const complaintRepo = repoFactory.getComplaintRepository();
export const timelineRepo = repoFactory.getComplaintTimelineRepository();
export const chatRepo = repoFactory.getChatHistoryRepository();
export const departmentRepo = repoFactory.getDepartmentRepository();
export const notificationRepo = repoFactory.getNotificationRepository();
export const feedbackRepo = repoFactory.getFeedbackRepository();
export const auditRepo = repoFactory.getAuditLogRepository();
export const draftRepo = repoFactory.getSavedDraftRepository();
