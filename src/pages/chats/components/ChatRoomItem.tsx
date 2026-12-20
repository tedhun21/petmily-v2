import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import Text from '@/components/ui/atoms/Text/Text';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import type { ChatMember, ChatRoom } from '@/types/chat.type';
import { updatedAtAgo } from '@/utils/date';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { fetcher } from '@/api';
import { useAuthSWR } from '@/hooks/authSWR';

interface ChatRoomItemProps {
  chatRoom: ChatRoom;
}

export default function ChatRoomItem({ chatRoom }: ChatRoomItemProps) {
  const { data: unreadMessageCount } = useAuthSWR<Record<number, number>>('/chats/unread-count', fetcher);

  const totalUnreadCount = unreadMessageCount?.[chatRoom.id] ?? 0;
  const others = chatRoom.chatMembers.otherMembers;
  const displayMembers = others.slice(0, 4);

  return (
    <Link to={`/chats/${chatRoom.id}`}>
      <Box $p="xl" $br="md">
        <Flex $justify="between">
          <Flex $align="center" $gap="xl">
            <Photo $count={displayMembers.length}>
              {displayMembers.map((other: ChatMember) => (
                <MemberPhoto key={other.id}>
                  <ImageCentered src={`${other.user?.photo ?? '/imgs/user-profile.webp'}`} />
                </MemberPhoto>
              ))}
            </Photo>
            <Flex $dir="col" $gap="sm">
              <div>
                {others?.map((other: ChatMember) => (
                  <span key={other.id}>{other.user?.nickname ?? '알 수 없음'}</span>
                ))}
              </div>
              <Text $size="xs">{chatRoom.lastMessage?.content}</Text>
            </Flex>
          </Flex>
          <Flex $dir="col" $justify="between" $align="center" $gap="sm">
            <Text $size="xs">{updatedAtAgo(chatRoom.lastMessage?.createdAt ?? '')}</Text>
            {totalUnreadCount > 0 && (
              <NewMessage>
                <Text $size="xs" $color="inverse">
                  {totalUnreadCount}
                </Text>
              </NewMessage>
            )}
          </Flex>
        </Flex>
      </Box>
    </Link>
  );
}

const Photo = styled.div<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 2px;
  width: 60px;
  height: 60px;

  ${({ $count }) =>
    $count === 1 &&
    `
      grid-template-columns: 1fr;
      grid-template-rows: 1fr;
    `}

  ${({ $count }) =>
    $count === 2 &&
    `
      & > :nth-child(1) {
        grid-column: 1;
        grid-row: 2;
      }

      & > :nth-child(2) {
        grid-column: 2;
        grid-row: 2;
      }
    `}
`;

const MemberPhoto = styled(ImageWrapper)`
  width: 100%;
  height: 100%;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const NewMessage = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: ${({ theme }) => theme.spacing.xl};
  height: ${({ theme }) => theme.spacing.xl};
  padding: ${({ theme }) => theme.spacing.xs};
  background-color: ${({ theme }) => theme.colors.background.error};
  border-radius: ${({ theme }) => theme.radius.md};
`;
