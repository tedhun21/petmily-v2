import { useEffect, useRef, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import styled from '@emotion/styled';
import dayjs from 'dayjs';
import type { ChatMember, ChatMessage, Message } from '@/types/chat.type';
import MessageLine from './MessageLine';
import Button from '@/components/ui/atoms/Button/Button';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import Text from '@/components/ui/atoms/Text/Text';
import { useChatMessagesContext, useChatRoomContext } from '../context/ChatProvider';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { ChevronDown } from 'lucide-react';
import { isPendingMessage } from '@/utils/chat';

/**
 * 메시지가 기준(마지막 읽은 메시지)보다 최신인지 확인
 */
const isUnread = (message: Message, lastReadMessage: ChatMember['lastReadMessage']) => {
  if (lastReadMessage === null) return true;

  return dayjs(message.createdAt).isAfter(dayjs(lastReadMessage.createdAt));
};

export default function MessageList() {
  const listRef = useRef<HTMLUListElement>(null);
  const { ref: topRef, inView: isTopInView } = useInView({ root: listRef.current, rootMargin: '300px 0px 0px 0px' });
  const { ref: bottomRef, inView: isBottomInView } = useInView({ root: listRef.current, threshold: 1 });
  const { ref: nearBottomRef, inView: isNearBottomInView } = useInView({
    root: listRef.current,
    rootMargin: '100px 0px 0px 0px',
    initialInView: true,
  });

  const setBottomRefs = useCallback(
    (node: HTMLDivElement) => {
      bottomRef(node);
      nearBottomRef(node);
    },
    [bottomRef, nearBottomRef],
  );

  const { meMember, otherMembers } = useChatRoomContext();
  const {
    messages,
    isValidating,
    setSize,
    isCurrentBatchLoaded,
    hasNextPage,
    sendMessage,
    deletePendingMessage,
    latestReceivedMessage,
    clearLatestReceivedMessage,
  } = useChatMessagesContext();

  const shouldShowNewMessage = !isNearBottomInView && latestReceivedMessage;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'auto', mode: 'reverse' | 'normal' = 'normal') => {
    if (listRef.current) {
      listRef.current.scrollTo({
        top: mode === 'reverse' ? 0 : listRef.current.scrollHeight,
        behavior,
      });
    }
  }, []);

  // 하단에 도착했을 때
  useEffect(() => {
    if (isBottomInView) {
      clearLatestReceivedMessage();
    }
  }, [isBottomInView, clearLatestReceivedMessage]);

  // 상단 무한 스크롤 로직
  useEffect(() => {
    if (isTopInView && !isValidating && hasNextPage && isCurrentBatchLoaded) {
      setSize((prev) => prev + 1);
    }
  }, [isTopInView, isValidating, hasNextPage, isCurrentBatchLoaded, setSize]);

  return (
    <Container>
      <List ref={listRef}>
        {/* 하단 감시자 */}
        <div ref={setBottomRefs} />

        {messages.map((message: ChatMessage, index: number) => {
          const previousMessage = messages[index + 1];
          const nextMessage = messages[index - 1];

          const pending = isPendingMessage(message);
          const isMine = message.sender.id === meMember?.user.id;

          const unreadCount = !pending
            ? otherMembers?.filter((member) => isUnread(message, member.lastReadMessage)).length
            : 0;

          const key = pending ? message.tempId : message.id;

          return (
            <MessageLine
              key={key}
              message={message}
              isMine={isMine}
              previousMessage={previousMessage}
              nextMessage={nextMessage}
              unreadCount={unreadCount}
              onRetry={sendMessage}
              onRemove={deletePendingMessage}
            />
          );
        })}

        {/* 상단 감시자 */}
        {!isValidating && hasNextPage && <div ref={topRef} />}
      </List>

      {!isNearBottomInView &&
        (shouldShowNewMessage ? (
          <Floating>
            <div css={{ padding: '8px' }}>
              <button type="button" onClick={() => scrollToBottom('smooth', 'reverse')} css={{ width: '100%' }}>
                <Box $w="100%" $px="md" $py="sm" $bg="default" $br="lg">
                  <Flex $justify="between" $align="center">
                    <Flex $align="center" $gap="lg">
                      <SenderPhoto>
                        <ImageCentered src={latestReceivedMessage?.sender?.photo ?? '/imgs/user-profile.webp'} />
                      </SenderPhoto>
                      <Text $size="base">{latestReceivedMessage?.sender.nickname}</Text>
                      <Text $size="lg" $weight="bold" css={{ textAlign: 'start' }}>
                        {latestReceivedMessage?.content}
                      </Text>
                    </Flex>

                    <ChevronDown />
                  </Flex>
                </Box>
              </button>
            </div>
          </Floating>
        ) : (
          <Floating>
            <Box $pb="sm" $w="100%">
              <Flex $justify="center" $align="center">
                <Button
                  type="button"
                  onClick={() => scrollToBottom('smooth', 'reverse')}
                  variant="secondary"
                  size="icon-lg"
                  rounded="full"
                >
                  <ChevronDown />
                </Button>
              </Flex>
            </Box>
          </Floating>
        ))}
    </Container>
  );
}

const Container = styled.div`
  position: relative;
  flex: 1;
  height: 100%;
  overflow: hidden;
`;

// column-reverse, 스크롤 설정을 같이해야 스크롤이 밑에서 시작
const List = styled.ul`
  display: flex;
  flex-direction: column-reverse;
  overflow-y: auto;
  height: 100%;
  padding: 8px 16px;
  gap: ${({ theme }) => theme.space.sm};
`;

const SenderPhoto = styled(ImageWrapper)`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radius};
`;

const Floating = styled.div`
  position: absolute;
  bottom: 0;
  width: 100%;
`;
