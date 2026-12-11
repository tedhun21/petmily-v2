import { useEffect, useMemo, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { useSWRConfig } from 'swr';
import { Bell } from 'lucide-react';
import NotiItem from './NotiItem';
import Spinner from '@/components/Spinner';
import { useAuthSWRInfinite, useAuthSWRMutation } from '@/hooks/authSWR';
import { fetcher, patcher } from '@/api';
import type { NotificationRecipient } from '@/types/notification.type';
import { useInView } from 'react-intersection-observer';
import type { CursorResponse } from '@/types/common.type';
import Flex from '@/components/ui/Flex';
import { DropdownMenu } from '@/components/ui';
import Button from '@/components/ui/atoms/Button/Button';

const LIMIT = 10;

export default function NotificationDropdown() {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const { ref: moreLoadRef, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: CursorResponse<NotificationRecipient> | null) => {
    if (!open) return null;

    if (previousPageData && !previousPageData.results.length) return null;

    if (pageIndex === 0) return `/notifications?limit=${LIMIT}`;

    if (previousPageData && previousPageData.pagination?.nextCursor?.id) {
      const { nextCursor } = previousPageData.pagination;
      return `/notifications?cursorId=${nextCursor.id}&cursorDate=${nextCursor.createdAt}&limit=${LIMIT}`;
    }

    return null;
  };

  // 유저의 알림 가져오기
  const { isLoading, isValidating, data, setSize, error } = useAuthSWRInfinite<CursorResponse<NotificationRecipient>>(
    getKey,
    fetcher,
  );

  const notificationRecipients = useMemo<NotificationRecipient[]>(
    () => (data ? data.flatMap((page) => page.results) : []),
    [data],
  );

  const hasUnread = useMemo(() => {
    return notificationRecipients.some((notification) => !notification.isRead);
  }, [notificationRecipients]);

  const { trigger: markReadAll } = useAuthSWRMutation('/notifications/read', patcher);

  // const isEmpty = data?.[0]?.results?.length === 0;
  const isEnd = data && data[data.length - 1]?.results?.length < LIMIT;

  useEffect(() => {
    if (open && hasUnread) {
      markReadAll();
      mutate('/notifications/unread', { exists: false }, false);
    }
  }, [open, hasUnread, markReadAll]);

  useEffect(() => {
    if (inView && !isEnd && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, isEnd, isValidating, setSize, error]);

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="transparent" size="icon-lg">
          <Bell />
        </Button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content side="bottom" align="end">
          <Background>
            {isLoading || error ? (
              <Flex $justify="center" $align="center">
                <Spinner color="#279EFF" />
              </Flex>
            ) : (
              <ul ref={listRef}>
                <Flex $dir="col" $gap="xs">
                  {notificationRecipients.map((notificationRecipient: NotificationRecipient) => (
                    <NotiItem key={notificationRecipient.id} notificationRecipient={notificationRecipient} />
                  ))}

                  {!isEnd && (
                    <div ref={moreLoadRef}>
                      <Flex $justify="center" $align="center">
                        <Spinner color="#279EFF" />
                      </Flex>
                    </div>
                  )}
                </Flex>
              </ul>
            )}
          </Background>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const Background = styled.div`
  overflow-y: auto;
  min-width: 120px;
  max-height: 300px;
  padding: ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.md};
  background-color: ${({ theme }) => theme.colors.background.layer0};
  box-shadow: ${({ theme }) => theme.shadow.dp01};
  z-index: ${({ theme }) => theme.zIndex.dropdownMenu};

  /* 1. 스크롤바 전체 영역 설정 */
  &::-webkit-scrollbar {
    width: 14px; /* 여백을 위해 너비를 살짝 여유있게 잡습니다 */
    background: transparent;
  }

  /* 2. 스크롤바 배경(트랙) 완전 투명화 */
  &::-webkit-scrollbar-track {
    background: transparent;
  }

  /* 3. 기본 맥OS 스크롤 막대(thumb)와 99% 똑같이 복제 */
  &::-webkit-scrollbar-thumb {
    /* 맥 기본 느낌의 반투명 회색 */
    background-color: rgba(135, 135, 135, 0.4);

    /* 양끝을 둥글게 */
    border-radius: 9999px;

    /* 핵심 포인트: 막대 주변을 투명한 테두리로 감싸서 벽에서 떨어지게(여백) 만듭니다 */
    border: 4px solid rgba(0, 0, 0, 0);
    background-clip: padding-box;
  }

  /* 4. 마우스를 올렸을 때 살짝 진해지는 효과 */
  &::-webkit-scrollbar-thumb:hover {
    background-color: rgba(135, 135, 135, 0.6);
  }
`;
