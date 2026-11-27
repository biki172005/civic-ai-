import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { complaintRepo, draftRepo, notificationRepo, auditRepo, chatRepo } from "../repositories/factory";
import { ComplaintStatus } from "../constants/index";

export class AnalyticsController {
  static async getOverview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const [complaints, draft, notifications, audits, chats] = await Promise.all([
        complaintRepo.findByUserId(req.user.id),
        draftRepo.findByUserId(req.user.id),
        notificationRepo.findByUserId(req.user.id),
        auditRepo.findByUserId(req.user.id),
        chatRepo.findByUserId(req.user.id)
      ]);

      const totalComplaints = complaints.length;
      const resolvedComplaints = complaints.filter((c) => c.status === ComplaintStatus.RESOLVED).length;
      const pendingComplaints = complaints.filter((c) => c.status === ComplaintStatus.PENDING).length;
      const progressComplaints = complaints.filter((c) => c.status === ComplaintStatus.IN_PROGRESS).length;

      // Calculate recent activities
      const recentActivities = audits.slice(0, 10).map((a) => ({
        id: a.id,
        action: a.action,
        timestamp: a.created_at,
        metadata: { ip: a.ip_address, device: a.device }
      }));

      return res.status(200).json({
        statistics: {
          totalComplaints,
          resolvedComplaints,
          pendingComplaints,
          progressComplaints,
          hasDraft: !!draft,
          unreadNotifications: notifications.filter((n) => !n.read_status).length,
          totalInteractions: chats.length
        },
        recentActivities
      });
    } catch (error) {
      next(error);
    }
  }
}
