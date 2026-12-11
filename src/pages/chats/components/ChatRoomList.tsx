import { useEffect, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';
import ChatRoomItem from './ChatRoomItem';
import Spinner from '@/components/Spinner';
import Flex from '@/components/ui/Flex';
import { fetcher } from '@/api';
import type { ChatRoom } from '@/types/chat.type';
import { useAuthSWRInfinite } from '@/hooks/authSWR';
import type { CursorResponse } from '@/types/common.type';

const LIMIT = 10;

export const getChatRoomKey = (pageIndex: number, previousPageData: CursorResponse<ChatRoom> | null): string | null => {
  // 1. 마지막 페이지인지 확인 (results가 비어 있으면 종료)
  if (previousPageData && previousPageData.results?.length === 0) return null;

  // 2. 첫 페이지 요청
  if (pageIndex === 0) return `/chats?limit=${LIMIT}`;

  // 3. 이전 페이지에 nextCursor가 존재하고, 정상적인 id/updatedAt를 가지고 있으면 다음 페이지 요청
  if (
    previousPageData &&
    previousPageData.pagination?.nextCursor?.id &&
    previousPageData.pagination?.nextCursor?.date
  ) {
    const { id, date } = previousPageData.pagination.nextCursor;
    return `/chats?cursorId=${id}&cursorDate=${date}&limit=${LIMIT}`;
  }

  // 4. 그 외의 경우(다음 페이지가 없거나 cursor 정보가 손상됐을 때) null 반환
  return null;
};

export default function ChatRoomList() {
  const { ref, inView } = useInView();

  const { data, isLoading, isValidating, setSize, error } = useAuthSWRInfinite<CursorResponse<ChatRoom>>(
    getChatRoomKey,
    fetcher,
  );

  const chatRooms = useMemo(() => data?.flatMap((page) => page.results) ?? [], [data]);
  const lastPage = data?.[data.length - 1];
  const isEnd = !lastPage?.pagination?.nextCursor;

  useEffect(() => {
    if (inView && !isEnd && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, isEnd, isValidating, setSize, error]);

  // TODO: skeleton
  if (isLoading) {
    return (
      <Flex $justify="center" $align="center">
        <Spinner color="#279EFF" />
      </Flex>
    );
  }

  if (error) {
    return (
      <Flex $justify="center" $align="center">
        <span>데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</span>
      </Flex>
    );
  }

  return (
    <>
      <ul>
        {chatRooms.length > 0 ? (
          chatRooms.map((chatRoom) => (
            <li key={chatRoom.id}>
              <ChatRoomItem chatRoom={chatRoom} />
            </li>
          ))
        ) : (
          <li>채팅방이 없습니다.</li>
        )}
      </ul>

      {!isEnd && (
        <div ref={ref}>
          <Flex $justify="center" $align="center">
            <Spinner color="#279EFF" />
          </Flex>
        </div>
      )}
    </>
  );
}
