import { useEffect } from 'react';

import styled from '@emotion/styled';
import { useInView } from 'react-intersection-observer';
import { useAuthSWRInfinite } from '@/hooks/authSWR';

import { fetcher } from '@/api';
import Spinner from '@/components/Spinner';
import Flex from '@/components/ui/Flex';

const LIMIT = 10;

// TODO
export default function MySchedule() {
  const { ref, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && !previousPageData.results.length) return null;
    return `/reservations?page=${pageIndex + 1}&limit=${LIMIT}`;
  };

  const { data, size, setSize, isLoading, isValidating, error } = useAuthSWRInfinite(getKey, fetcher);

  const isEmpty = data?.[0]?.length === 0;

  const lastPage = data?.[data.length - 1];
  const isEnd = lastPage?.pagination ? lastPage.pagination.page >= lastPage.pagination.totalPages : false;

  useEffect(() => {
    if (inView && !isEnd && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, setSize, isEnd, isValidating, error]);

  if (error) {
    return (
      <Flex $justify="center" $align="center">
        <span>데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</span>
      </Flex>
    );
  }

  if (isEmpty) {
    return (
      <Flex $justify="center" $align="center">
        <span>No Schedule</span>
      </Flex>
    );
  }

  return (
    <ScheduleList>
      {data &&
        data[0]?.results.length > 0 &&
        data?.map((page) => page?.results.map((schedule: any) => <div key={schedule.id}>{schedule.id}</div>))}

      {!isEnd && (
        <div ref={ref}>
          <Flex $justify="center" $align="center">
            <Spinner color="#279EFF" />
          </Flex>
        </div>
      )}
    </ScheduleList>
  );
}

const ScheduleList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};
`;
