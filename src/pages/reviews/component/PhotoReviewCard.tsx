import { useRef, useState, useLayoutEffect } from 'react';
import styled from '@emotion/styled';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { dateAgo } from '@/utils/date';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import type { Review } from '@/types/review.type';
import Text from '@/components/ui/atoms/Text/Text';
import Button from '@/components/ui/atoms/Button/Button';
import Flex from '@/components/ui/Flex';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface ReviewPhotoCardProps {
  review: Review;
}

const limitLines = 3;

export default function PhotoReviewCard({ review }: ReviewPhotoCardProps) {
  const [isTextOverflow, setIsTextOverflow] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  const {
    reservation: { clientUser, petsitterUser },
  } = review;

  const handleRestOpen = () => {
    setIsExpanded((prev) => !prev);
  };

  useLayoutEffect(() => {
    if (textRef.current) {
      const { scrollHeight, clientHeight } = textRef.current;

      const hasOverflow = scrollHeight > clientHeight;
      if (isTextOverflow !== hasOverflow) {
        setIsTextOverflow(hasOverflow);
      }
    }
  }, [review.body, isTextOverflow]);

  return (
    <article>
      <Flex $dir="col" $gap="lg">
        {/* 이미지 캐러셀 */}
        <Swiper
          pagination={{
            dynamicBullets: true,
          }}
          modules={[Pagination]}
          style={{ width: '100%' }}
        >
          {review?.photos &&
            review.photos.map((photo: string, index: number) => (
              <SwiperSlide key={index}>
                <ImageWrapper
                  css={{
                    aspectRatio: '4/5',
                  }}
                >
                  <ImageCentered src={`${photo}`} alt={`review_photo_${index}`} />
                </ImageWrapper>
              </SwiperSlide>
            ))}
        </Swiper>

        <Flex $dir="col" $justify="between" $gap="xs">
          <Flex $align="center">
            <Flex $align="center" $gap="xs">
              <Text $size="base">{clientUser?.nickname.slice(0, 2) + '*****'}</Text>
              {/* TODO */}
              {/* <ProgressIcon value={}/> */}
            </Flex>
          </Flex>
          <div>
            <ReviewText ref={textRef} limitLines={limitLines} isExpanded={isExpanded}>
              {review?.body}
            </ReviewText>
            {isTextOverflow && (
              <Button type="button" onClick={handleRestOpen} variant="transparent" size="sm">
                {isExpanded ? '접기' : '더보기'}
              </Button>
            )}
          </div>
          <Text $size="xs">{dateAgo(review.createdAt)}</Text>
        </Flex>

        {/* 펫시터 카드 */}
        <PetsitterContainer>
          <Flex $align="center" $gap="sm">
            <PetsitterImage>
              <ImageCentered src={petsitterUser?.photo ?? '/imgs/user-profile.webp'} alt="petsitter_photo" />
            </PetsitterImage>
            <span>{petsitterUser?.nickname} 펫시터님</span>
          </Flex>

          <Link to={`/users/${petsitterUser?.id}`}>
            <ChevronRight />
          </Link>
        </PetsitterContainer>
      </Flex>
    </article>
  );
}

const ReviewText = styled.p<{ limitLines: number; isExpanded: boolean }>`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;

  /** 줄 수 제한 */
  -webkit-line-clamp: ${({ isExpanded }) => (isExpanded ? 'none' : 3)};

  white-space: pre-wrap;
  word-wrap: break-word;
  ${({ theme }) => theme.typography.scale.base};
`;

const PetsitterContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.md};
  gap: ${({ theme }) => theme.spacing.sm};
`;

const PetsitterImage = styled(ImageWrapper)`
  width: 40px;
  height: 40px;
  border: 2px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.md};
`;
