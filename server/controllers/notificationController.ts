import { Response, NextFunction } from "express";
import { NotificationService } from "../services/notificationService";
import { AuthenticatedRequest } from "../middleware/auth";

export class NotificationController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const notifications = await NotificationService.getUserNotifications(req.user.id);
      return res.status(200).json(notifications);
    } catch (error) {
      next(error);
    }
  }

  static async markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const userNotifications = await NotificationService.getUserNotifications(req.user.id);
      const ownsNotification = userNotifications.some((n) => n.id === req.params.id);
      if (!ownsNotification) {
        return res.status(404).json({ error: "Notification not found for current user." });
      }

      const success = await NotificationService.markAsRead(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Notification not found." });
      }

      return res.status(200).json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  static async getUnreadCount(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const count = await NotificationService.getUnreadCount(req.user.id);
      return res.status(200).json({ unreadCount: count });
    } catch (error) {
      next(error);
    }
  }
}
