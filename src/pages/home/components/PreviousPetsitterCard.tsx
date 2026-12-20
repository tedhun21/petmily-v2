import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import { css } from '@emotion/react';
import { Star } from 'lucide-react';
import { timeRange, weekdays } from '@/utils/date';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import type { Petsitter } from '@/types/user.type';
import Text from '@/components/ui/atoms/Text/Text';
import Flex from '@/components/ui/Flex';

interface IProps {
  petsitter: Petsitter;
}

export default function PreviousPetsitterCard({ petsitter }: IProps) {
  const possibleTimeRange = timeRange(petsitter?.possibleStartTime ?? null, petsitter?.possibleEndTime ?? null);

  return (
    <Link to={`/users/${petsitter.user.id}`}>
      <PetsitterImage>
        <ImageCentered src={petsitter.user?.photo ?? '/imgs/user-profile.webp'} alt="petsitter_photo" />
      </PetsitterImage>

      <Flex $dir="col" $justify="between" $gap="sm">
        <Flex>
          {/* <span>{petsitter?.nickname}</span> */}
          <span>·</span>
          {petsitter.star && (
            <Flex $align="center" $gap="xs">
              <Star
                size={16}
                fill="currentColor"
                css={(theme) => css`
                  color: ${theme.colors.background.accent};
                `}
              />
              <span>{petsitter?.star}</span>
            </Flex>
          )}
        </Flex>
        <Flex $gap="xs">
          {petsitter?.possibleDays?.map((day: string, index: number) => {
            const matchedDay = weekdays.find((weekday) => weekday.value === day);
            return (
              <Text $size="xs" color="secondary" key={index}>
                {matchedDay?.label}
              </Text>
            );
          })}
        </Flex>
        <Flex $gap="xs">
          <Text $size="xs" $color="secondary">
            {possibleTimeRange}
          </Text>
        </Flex>
      </Flex>
    </Link>
  );
}

const PetsitterImage = styled(ImageWrapper)`
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
`;
