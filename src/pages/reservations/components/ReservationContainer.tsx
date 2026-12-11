import { useEffect } from 'react';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { useAuthSWRInfinite } from '@/hooks/authSWR';
import { useInView } from 'react-intersection-observer';
import Spinner from '@/components/Spinner';
import type { RootState } from '@/store';
import { fetcher } from '@/api';
import type { Reservation } from '@/types/reservation.type';
import type { OffsetResponse } from '@/types/common.type';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import CareCardSkeleton from './CareCardSkeleton';
import ReservationCard from './ReservationCard';

const LIMIT = 10;

export default function ReservationContainer() {
  const { ref, inView } = useInView();

  const { status, month } = useSelector((state: RootState) => state.careFilter);

  const getKey = (pageIndex: number, previousPageData: OffsetResponse<Reservation> | null) => {
    if (previousPageData && (!previousPageData.results || previousPageData.results.length === 0)) return null;

    const startDateTime = dayjs(month).startOf('month').toISOString();
    const endDateTime = dayjs(month).endOf('month').toISOString();

    const params = new URLSearchParams({
      status,
      page: String(pageIndex + 1),
      limit: String(LIMIT),
      startDateTime,
      endDateTime,
    });

    return `/reservations?${params.toString()}`;
  };

  const { isLoading, data, setSize, isValidating, error } = useAuthSWRInfinite(
    status && month ? getKey : null,
    fetcher,
  );

  const isEmpty = data ? !data[0]?.results || data[0].results.length === 0 : false;
  const lastPage = data?.[data.length - 1];
  const isEnd =
    isEmpty ||
    (lastPage?.pagination
      ? lastPage.pagination.page >= lastPage.pagination.totalPages
      : !lastPage?.results || lastPage.results.length === 0) ||
    false;

  useEffect(() => {
    if (inView && !isEnd && !isEmpty && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, setSize, isEnd, isEmpty, isValidating, error]);

  if (isLoading) {
    return Array.from({ length: LIMIT }).map((_, index) => <CareCardSkeleton key={index} />);
  }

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
        <span>No Reservation</span>
      </Flex>
    );
  }

  return (
    <Box $p="md">
      <Flex $dir="col" $gap="lg">
        {data &&
          data?.map((page) =>
            page?.results?.map((reservation: Reservation) => (
              <ReservationCard key={reservation.id} reservation={reservation} />
            )),
          )}

        {!isEnd && (
          <div ref={ref}>
            <Flex $justify="center" $align="center">
              <Spinner color="#279EFF" />
            </Flex>
          </div>
        )}
      </Flex>
    </Box>
  );
}
