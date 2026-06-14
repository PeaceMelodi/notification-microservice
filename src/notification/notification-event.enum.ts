export enum NotificationEvent {
  ORDER_PLACED = 'order_placed',
  PAYMENT_RECEIVED = 'payment_received',
  NEW_MESSAGE = 'new_message',
  SYSTEM_ALERT = 'system_alert',
}

export const NotificationEventMeta = {
  order_placed: {
    title: 'Order Placed',
    message: 'Your order has been placed successfully.',
  },
  payment_received: {
    title: 'Payment Received',
    message: 'Your payment has been received successfully.',
  },
  new_message: {
    title: 'New Message',
    message: 'You have received a new message.',
  },
  system_alert: {
    title: 'System Alert',
    message: 'There is an important system update for you.',
  },
};