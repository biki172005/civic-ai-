import { complaintRepo, timelineRepo, auditRepo } from "../repositories/factory";
import { Complaint, ComplaintTimeline } from "../models/index";
import { ComplaintStatus, ComplaintPriority, NotificationType } from "../constants/index";
import { NotificationService } from "./notificationService";
import { Logger } from "../logs/index";

export class ComplaintService {
  static async createComplaint(
    userId: string,
    data: {
      title: string;
      description: string;
      category: string;
      department: string;
      priority: ComplaintPriority;
      severity: number;
      complaint_score: number;
      language: string;
      generated_pdf_url?: string;
    }
  ): Promise<Complaint> {
    try {
      // 1. Create the complaint record
      const complaint = await complaintRepo.create({
        user_id: userId,
        title: data.title,
        description: data.description,
        category: data.category,
        department: data.department,
        priority: data.priority,
        severity: data.severity,
        status: ComplaintStatus.PENDING,
        complaint_score: data.complaint_score,
        language: data.language,
        generated_pdf_url: data.generated_pdf_url
      });

      // 2. Create the initial timeline item
      await timelineRepo.create({
        complaint_id: complaint.id,
        status: ComplaintStatus.PENDING,
        description: "Grievance registered. Sent to municipal automated sorting engine."
      });

      // 3. Create Audit Log
      await auditRepo.create({
        user_id: userId,
        action: `Created Complaint ID: ${complaint.id}`
      });

      // 4. Trigger system notification
      await NotificationService.triggerNotification(
        userId,
        "Complaint Filed Successfully",
        `Complaint #${complaint.id.substring(0, 8)}: "${complaint.title}" has been submitted to the ${complaint.department}.`,
        NotificationType.SUCCESS
      );

      Logger.info("ComplaintService", `Complaint successfully filed: ID ${complaint.id}`);
      return complaint;
    } catch (error) {
      Logger.error("ComplaintService", "Failed to create complaint", error);
      throw error;
    }
  }

  static async getComplaintTimeline(complaintId: string): Promise<ComplaintTimeline[]> {
    return timelineRepo.findByComplaintId(complaintId);
  }

  static async updateComplaintStatus(
    complaintId: string,
    userId: string,
    status: ComplaintStatus,
    description: string
  ): Promise<Complaint> {
    try {
      const complaint = await complaintRepo.update(complaintId, { status });
      
      // Add timeline event
      await timelineRepo.create({
        complaint_id: complaintId,
        status,
        description
      });

      // Raise audit log
      await auditRepo.create({
        user_id: userId,
        action: `Updated Complaint ID ${complaintId} status to ${status}`
      });

      // Push notification
      await NotificationService.triggerNotification(
        userId,
        `Complaint Status Updated`,
        `Your complaint #${complaintId.substring(0, 8)} status is now: ${status}.`,
        NotificationType.UPDATE
      );

      return complaint;
    } catch (error) {
      Logger.error("ComplaintService", `Failed to update complaint status for ${complaintId}`, error);
      throw error;
    }
  }
}
