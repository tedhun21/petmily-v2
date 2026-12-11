import useSWRInfinite from 'swr/infinite';
import NavHeader from '@/components/headers/NavigationHeader';
import { fetcher } from '@/api';
import type { Review } from '@/types/review.type';
import PhotoReviewCard from './component/PhotoReviewCard';
import { useInView } from 'react-intersection-observer';
import Flex from '@/components/ui/Flex';
import { useEffect } from 'react';
import PhotoReviewCardSkeleton from './component/PhotoReviewCardSkeleton';
import Spinner from '@/components/Spinner';
import styled from '@emotion/styled';
import type { OffsetResponse } from '@/types/common.type';

const LIMIT = 20;

export default function ReviewsPage() {
  const { ref, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: OffsetResponse<Review>) => {
    if (previousPageData && previousPageData.results && previousPageData.results.length === 0) return null;

    return `/reviews?page=${pageIndex + 1}&limit=${LIMIT}&photo=true`;
  };

  const { data, setSize, isLoading, isValidating, error } = useSWRInfinite(getKey, fetcher);

  // 1. 빈 데이터 확인 (첫 페이지 통신 성공 후 결과가 0개일 때)
  const isEmpty = data && data.length > 0 && data[0]?.results?.length === 0;

  const lastPage = data?.[data.length - 1];
  const isEnd = lastPage?.pagination ? lastPage.pagination.page >= lastPage.pagination.totalPages : false;

  useEffect(() => {
    if (inView && !isEnd && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, isEnd, isValidating, setSize, error]);

  if (error) {
    return (
      <Flex $justify="center" $align="center">
        <span>데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</span>
      </Flex>
    );
  }

  if (isLoading) {
    return Array.from({ length: LIMIT }).map((_, i) => <PhotoReviewCardSkeleton key={i} />);
  }

  if (isEmpty) {
    return (
      <Flex $justify="center" $align="center">
        <span>No Photo Review</span>
      </Flex>
    );
  }
  return (
    <>
      <NavHeader />

      <ReviewContainer>
        {data?.map((page) =>
          page?.results?.map((review: Review) => <PhotoReviewCard key={review.id} review={review} />),
        )}

        {!isEnd && (
          <div ref={ref}>
            <Flex $justify="center" $align="center">
              <Spinner ref={ref} color="#279EFF" />
            </Flex>
          </div>
        )}
      </ReviewContainer>
    </>
  );
}

const ReviewContainer = styled.section`
  display: flex;
  flex-direction: column;
  gap: 60px;
`;
