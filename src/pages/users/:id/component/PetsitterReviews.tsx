import styled from '@emotion/styled';
import { fetcher } from '@/api';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { dateAgo } from '@/utils/date';
import type { Review } from '@/types/review.type';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import Text from '@/components/ui/atoms/Text/Text';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import type { OffsetResponse } from '@/types/common.type';
import { useEffect, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';
import useSWRInfinite from 'swr/infinite';
import Spinner from '@/components/Spinner';

const LIMIT = 6;

interface IProps {
  id?: string | null;
}

export default function PetsitterReviews({ id: petsitterUserId }: IProps) {
  const { ref, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: OffsetResponse<Review> | null) => {
    if (!petsitterUserId) return null;

    if (previousPageData && !previousPageData.results.length) return null;

    return `/reviews/petsitters/${petsitterUserId}?page=${pageIndex + 1}&limit=${LIMIT}`;
  };

  const { isLoading, data, setSize, isValidating, error } = useSWRInfinite(getKey, fetcher);

  const isEmpty = data?.[0]?.results?.length === 0;
  const lastPage = data?.[data.length - 1];
  const isEnd = lastPage?.pagination ? lastPage.pagination.page >= lastPage.pagination.totalPages : false;

  const reviews = useMemo(() => {
    return data ? data.flatMap((page) => page.results ?? []) : [];
  }, [data]);

  useEffect(() => {
    if (inView && !isEnd && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, isEnd, isValidating, error, setSize]);

  if (isLoading) {
    return (
      <Flex>
        <Spinner />
      </Flex>
    );
  }

  if (!isLoading && isEmpty) {
    return (
      <Flex>
        <Text>아직 등록된 리뷰가 없습니다.</Text>
      </Flex>
    );
  }

  return (
    <Box as="section" $w="100%">
      <Flex $dir="col">
        <Flex $align="center" $gap="sm">
          <Text $size="lg">리뷰</Text>
          {/* <span>{data?.pagination.total ?? 0} 개</span> */}
        </Flex>

        <Swiper slidesPerView={1.2} spaceBetween={8} css={{ width: '100%' }}>
          {reviews.map((review: Review) => (
            <SwiperSlide key={review.id}>
              <Box as="li" $p="lg" $br="md" $bg="default">
                <Flex $justify="between">
                  <div>
                    <Flex $align="center" $gap="sm">
                      <UserImageWrapper>
                        <ImageCentered src={review.reservation.clientUser?.photo ?? '/imgs/user-profile.webp'} />
                      </UserImageWrapper>
                      <span>{review.reservation.clientUser?.nickname}</span>
                    </Flex>
                    <Flex $align="center" $gap="xs">
                      {/* TODO */}
                      {/* <ReadOnlyRating size="12px" value={review.star} /> */}
                      <span>·</span>
                      <Text $size="xs">{dateAgo(review.createdAt)}</Text>
                    </Flex>
                    <p>{review.body}</p>
                  </div>

                  <div
                    style={{
                      width: '80px',
                      height: '80px',
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <ImageCentered src={review.photos?.[0]} alt="review_photos" />
                  </div>
                </Flex>
              </Box>
            </SwiperSlide>
          ))}

          {!isEnd && (
            <SwiperSlide>
              <div ref={ref}>
                <Spinner />
              </div>
            </SwiperSlide>
          )}
        </Swiper>
      </Flex>
    </Box>
  );
}

const UserImageWrapper = styled(ImageWrapper)`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.md};
`;
