import type { Notification } from '@/types/notification.type';

/**
 * 알림 객체를 받아 타입에 맞는 메시지를 생성합니다.
 */
export const getNotificationMessage = (notification: Notification): string => {
  const { type, sender } = notification;
  const senderName = sender?.nickname || '시스템';

  switch (type) {
    case 'reservation_requested':
      return `${senderName}님이 새로운 예약을 요청했습니다.`;

    case 'reservation_accepted':
      return `${senderName}님이 예약을 승인했습니다.`;

    case 'reservation_rejected':
      return `${senderName}님이 예약을 거절했습니다.`;

    case 'reservation_canceled':
      return `${senderName}님이 예약을 취소했습니다.`;

    case 'reservation_completed':
      return `돌봄 서비스가 완료되었습니다. 리뷰를 남겨주세요!`;

    default:
      return '새로운 알림이 도착했습니다.';
  }
};
