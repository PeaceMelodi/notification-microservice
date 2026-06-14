import { Test, TestingModule } from '@nestjs/testing';
import { NotificationService } from './notification.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Notification } from './notification.entity';
import { NotificationGateway } from './notification.gateway';
import { NotificationEvent } from './notification-event.enum';
import { NotFoundException } from '@nestjs/common';

const mockNotificationRepo = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  count: jest.fn(),
  remove: jest.fn(),
};

const mockNotificationGateway = {
  sendNotification: jest.fn(),
};

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        {
          provide: getRepositoryToken(Notification),
          useValue: mockNotificationRepo,
        },
        {
          provide: NotificationGateway,
          useValue: mockNotificationGateway,
        },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createNotification', () => {
    it('should create and save a notification then emit via gateway', async () => {
      const data = {
        userId: 'user-123',
        type: NotificationEvent.ORDER_PLACED,
      };

      const fakeNotification = {
        id: 'uuid-1',
        userId: 'user-123',
        type: NotificationEvent.ORDER_PLACED,
        title: 'Order Placed',
        message: 'Your order has been placed successfully.',
        isRead: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockNotificationRepo.create.mockReturnValue(fakeNotification);
      mockNotificationRepo.save.mockResolvedValue(fakeNotification);

      const result = await service.createNotification(data);

      expect(mockNotificationRepo.create).toHaveBeenCalledWith({
        userId: 'user-123',
        type: NotificationEvent.ORDER_PLACED,
        title: 'Order Placed',
        message: 'Your order has been placed successfully.',
        isRead: false,
      });

      expect(mockNotificationRepo.save).toHaveBeenCalledWith(fakeNotification);

      expect(mockNotificationGateway.sendNotification).toHaveBeenCalledWith(
        'user-123',
        fakeNotification,
      );

      expect(result).toEqual(fakeNotification);
    });
  });

  describe('getUserNotifications', () => {
    it('should return all notifications for a user', async () => {
      const fakeNotifications = [
        { id: 'uuid-1', userId: 'user-123', type: NotificationEvent.ORDER_PLACED },
        { id: 'uuid-2', userId: 'user-123', type: NotificationEvent.NEW_MESSAGE },
      ];

      mockNotificationRepo.find.mockResolvedValue(fakeNotifications);

      const result = await service.getUserNotifications('user-123');

      expect(mockNotificationRepo.find).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        order: { createdAt: 'DESC' },
      });

      expect(result).toEqual(fakeNotifications);
    });

    it('should filter by isRead when provided', async () => {
      mockNotificationRepo.find.mockResolvedValue([]);

      await service.getUserNotifications('user-123', { isRead: false });

      expect(mockNotificationRepo.find).toHaveBeenCalledWith({
        where: { userId: 'user-123', isRead: false },
        order: { createdAt: 'DESC' },
      });
    });

    it('should filter by type when provided', async () => {
      mockNotificationRepo.find.mockResolvedValue([]);

      await service.getUserNotifications('user-123', { type: NotificationEvent.ORDER_PLACED });

      expect(mockNotificationRepo.find).toHaveBeenCalledWith({
        where: { userId: 'user-123', type: NotificationEvent.ORDER_PLACED },
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread count for a user', async () => {
      mockNotificationRepo.count.mockResolvedValue(5);

      const result = await service.getUnreadCount('user-123');

      expect(mockNotificationRepo.count).toHaveBeenCalledWith({
        where: { userId: 'user-123', isRead: false },
      });

      expect(result).toEqual({ userId: 'user-123', unreadCount: 5 });
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      const fakeNotification = {
        id: 'uuid-1',
        userId: 'user-123',
        isRead: false,
      };

      mockNotificationRepo.findOne.mockResolvedValue(fakeNotification);
      mockNotificationRepo.save.mockResolvedValue({ ...fakeNotification, isRead: true });

      const result = await service.markAsRead('uuid-1', 'user-123');

      expect(result.isRead).toBe(true);
    });

    it('should throw NotFoundException if notification not found', async () => {
      mockNotificationRepo.findOne.mockResolvedValue(null);

      await expect(service.markAsRead('uuid-1', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('deleteNotification', () => {
    it('should delete a notification', async () => {
      const fakeNotification = { id: 'uuid-1', userId: 'user-123' };

      mockNotificationRepo.findOne.mockResolvedValue(fakeNotification);
      mockNotificationRepo.remove.mockResolvedValue(fakeNotification);

      const result = await service.deleteNotification('uuid-1', 'user-123');

      expect(mockNotificationRepo.remove).toHaveBeenCalledWith(fakeNotification);
      expect(result).toEqual(fakeNotification);
    });

    it('should throw NotFoundException if notification not found', async () => {
      mockNotificationRepo.findOne.mockResolvedValue(null);

      await expect(
        service.deleteNotification('uuid-1', 'user-123'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});