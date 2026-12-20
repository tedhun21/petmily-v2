import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import { ChevronRight, Star } from 'lucide-react';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import Text from '@/components/ui/atoms/Text/Text';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { css } from '@emotion/react';
import type { User } from '@/types/user.type';

interface PetsitterCardProps {
  petsitterUser: User;
}

export default function PetsitterCard({ petsitterUser }: PetsitterCardProps) {
  const otherUserIds = [petsitterUser.id];
  const params = new URLSearchParams();
  if (petsitterUser.id !== undefined) {
    otherUserIds.forEach((id) => params.append('otherUserIds', id.toString()));
  }

  return (
    <section>
      <Box
        $p="md"
        $br="lg"
        css={(theme) => css`
          border: 1px solid ${theme.colors.border.default};
          background-color: ${theme.colors.background.box.default};
        `}
      >
        <Flex $justify="between" $align="center">
          <Flex $gap="md">
            <PetsitterImage>
              <ImageCentered src={petsitterUser?.photo ?? '/imgs/user-profile.webp'} alt="petsitter_photo" />
            </PetsitterImage>

            <Flex $dir="col">
              <Text $size="lg" $weight="bold">
                {petsitterUser?.nickname}
              </Text>

              <Flex $align="center" $gap="sm">
                <Star
                  size={16}
                  fill="currentColor"
                  css={(theme) => css`
                    color: ${theme.colors.background.accent};
                  `}
                />
                <Text $size="lg">{petsitterUser?.petsitterProfile?.star ?? '-'}</Text>
                <Text>(리뷰 {petsitterUser?.petsitterProfile?.reviewCount}개)</Text>
              </Flex>

              <Text $size="xs" $color="secondary">
                {petsitterUser?.petsitterProfile?.possibleLocations?.join(' · ') ?? ''}
              </Text>
            </Flex>
          </Flex>

          <Link to={`/users/${petsitterUser?.id}`}>
            <ChevronRight />
          </Link>
        </Flex>
      </Box>
    </section>
  );
}

const PetsitterImage = styled(ImageWrapper)`
  width: 64px;
  height: 64px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
`;
