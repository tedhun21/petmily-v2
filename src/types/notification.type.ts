import type { CoreType } from './common.type';
import type { User } from './user.type';

const NotificationType = {
  RESERVATION_REQUESTED: 'reservation_requested',
  RESERVATION_ACCEPTED: 'reservation_accepted',
  RESERVATION_REJECTED: 'reservation_rejected',
  RESERVATION_CANCELED: 'reservation_canceled',
  RESERVATION_COMPLETED: 'reservation_completed',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export interface NotificationRecipient extends CoreType {
  user: User;
  isRead: boolean;
  readAt: Date | null;
  notification: Notification;
}

export interface Notification extends CoreType {
  sender: User;
  type: NotificationType;
  recipients: NotificationRecipient[];
  metadata: Record<string, unknown>;
}
