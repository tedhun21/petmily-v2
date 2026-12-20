import { useEffect } from 'react';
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
import { useInView } from 'react-intersection-observer';
import useSWRInfinite from 'swr/infinite';
import Spinner from '@/components/Spinner';
import ProgressIcon from '@/components/ProgressIcon';
import { Star } from 'lucide-react';
import { css } from '@emotion/react';

const LIMIT = 6;

interface IProps {
  id?: string | null;
}

// TODO: skeleton
export default function PetsitterReviews({ id: petsitterUserId }: IProps) {
  const { ref, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: OffsetResponse<Review> | null) => {
    if (!petsitterUserId) return null;

    if (previousPageData && !previousPageData.results.length) return null;

    return `/reviews?petsitterId=${petsitterUserId}&page=${pageIndex + 1}&limit=${LIMIT}`;
  };

  const { isLoading, data, setSize, isValidating, error } = useSWRInfinite(getKey, fetcher);

  const isEmpty = data?.[0]?.results?.length === 0;
  const lastPage = data?.[data.length - 1];
  const isEnd = lastPage?.pagination ? lastPage.pagination.page >= lastPage.pagination.totalPages : false;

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

  console.log('data', data);

  return (
    <Box $w="100%">
      <Flex $dir="col">
        <Flex $align="center" $gap="sm">
          <Text $size="lg">리뷰</Text>
          <span>{data?.[0].pagination?.total ?? 0} 개</span>
        </Flex>

        <Swiper slidesPerView={1.2} spaceBetween={8} css={{ width: '100%' }}>
          {data &&
            data.map((page) =>
              page.results.map((review: Review) => (
                <SwiperSlide key={review.id}>
                  <ReviewCard review={review} />
                </SwiperSlide>
              )),
            )}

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

const ReviewImageWrapper = styled(ImageWrapper)`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const UserImageWrapper = styled(ImageWrapper)`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

function ReviewCard({ review }: { review: Review }) {
  return (
    <Box
      $p="lg"
      $br="md"
      $bg="default"
      $shadow="md"
      css={(theme) => css`
        border: 1px solid ${theme.colors.border.default};
      `}
    >
      <Flex $justify="between">
        <div>
          <Flex $align="center" $gap="sm">
            <UserImageWrapper>
              <ImageCentered src={review.reservation.clientUser?.photo ?? '/imgs/user-profile.webp'} />
            </UserImageWrapper>
            <Flex $dir="col" $justify="between">
              <span>{review.reservation.clientUser?.nickname}</span>
              <Text $size="xs" $color="secondary">
                {review.reservation.pets.map((pet) => pet.breed).join(' · ')}
              </Text>
            </Flex>
          </Flex>
          <Flex $align="center" $gap="xs">
            <ProgressIcon
              value={review?.star ?? 0}
              max={5}
              emptyIcon={Star}
              filledIcon={
                <Star
                  fill="currentColor"
                  css={(theme) => css`
                    color: ${theme.colors.background.accent};
                  `}
                />
              }
              readOnly
            />

            <Text $size="xs">{dateAgo(review.createdAt)}</Text>
          </Flex>
          <p>{review.body}</p>
        </div>

        <ReviewImageWrapper>
          <ImageCentered src={review.photos?.[0]} alt="review_photos" />
        </ReviewImageWrapper>
      </Flex>
    </Box>
  );
}
