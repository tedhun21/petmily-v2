import { createContext, useContext, useMemo, type ReactNode } from 'react';
import useChatRoom, { type UseChatRoomReturn } from '../hooks/useChatRoom';
import useMessages, { type UseMessagesResult } from '../hooks/useMessages';

// --- Contexts and Types ---

export interface ChatRoomContextProps extends UseChatRoomReturn {}
export const ChatRoomContext = createContext<ChatRoomContextProps | null>(null);

interface ChatMessagesContextProps extends UseMessagesResult {}
export const ChatMessagesContext = createContext<ChatMessagesContextProps | null>(null);

// --- Provider Component ---

interface ChatProviderProps {
  children: ReactNode;
  chatRoomId?: number;
  otherUserIds?: string[];
}

export default function ChatProvider({ children, chatRoomId, otherUserIds }: ChatProviderProps) {
  const { chatRoom, meMember, otherMembers, markMessageAsRead } = useChatRoom({
    chatRoomId,
    otherUserIds,
  });

  const {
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
  } = useMessages({
    chatRoomId: chatRoom?.id,
    otherUserIds,
  });

  // --- Memoized Context Values ---
  const roomValue = useMemo(
    () => ({
      chatRoom,
      meMember,
      otherMembers,
      markMessageAsRead,
    }),
    [chatRoom, meMember, otherMembers, markMessageAsRead],
  );

  const messagesValue = useMemo(
    () => ({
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
    }),
    [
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
    ],
  );

  return (
    <ChatRoomContext.Provider value={roomValue}>
      <ChatMessagesContext.Provider value={messagesValue}>{children}</ChatMessagesContext.Provider>
    </ChatRoomContext.Provider>
  );
}

// --- Helper Hooks ---
export const useChatRoomContext = () => {
  const context = useContext(ChatRoomContext);
  if (!context) throw new Error('useChatRoomContext must be used within a ChatProvider');
  return context;
};

export const useChatMessagesContext = () => {
  const context = useContext(ChatMessagesContext);
  if (!context) throw new Error('useChatMessagesContext must be used within a ChatProvider');
  return context;
};
