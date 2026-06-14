import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { NotificationService } from './notification.service';
import { NotificationEvent } from './notification-event.enum';

@Processor('notification')
export class NotificationProcessor {
  constructor(private readonly notificationService: NotificationService) {}

  @Process('send')
  async handleSendNotification(
    job: Job<{ userId: string; type: NotificationEvent }>,
  ) {
    console.log(`Processing notification job ${job.id} for user ${job.data.userId} - type: ${job.data.type}`);

    await this.notificationService.createNotification({
      userId: job.data.userId,
      type: job.data.type,
    });

    console.log(`Notification job ${job.id} processed successfully`);
  }
}