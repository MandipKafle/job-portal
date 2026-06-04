import Notification from '@/models/Notification';

export class NotificationService {
  static async createNotification(userId: string, title: string, message: string) {
    return await Notification.create({
      userId,
      title,
      message,
      read: false,
    });
  }

  static async getNotificationsByUser(userId: string) {
    return await Notification.find({ userId }).sort({ createdAt: -1 });
  }

  static async markAsRead(notificationId: string, userId: string) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true },
      { new: true }
    );
    if (!notification) {
      throw new Error('Notification not found');
    }
    return notification;
  }
}
