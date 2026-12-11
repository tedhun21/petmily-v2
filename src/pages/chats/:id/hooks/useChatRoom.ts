import { useCallback, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { fetcher } from '@/api';
import { useAuthSWR } from '@/hooks/authSWR';
import type { ChatMember, ChatReadUpdatePayload, ChatRoom, Message } from '@/types/chat.type';
import { SocketContext } from '@/contexts/SocketProvider';
import { useDebounce } from '@/hooks/useDebounce';

interface UseChatRoomParams {
  chatRoomId: number | undefined;
  otherUserIds?: string[];
}

export interface UseChatRoomReturn {
  chatRoom?: ChatRoom | null;
  meMember?: ChatMember | null;
  otherMembers?: ChatMember[] | null;
  markMessageAsRead: (message: Message) => void;
}

// ChatRoom 관리
export default function useChatRoom({ chatRoomId, otherUserIds }: UseChatRoomParams) {
  const navigate = useNavigate();
  const { socket } = useContext(SocketContext);

  const lastMarkedMessageRef = useRef<{ id: number; createdAt: string } | null>(null);

  const chatRoomKey = chatRoomId
    ? `/chats/${chatRoomId}`
    : otherUserIds?.length
      ? `/chats/get-or-create?${otherUserIds.map((id) => `otherUserIds=${encodeURIComponent(id)}`).join('&')}`
      : null;

  const { data: chatRoom, mutate } = useAuthSWR<ChatRoom>(chatRoomKey, fetcher, {
    shouldRetryOnError: false,
    keepPreviousData: true,
  });

  const meMember = chatRoom?.chatMembers?.meMember;
  const otherMembers = chatRoom?.chatMembers?.otherMembers;

  const emitReadStatus = useCallback(
    (message: Pick<Message, 'id' | 'createdAt'>) => {
      if (!chatRoomId || !socket) return;

      const payload = {
        chatRoomId,
        lastReadMessageId: message.id,
        lastReadMessageCreatedAt: message.createdAt,
      };

      socket.emit('chat:room:read', payload);
    },
    [socket, chatRoomId],
  );

  const { debouncedCallback: debouncedEmitReadStatus } = useDebounce(emitReadStatus, 100);

  const markMessageAsRead = useCallback(
    (message: Message) => {
      const lastMarked = lastMarkedMessageRef.current;

      // 들어온게 ref에 기록된거보다 이전이면
      if (lastMarked && !dayjs(message.createdAt).isAfter(dayjs(lastMarked.createdAt))) {
        return;
      }

      lastMarkedMessageRef.current = { id: message.id, createdAt: message.createdAt };

      // 메시지가 실제로 최신일 경우에만 debounced 호출
      debouncedEmitReadStatus(message);
    },
    [debouncedEmitReadStatus],
  );

  useEffect(() => {
    if (chatRoom?.id) {
      navigate(`/chats/${chatRoom.id}`, { replace: true });
    }
  }, [chatRoom?.id, navigate]);

  // socket chatRoom 입장/퇴장
  useEffect(() => {
    if (!socket || !chatRoomId) return;

    const joinRoom = () => {
      socket.emit('chat:room:join', { chatRoomId });
    };

    if (socket.connected) {
      joinRoom();
    } else {
      socket.once('connect', joinRoom);
    }

    return () => {
      socket.off('connect', joinRoom);

      if (socket.connected) {
        socket.emit('chat:room:leave', { chatRoomId });
      }
    };
  }, [socket, chatRoomId]);

  // 읽음 상태 수신
  useEffect(() => {
    if (!socket || !chatRoomId) return;

    const updateMemberRead = (payload: ChatReadUpdatePayload) => {
      const { readBy, lastReadMessageId, lastReadMessageCreatedAt } = payload;

      mutate(
        (prev) => {
          if (!prev) return prev;

          const lastReadMessage = {
            id: lastReadMessageId,
            createdAt: lastReadMessageCreatedAt,
          };

          return {
            ...prev,
            chatMembers: {
              ...prev.chatMembers,
              otherMembers: prev.chatMembers.otherMembers.map((member) =>
                member.user.id === readBy ? { ...member, lastReadMessage } : member,
              ),
            },
          };
        },
        { revalidate: false },
      );
    };

    socket.on('chat:room:read:update', updateMemberRead);

    return () => {
      socket.off('chat:room:read:update', updateMemberRead);
    };
  }, [socket, chatRoomId]);

  return { chatRoom, meMember, otherMembers, markMessageAsRead };
}
