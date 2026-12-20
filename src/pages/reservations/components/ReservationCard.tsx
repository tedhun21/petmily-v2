import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import type { Reservation } from '@/types/reservation.type';
import type { Pet } from '@/types/pet.type';
import Text from '@/components/ui/atoms/Text/Text';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import dayjs from 'dayjs';
import { formatStatus } from '../:id/page';
import { css } from '@emotion/react';

interface CareCardProps {
  reservation: Reservation;
}

export default function ReservationCard({ reservation }: CareCardProps) {
  const startDay = dayjs(reservation.startDate);
  const endDay = dayjs(reservation.endDate);
  const isSameDate = startDay.isSame(endDay, 'day');
  const reservationDate = isSameDate
    ? `${startDay.format('M월 D일 (ddd)')}`
    : `${startDay.format('M월 D일 (ddd)')} ~ ${endDay.format('M월 D일 (ddd)')}`;

  const reservationTime = `${dayjs(reservation.startTime, 'HH:mm:ss').format('HH:mm')} ~ ${dayjs(reservation.endTime, 'HH:mm:ss').format('HH:mm')}`;

  return (
    <Link to={`/reservations/${reservation?.id}`}>
      <Box
        $p="md"
        $br="lg"
        $shadow="lg"
        css={(theme) => css`
          border: 1px solid ${theme.colors.border.default};
        `}
      >
        <Flex $dir="col" $gap="sm">
          <Flex $justify="between">
            <Flex $align="center" $gap="sm">
              <PetsitterImageWrapper>
                <ImageCentered src={reservation?.petsitterUser?.photo ?? '/imgs/user-profile.webp'} />
              </PetsitterImageWrapper>
              <Text $size="base">{reservation?.petsitterUser?.nickname}</Text>
            </Flex>
            <Text $size="lg" $weight="bold" $color="accent">
              {formatStatus(reservation?.status)}
            </Text>
          </Flex>

          <Flex $dir="col">
            <Flex $align="center" $gap="xs">
              <Text $size="sm">일시:</Text>
              <Text $size="xs">{reservationDate}</Text>
            </Flex>
            <Flex>
              <Text $size="sm">시간:</Text>
              <Text $size="xs">{reservationTime}</Text>
            </Flex>
            <Flex $align="center" $gap="xs">
              <Text $size="sm">맡기실 펫:</Text>
              <Flex $gap="xs">
                {reservation?.pets?.map((pet: Pet) => (
                  <Text key={pet.id} $size="xs" $weight="bold">
                    {pet.name}
                  </Text>
                ))}
              </Flex>
            </Flex>
          </Flex>
        </Flex>
      </Box>
    </Link>
  );
}

const PetsitterImageWrapper = styled(ImageWrapper)`
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.radius.md};
`;
