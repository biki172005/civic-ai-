import { notificationRepo } from "../repositories/factory";
import { NotificationType, DeliveryChannel } from "../constants/index";
import { Logger } from "../logs/index";

export class NotificationService {
  static async triggerNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationType = NotificationType.SYSTEM,
    deliveryChannel: DeliveryChannel = DeliveryChannel.IN_APP
  ) {
    try {
      const notification = await notificationRepo.create({
        user_id: userId,
        title,
        message,
        type,
        read_status: false,
        delivery_channel: deliveryChannel,
        email_sent: false
      });

      Logger.info("NotificationService", `Triggered notification for user ${userId}: "${title}"`);
      return notification;
    } catch (error) {
      Logger.error("NotificationService", "Failed to create user notification", error);
    }
  }

  static async getUserNotifications(userId: string) {
    return notificationRepo.findByUserId(userId);
  }

  static async markAsRead(notificationId: string) {
    return notificationRepo.markAsRead(notificationId);
  }

  static async getUnreadCount(userId: string) {
    return notificationRepo.getUnreadCount(userId);
  }
}
