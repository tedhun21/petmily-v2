import styled from '@emotion/styled';
import { dateAgo } from '@/utils/date';
import Text from '@/components/ui/atoms/Text/Text';
import type { Review } from '@/types/review.type';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { Star } from 'lucide-react';
import { css } from '@emotion/react';

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const {
    reservation: { clientUser },
    body,
    star,
  } = review;

  return (
    <Box
      $p="lg"
      $bg="default"
      $br="lg"
      $shadow="lg"
      css={(theme) => css`
        border: 1px solid ${theme.colors.border.default};
      `}
    >
      <Flex $dir="col" $gap="md">
        <Flex $dir="row" $justify="between" $align="start">
          <Flex $align="center" $gap="xs">
            <ClientImage>
              <ImageCentered src={clientUser?.photo ?? '/imgs/user-profile.webp'} alt="client_photo" />
            </ClientImage>
            <Text $size="sm">{clientUser?.nickname.slice(0, 2) + '*****'}</Text>
          </Flex>
          <Flex $align="center" $gap="xs">
            <Star
              size={20}
              fill="currentColor"
              css={(theme) => css`
                color: ${theme.colors.background.accent};
              `}
            />
            <span>{star}</span>
          </Flex>
        </Flex>
        <Flex $dir="col" $gap="2xl">
          <ReviewText>{body}</ReviewText>
          <div style={{ textAlign: 'right' }}>
            <Text $size="xs">{dateAgo(review.createdAt)}</Text>
          </div>
        </Flex>
      </Flex>
    </Box>
  );
}

const ClientImage = styled(ImageWrapper)`
  width: 46px;
  height: 46px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
`;

const ReviewText = styled.p`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;

  -webkit-line-clamp: 3;
  white-space: pre-wrap;
  word-wrap: break-word;
  ${({ theme }) => theme.typography.scale.base};
`;
