import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { io, type Socket } from 'socket.io-client';
import { useSWRConfig } from 'swr';
import { unstable_serialize } from 'swr/infinite';
import type { RootState } from '@/store';
import { SOCKET_URL } from '@/config';
import { AuthContext } from './AuthProvider';
import type { ChatRoom } from '@/types/chat.type';
import { getChatRoomKey } from '@/pages/chats/components/ChatRoomList';

interface SocketContextProps {
  socket: Socket | null;
}

interface UnreadMessagePayload {
  chatRoomId: number;
  message: {
    id: number;
    content: string;
    createdAt: string;
  };
}

interface ChatRoomPage {
  results: ChatRoom[];
}

type ChatRoomPages = ChatRoomPage[];

export const SocketContext = createContext<SocketContextProps>({
  socket: null,
});

// 최신 메시지인지 확인
const isNewerMessage = (
  current: UnreadMessagePayload['message'] | null | undefined,
  incoming: UnreadMessagePayload['message'],
) => {
  if (!current) return true;

  const currentTime = new Date(current.createdAt).getTime();
  const incomingTime = new Date(incoming.createdAt).getTime();

  if (incomingTime !== currentTime) {
    return incomingTime > currentTime;
  }

  return incoming.id > current.id;
};

// 채팅방을 첫 페이지 맨 앞으로 이동
const moveRoomToFirst = (pages: ChatRoomPages, targetRoom: ChatRoom): ChatRoomPages => {
  const pageSizes = pages.map((page) => page.results.length);

  const rooms = pages.flatMap((page) => page.results);

  const filteredRooms = rooms.filter((room) => room.id !== targetRoom.id);

  filteredRooms.unshift(targetRoom);

  let offset = 0;

  return pages.map((page, index) => {
    const results = filteredRooms.slice(offset, offset + pageSizes[index]);

    offset += pageSizes[index];

    return {
      ...page,
      results,
    };
  });
};

export default function SocketProvider({ children }: { children: ReactNode }) {
  const { mutate } = useSWRConfig();

  const [socket, setSocket] = useState<Socket | null>(null);

  const { accessToken } = useSelector((state: RootState) => state.auth);

  const { refreshToken } = useContext(AuthContext);

  useEffect(() => {
    if (!accessToken) {
      setSocket(null);
      return;
    }

    const newSocket = io(SOCKET_URL, {
      auth: { access_token: accessToken },
      reconnection: true,
      autoConnect: false,
    });

    let isRefreshing = false;

    const handleUnreadMessage = async ({ chatRoomId, message }: UnreadMessagePayload) => {
      if (!chatRoomId || !message?.id) return;

      // 1. Unread count 갱신
      mutate<Record<number, number>>(
        '/chats/unread-count',
        (prev = {}) => ({
          ...prev,
          [chatRoomId]: (prev[chatRoomId] ?? 0) + 1,
        }),
        { revalidate: false },
      );

      const chatRoomKey = unstable_serialize(getChatRoomKey);

      // 2. 기존 채팅방 캐시 확인 및 갱신
      let roomFound = false;

      await mutate<ChatRoomPages>(
        chatRoomKey,
        (prev) => {
          if (!prev?.length) return prev;

          const targetRoom = prev.flatMap((page) => page.results).find((room) => room.id === chatRoomId);

          if (!targetRoom) return prev;

          roomFound = true;

          // 기존 메시지보다 최신인 경우에만 갱신
          const lastMessage = isNewerMessage(targetRoom.lastMessage, message) ? message : targetRoom.lastMessage;

          return moveRoomToFirst(prev, {
            ...targetRoom,
            lastMessage,
          });
        },
        { revalidate: false },
      );

      // 3. 캐시에 없는 방인 경우: 서버의 최신 1페이지만 revalidate
      if (!roomFound) {
        await mutate(chatRoomKey);
      }
    };

    // Socket 연결
    newSocket.on('connect', () => {
      console.log('✅ Socket connected');

      newSocket.emit('chat:user:join');
      newSocket.emit('noti:user:join');
    });

    newSocket.on('chat:user:message:new', handleUnreadMessage);

    newSocket.on('noti:user:newNoti', (newNotification) => {
      // TODO: 알림 캐시 갱신
    });

    newSocket.on('auth:expired', async () => {
      if (isRefreshing) return;

      isRefreshing = true;

      try {
        console.log('⚠️ Token expired, refreshing...');

        const newToken = await refreshToken();

        if (newToken) {
          newSocket.auth = {
            access_token: newToken,
          };

          newSocket.connect();
        }
      } catch (error) {
        console.error('Failed to refresh token:', error);
      } finally {
        isRefreshing = false;
      }
    });

    newSocket.connect();
    setSocket(newSocket);

    return () => {
      console.log('🧹 Cleaning up old socket...');

      newSocket.off();
      newSocket.disconnect();

      setSocket((current) => (current === newSocket ? null : current));
    };
  }, [accessToken, mutate, refreshToken]);

  return <SocketContext.Provider value={{ socket }}>{children}</SocketContext.Provider>;
}
