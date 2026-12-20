import styled from '@emotion/styled';
import Text from '@/components/ui/atoms/Text/Text';
import type { NotificationRecipient } from '@/types/notification.type';
import { dateAgo } from '@/utils/date';
import Flex from '@/components/ui/Flex';
import { getNotificationMessage } from '@/utils/notification';

interface IProps {
  notificationRecipient: NotificationRecipient;
}

export default function NotiItem({ notificationRecipient }: IProps) {
  const { isRead, notification } = notificationRecipient;
  const { sender } = notification;

  return (
    <ItemWrapper $isRead={isRead}>
      <Flex $gap="sm" $align="start">
        {/* 왼쪽: 보낸 사람 프로필 */}
        <ProfileImage
          src={sender?.photo || '/imgs/user-profile.webp'}
          alt={sender?.nickname || 'system'}
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/imgs/user-profile.webp';
          }}
        />

        {/* 오른쪽: 알림 내용 */}
        <ContentBox $dir="col" $gap="xs">
          <Flex $justify="between" $align="center">
            <Text $size="xs" $color="secondary" $weight="medium">
              {sender?.nickname || '시스템'}
            </Text>
            <Text $size="xs" $color="secondary">
              {dateAgo(notification.createdAt)}
            </Text>
          </Flex>

          <MessageText $size="sm" $weight={isRead ? 'regular' : 'bold'}>
            {getNotificationMessage(notification)}
          </MessageText>
        </ContentBox>

        {/* 안 읽음 표시 점 */}
        {!isRead && <UnreadDot />}
      </Flex>
    </ItemWrapper>
  );
}

const ItemWrapper = styled.div<{ $isRead: boolean }>`
  position: relative;
  width: 100%;
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background-color: ${({ $isRead, theme }) => ($isRead ? 'transparent' : theme.colors.background.layer1)};
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.background.layer1 || 'rgba(0,0,0,0.02)'};
  }
`;

const ProfileImage = styled.img`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.full};
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid ${({ theme }) => theme.colors.border.divider.default};
`;

const ContentBox = styled(Flex)`
  flex: 1;
  min-width: 0;
`;

const MessageText = styled(Text)`
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
`;

const UnreadDot = styled.div`
  width: 8px;
  height: 8px;
  margin-top: 6px;
  background-color: ${({ theme }) => theme.colors.background.accent};
  border-radius: ${({ theme }) => theme.radius.full};
  flex-shrink: 0;
`;
