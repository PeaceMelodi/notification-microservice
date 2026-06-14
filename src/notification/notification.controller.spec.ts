import { Test, TestingModule } from '@nestjs/testing';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { getQueueToken } from '@nestjs/bull';
import { NotificationEvent } from './notification-event.enum';

const mockNotificationService = {
  getUserNotifications: jest.fn(),
  getUnreadCount: jest.fn(),
  markAsRead: jest.fn(),
  deleteNotification: jest.fn(),
};

const mockNotificationQueue = {
  add: jest.fn(),
};

describe('NotificationController', () => {
  let controller: NotificationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationController],
      providers: [
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
        {
          provide: getQueueToken('notification'),
          useValue: mockNotificationQueue,
        },
      ],
    }).compile();

    controller = module.get<NotificationController>(NotificationController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createNotification', () => {
    it('should add a job to the queue and return jobId', async () => {
      mockNotificationQueue.add.mockResolvedValue({ id: '1' });

      const result = await controller.createNotification({
        userId: 'user-123',
        type: NotificationEvent.ORDER_PLACED,
      });

      expect(mockNotificationQueue.add).toHaveBeenCalledWith('send', {
        userId: 'user-123',
        type: NotificationEvent.ORDER_PLACED,
      });

      expect(result).toEqual({
        message: 'Notification queued successfully',
        jobId: '1',
      });
    });
  });

  describe('getUserNotifications', () => {
    it('should return all notifications for a user', async () => {
      const fakeNotifications = [
        { id: 'uuid-1', userId: 'user-123', type: NotificationEvent.ORDER_PLACED },
      ];

      mockNotificationService.getUserNotifications.mockResolvedValue(fakeNotifications);

      const result = await controller.getUserNotifications('user-123');

      expect(mockNotificationService.getUserNotifications).toHaveBeenCalledWith(
        'user-123',
        {},
      );

      expect(result).toEqual(fakeNotifications);
    });

    it('should pass isRead filter to service', async () => {
      mockNotificationService.getUserNotifications.mockResolvedValue([]);

      await controller.getUserNotifications('user-123', 'false');

      expect(mockNotificationService.getUserNotifications).toHaveBeenCalledWith(
        'user-123',
        { isRead: false },
      );
    });

    it('should pass type filter to service', async () => {
      mockNotificationService.getUserNotifications.mockResolvedValue([]);

      await controller.getUserNotifications(
        'user-123',
        undefined,
        NotificationEvent.ORDER_PLACED,
      );

      expect(mockNotificationService.getUserNotifications).toHaveBeenCalledWith(
        'user-123',
        { type: NotificationEvent.ORDER_PLACED },
      );
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread count for a user', async () => {
      mockNotificationService.getUnreadCount.mockResolvedValue({
        userId: 'user-123',
        unreadCount: 3,
      });

      const result = await controller.getUnreadCount('user-123');

      expect(mockNotificationService.getUnreadCount).toHaveBeenCalledWith('user-123');
      expect(result).toEqual({ userId: 'user-123', unreadCount: 3 });
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      const fakeNotification = { id: 'uuid-1', isRead: true };

      mockNotificationService.markAsRead.mockResolvedValue(fakeNotification);

      const result = await controller.markAsRead('uuid-1', { userId: 'user-123' });

      expect(mockNotificationService.markAsRead).toHaveBeenCalledWith(
        'uuid-1',
        'user-123',
      );

      expect(result).toEqual(fakeNotification);
    });
  });

  describe('deleteNotification', () => {
    it('should delete a notification', async () => {
      const fakeNotification = { id: 'uuid-1', userId: 'user-123' };

      mockNotificationService.deleteNotification.mockResolvedValue(fakeNotification);

      const result = await controller.deleteNotification('uuid-1', {
        userId: 'user-123',
      });

      expect(mockNotificationService.deleteNotification).toHaveBeenCalledWith(
        'uuid-1',
        'user-123',
      );

      expect(result).toEqual(fakeNotification);
    });
  });
});