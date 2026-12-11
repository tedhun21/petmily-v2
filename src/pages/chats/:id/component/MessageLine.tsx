import dayjs from 'dayjs';
import { useInView } from 'react-intersection-observer';
import styled from '@emotion/styled';
import { css } from '@emotion/react';
import { RotateCcw, X } from 'lucide-react';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { formatToLocaleAMPM } from '@/utils/date';
import Text from '@/components/ui/atoms/Text/Text';
import { MessageStatus, type ChatMessage, type Message, type PendingMessage } from '@/types/chat.type';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import Label from '@/components/ui/atoms/Badge/Badge';
import Button from '@/components/ui/atoms/Button/Button';
import { useChatRoomContext } from '../context/ChatProvider';
import {
  isPendingMessage,
  shouldShowDateDivider,
  shouldShowNickname,
  shouldShowSenderPhoto,
  shouldShowTime,
} from '@/utils/chat';

type MessageLineProps = {
  message: ChatMessage;
  isMine: boolean;
  previousMessage?: ChatMessage;
  nextMessage?: ChatMessage;
  unreadCount?: number;
  onRetry?: (message: PendingMessage) => void;
  onRemove?: (tempId: string) => void;
};

export default function MessageLine({
  message,
  isMine,
  previousMessage,
  nextMessage,
  unreadCount = 0,
  onRetry,
  onRemove,
}: MessageLineProps) {
  const { markMessageAsRead } = useChatRoomContext();

  const pendingMessage = isPendingMessage(message) ? message : undefined;
  const confirmed = isPendingMessage(message) ? undefined : message;

  const previousConfirmed = previousMessage && !isPendingMessage(previousMessage) ? previousMessage : undefined;
  const nextConfirmed = nextMessage && !isPendingMessage(nextMessage) ? nextMessage : undefined;

  const { ref } = useInView({
    triggerOnce: true,
    onChange: (inView) => {
      if (inView && confirmed) {
        markMessageAsRead(confirmed);
      }
    },
  });

  const showSenderPhoto = !!confirmed && !isMine && shouldShowSenderPhoto(confirmed, previousConfirmed);
  const showNickname = !!confirmed && !isMine && shouldShowNickname(confirmed, previousConfirmed);
  const showTime = !!confirmed && shouldShowTime(confirmed, previousConfirmed, nextConfirmed);
  const showDateDivider = !!confirmed && shouldShowDateDivider(confirmed, previousConfirmed);

  return (
    <li ref={ref}>
      {/* 날짜 구분선 */}
      {showDateDivider && confirmed && (
        <Box $p="lg">
          <Flex $justify="center" $align="center">
            <Label size="sm" color="secondary">
              {dayjs(confirmed.createdAt).format('MMMM D[일], YYYY')}
            </Label>
          </Flex>
        </Box>
      )}

      <Item $isMine={isMine}>
        {!isMine && showSenderPhoto ? (
          <SenderPhoto>
            <ImageCentered src={message.sender?.photo ? message.sender.photo : '/imgs/user-profile.webp'} />
          </SenderPhoto>
        ) : !isMine ? (
          <EmptySpace />
        ) : null}
        <Box $w="70%">
          <Flex $dir="col" $gap="xs">
            {showNickname && !isMine && <Text $size="sm">{message.sender?.nickname}</Text>}
            <MessageWrapper $isMine={isMine}>
              <Bubble $isMine={isMine}>
                <span>{message.content}</span>
              </Bubble>

              {showTime && confirmed && <Text $size="xs">{formatToLocaleAMPM((message as Message).createdAt)}</Text>}

              {/* 에러 상태인 경우 재전송/삭제 UI 표시 */}
              {pendingMessage?.status === MessageStatus.FAILED && (
                <Box $p="xs" $bg="default" $br="md">
                  <Flex>
                    <Button
                      type="button"
                      onClick={() => onRetry?.(pendingMessage)}
                      variant="transparent"
                      size="icon-sm"
                    >
                      <RotateCcw
                        css={(theme) => ({
                          color: theme.colors.text.accent,
                        })}
                      />
                    </Button>
                    <Button
                      type="button"
                      onClick={() => onRemove?.(pendingMessage.tempId)}
                      variant="transparent"
                      size="icon-sm"
                    >
                      <X
                        css={(theme) => ({
                          color: theme.colors.text.error,
                        })}
                      />
                    </Button>
                  </Flex>
                </Box>
              )}

              {/* 내 메시지이고 읽지 않은 사람이 있을 때 (sent 상태에서만 표시) */}
              {confirmed && unreadCount > 0 && (
                <Text $size="xs" $color="text.accent.default" $weight="bold">
                  {unreadCount}
                </Text>
              )}
            </MessageWrapper>
          </Flex>
        </Box>
      </Item>
    </li>
  );
}

const Item = styled.div<{ $isMine: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.space.sm};

  ${({ $isMine }) =>
    $isMine
      ? css`
          flex-direction: row-reverse;
          align-self: flex-end;
        `
      : css`
          flex-direction: row;
          align-self: flex-start;
        `}
`;

const SenderPhoto = styled(ImageWrapper)`
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const EmptySpace = styled.div`
  flex-shrink: 0;
  width: 52px;
`;

const MessageWrapper = styled.div<{ $isMine: boolean }>`
  display: flex;
  flex-grow: 1;
  flex-direction: ${({ $isMine }) => ($isMine ? 'row-reverse' : 'row')};
  align-items: flex-end;
  gap: ${({ theme }) => theme.space.sm};
`;

const Bubble = styled.div<{ $isMine: boolean }>`
  padding: ${({ theme }) => theme.space.md};
  background-color: ${({ theme, $isMine }) =>
    $isMine ? theme.colors.background.box.accent : theme.colors.background.box.default};
  border-radius: ${({ theme }) => theme.radius.md};
  position: relative;
  max-width: 100%;

  > span {
    color: ${({ theme, $isMine }) => ($isMine ? theme.colors.text.white : theme.colors.text.default)};
    word-wrap: break-word;
  }
`;
