import { useRef, useEffect, useCallback, useState, type KeyboardEvent } from 'react';
import { useForm } from 'react-hook-form';
import styled from '@emotion/styled';
import { ArrowUp } from 'lucide-react';
import { useChatMessagesContext, useChatRoomContext } from '../context/ChatProvider';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import Button from '@/components/ui/atoms/Button/Button';
import type { MessagePayload } from '../hooks/useMessages';
import { MessageStatus } from '@/types/chat.type';

export default function MessageInput() {
  const { register, setValue, handleSubmit, watch } = useForm<{ message: string }>();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const { meMember } = useChatRoomContext();
  const { sendMessage } = useChatMessagesContext();
  const [isSending, setIsSending] = useState(false);

  const { ref: rhfRef, ...rest } = register('message');

  const message = watch('message');

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (formRef.current && e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      formRef.current.requestSubmit();
    }
  }, []);

  const onSubmit = async (data: { message: string }) => {
    if (isSending) return;

    const trimmed = data.message.trim();
    if (trimmed.length === 0) return;

    const sender = meMember?.user;
    if (!sender) return;

    const messagePayload: MessagePayload = {
      tempId: crypto.randomUUID(),
      content: trimmed,
      status: MessageStatus.SENDING,
      sender,
    };

    setValue('message', '');

    try {
      setIsSending(true);
      await sendMessage(messagePayload);
    } finally {
      setIsSending(false);
    }
  };

  // 높이를 조절하는 로직
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // 높이를 초기화
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; // scrollHeight를 바탕으로 높이 재설정
    }
  }, [message]);

  return (
    <footer>
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)}>
        <Box $p="md" $bg="default">
          <Flex $align="end" $gap="sm">
            <TextArea
              rows={1}
              placeholder="메시지 보내기"
              {...rest}
              ref={(e) => {
                rhfRef(e);
                textareaRef.current = e;
              }}
              onKeyDown={handleKeyDown}
            />

            <Button type="submit" variant="accent" size="icon-lg" rounded="full" disabled={isSending}>
              <ArrowUp />
            </Button>
          </Flex>
        </Box>
      </form>
    </footer>
  );
}

const TextArea = styled.textarea`
  width: 100%;
  resize: none;
  color: inherit;
  outline: none;
  background-color: ${({ theme }) => theme.colors.background.surface};
  border: 2px solid ${({ theme }) => theme.colors.border.input.default};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  ${({ theme }) => theme.typography.scale.lg};

  /* 높이 조절을 위한 필수 스타일 */
  box-sizing: border-box;
  overflow-y: hidden;

  &::-webkit-scrollbar {
    display: none;
  }
  scrollbar-width: none; /* Firefox */
`;
