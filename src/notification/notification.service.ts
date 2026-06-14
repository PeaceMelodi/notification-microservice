import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
import { NotificationGateway } from './notification.gateway';
import { NotificationEvent, NotificationEventMeta } from './notification-event.enum';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,

    private readonly notificationGateway: NotificationGateway,
  ) {}

  async createNotification(data: {
    userId: string;
    type: NotificationEvent;
  }) {
    const { title, message } = NotificationEventMeta[data.type];

    const notification = this.notificationRepo.create({
      userId: data.userId,
      type: data.type,
      title,
      message,
      isRead: false,
    });

    const savedNotification = await this.notificationRepo.save(notification);

    this.notificationGateway.sendNotification(
      data.userId,
      savedNotification,
    );

    return savedNotification;
  }

  async getUserNotifications(
    userId: string,
    filters?: { isRead?: boolean; type?: NotificationEvent },
  ) {
    const where: any = { userId };

    if (filters?.isRead !== undefined) {
      where.isRead = filters.isRead;
    }

    if (filters?.type) {
      where.type = filters.type;
    }

    return this.notificationRepo.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async getUnreadCount(userId: string) {
    const count = await this.notificationRepo.count({
      where: { userId, isRead: false },
    });

    return { userId, unreadCount: count };
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.notificationRepo.findOne({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    notification.isRead = true;

    return this.notificationRepo.save(notification);
  }

  async deleteNotification(id: string, userId: string) {
    const notification = await this.notificationRepo.findOne({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return this.notificationRepo.remove(notification);
  }
}