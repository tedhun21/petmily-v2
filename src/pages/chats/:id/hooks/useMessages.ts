import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MessageStatus, type AckPayload, type ChatMessage, type Message, type PendingMessage } from '@/types/chat.type';
import { fetcher } from '@/api';
import type { CursorResponse } from '@/types/common.type';
import { SocketContext } from '@/contexts/SocketProvider';
import { useAuthSWRInfinite } from '@/hooks/authSWR';

interface UseMessagesParams {
  chatRoomId: number | undefined;
  otherUserIds?: string[];
}

export interface MessagePayload extends Pick<PendingMessage, 'tempId' | 'content' | 'status' | 'sender'> {}

export interface UseMessagesResult {
  messages: ChatMessage[];
  latestReceivedMessage: Message | null;
  clearLatestReceivedMessage: () => void;
  //
  sendMessage: (messagePayload: MessagePayload) => Promise<AckPayload | undefined>;
  deletePendingMessage: (tempId: string) => void;
  //
  setSize: (size: number | ((size: number) => number)) => Promise<CursorResponse<ChatMessage>[] | undefined>;
  isValidating: boolean;
  isCurrentBatchLoaded: boolean;
  hasNextPage: boolean;
}

const LIMIT = 50;

export default function useMessages({ chatRoomId, otherUserIds }: UseMessagesParams): UseMessagesResult {
  const { socket } = useContext(SocketContext);

  const getKey = (pageIndex: number, previousPageData: CursorResponse<ChatMessage> | null) => {
    if (pageIndex === 0) return `/chats/${chatRoomId}/messages?limit=${LIMIT}`;

    if (!previousPageData || !previousPageData.pagination?.hasNextPage) {
      return null;
    }

    const cursor = previousPageData.pagination.nextCursor;
    if (!cursor) return null;

    return `/chats/${chatRoomId}/messages?cursorId=${cursor.id}&cursorDate=${cursor.date}&limit=${LIMIT}`;
  };

  const { data, setSize, isValidating, mutate } = useAuthSWRInfinite<CursorResponse<ChatMessage>>(
    chatRoomId ? getKey : null,
    fetcher,
  );

  const [latestReceivedMessage, setLatestReceivedMessage] = useState<Message | null>(null);

  const [isCurrentBatchLoaded, setIsCurrentBatchLoaded] = useState(true);

  const messages = useMemo(() => data?.flatMap((pages) => pages.results) ?? [], [data]);

  const hasNextPage = !!data?.[data.length - 1]?.pagination?.hasNextPage;

  const clearLatestReceivedMessage = useCallback(() => setLatestReceivedMessage(null), []);

  const sendMessage = useCallback(
    (payload: MessagePayload): Promise<AckPayload | undefined> => {
      if (!socket) return Promise.resolve(undefined);

      const pendingMessage: PendingMessage = {
        tempId: payload.tempId,
        content: payload.content,
        status: payload.status,
        sender: payload.sender,
      };

      mutate(
        (pages) => {
          if (!pages || pages.length === 0) return pages;

          const [firstPage, ...restPages] = pages;
          return [{ ...firstPage, results: [pendingMessage, ...firstPage.results] }, ...restPages];
        },
        { revalidate: false },
      );

      return new Promise<AckPayload | undefined>((resolve) => {
        socket.emit(
          'chat:send:message',
          {
            chatRoomId,
            otherUserIds,
            tempId: pendingMessage.tempId,
            content: pendingMessage.content,
          },
          (res: AckPayload) => {
            const { tempId, message } = res.data;

            if (res.success && message) {
              mutate(
                (pages) => {
                  if (!pages || pages.length === 0) return pages;

                  const [firstPage, ...restPages] = pages;
                  const updatedResults = firstPage.results.map((msg) =>
                    'tempId' in msg && msg.tempId === tempId ? message : msg,
                  );

                  return [{ ...firstPage, results: updatedResults }, ...restPages];
                },
                { revalidate: false },
              );
            } else if (!res.success && !message) {
              mutate(
                (pages) => {
                  if (!pages || pages.length === 0) return pages;

                  const [firstPage, ...restPages] = pages;
                  const updatedResults = firstPage.results.map((msg) =>
                    'tempId' in msg && msg.tempId === tempId ? { ...msg, status: MessageStatus.FAILED } : msg,
                  );
                  return [{ ...firstPage, results: updatedResults }, ...restPages];
                },
                { revalidate: false },
              );
            }

            resolve(res);
          },
        );
      });
    },
    [socket, chatRoomId, otherUserIds],
  );

  const deletePendingMessage = useCallback((tempId: string) => {
    mutate((pages) => {
      if (!pages || pages.length === 0) return pages;
      const [firstPage, ...restPages] = pages;

      const filteredFirstPage = firstPage.results.filter((msg) => 'tempId' in msg && msg.tempId === tempId);
      return [{ ...firstPage, results: { ...filteredFirstPage } }, ...restPages];
    });
  }, []);

  // 채팅방 상대방의 새 메시지 수신 리스너
  useEffect(() => {
    if (!socket || !chatRoomId) return;

    const handleNewMessage = (message: Message) => {
      setLatestReceivedMessage(message);

      mutate((pages) => {
        if (!pages || pages.length === 0) return pages;

        const [firstPage, ...restPages] = pages;
        return [{ ...firstPage, results: [message, ...firstPage.results] }, ...restPages];
      });
    };

    socket.on('chat:room:message:new', handleNewMessage);

    return () => {
      socket.off('chat:room:message:new', handleNewMessage);
    };
  }, [socket, chatRoomId]);

  return {
    messages,
    latestReceivedMessage,
    clearLatestReceivedMessage,
    //
    sendMessage,
    deletePendingMessage,
    //
    setSize,
    isValidating,
    hasNextPage,
    isCurrentBatchLoaded,
  };
}
