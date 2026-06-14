import { Controller, Post, Get, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { NotificationService } from './notification.service';
import { NotificationEvent } from './notification-event.enum';

@Controller('notifications')
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    @InjectQueue('notification') private readonly notificationQueue: Queue,
  ) {}

  @Post()
  async createNotification(
    @Body() body: { userId: string; type: NotificationEvent },
  ) {
    const job = await this.notificationQueue.add('send', {
      userId: body.userId,
      type: body.type,
    });

    return {
      message: 'Notification queued successfully',
      jobId: job.id,
    };
  }

  @Get(':userId')
  getUserNotifications(
    @Param('userId') userId: string,
    @Query('isRead') isRead?: string,
    @Query('type') type?: NotificationEvent,
  ) {
    const filters: { isRead?: boolean; type?: NotificationEvent } = {};

    if (isRead !== undefined) {
      filters.isRead = isRead === 'true';
    }

    if (type) {
      filters.type = type;
    }

    return this.notificationService.getUserNotifications(userId, filters);
  }

  @Get(':userId/unread/count')
  getUnreadCount(@Param('userId') userId: string) {
    return this.notificationService.getUnreadCount(userId);
  }

  @Patch(':id/read')
  markAsRead(
    @Param('id') id: string,
    @Body() body: { userId: string },
  ) {
    return this.notificationService.markAsRead(id, body.userId);
  }

  @Delete(':id')
  deleteNotification(
    @Param('id') id: string,
    @Body() body: { userId: string },
  ) {
    return this.notificationService.deleteNotification(id, body.userId);
  }
}