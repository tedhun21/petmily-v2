import { useContext, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuthSWR } from '@/hooks/authSWR';
import { SocketContext } from '@/contexts/SocketProvider';
import { fetcher } from '@/api';
import PetsitterCard from './components/PetsitterCard';
import PetContainer from './components/PetContainer';
import ProgressButton from './components/ProgressButton';
import ClientCard from './components/ClientCard';
import { UserRole } from '@/types/user.type';
import Text from '@/components/ui/atoms/Text/Text';
import Header from '@/components/headers/Header';
import Flex from '@/components/ui/Flex';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import { ReservationStatus } from '@/types/reservation.type';
import Box from '@/components/ui/Box';
import { timeRange } from '@/utils/date';
import { CalendarDays, Check, ChevronRight, Clock, MapPin } from 'lucide-react';
import styled from '@emotion/styled';
import dayjs from 'dayjs';
import type { JournalActivity } from '@/types/journal.type';
import LatestActivitiesCard from './components/LatestActivitiesCard';
import { css } from '@emotion/react';

export const formatStatus = (status: string) => {
  switch (status) {
    case ReservationStatus.PENDING:
      return '대기중';
    case ReservationStatus.ACCEPTED:
      return '예약확정';
    case ReservationStatus.CANCELED:
      return '취소됨';
    case ReservationStatus.IN_PROGRESS:
      return '진행중';
    case ReservationStatus.COMPLETED:
      return '완료';
    default:
      return '';
  }
};

const ACTIVE_STEPS = [
  { step: 1, status: ReservationStatus.PENDING, label: '대기중' },
  { step: 2, status: ReservationStatus.ACCEPTED, label: '예약확정' },
  { step: 3, status: ReservationStatus.IN_PROGRESS, label: '진행중' },
  { step: 4, status: ReservationStatus.COMPLETED, label: '완료됨' },
] as const;

export default function ReservationPage() {
  const { id } = useParams();

  const { socket } = useContext(SocketContext);

  const { data: me } = useAuthSWR('/users/me', fetcher);
  const { data: reservation, mutate } = useAuthSWR(id ? `/reservations/${id}` : null, fetcher);

  const displayDate =
    reservation?.startDate && reservation?.endDate
      ? dayjs(reservation.startDate).isSame(reservation.endDate)
        ? `${dayjs(reservation.startDate).format('YYYY년 MM월 DD일 (ddd)')}`
        : `${dayjs(reservation.startDate).format('YYYY년 MM월 DD일 (ddd)')} - ${dayjs(reservation.endDate).format('YYYY년 MM월 DD일 (ddd)')}`
      : '';

  useEffect(() => {
    if (!me || !socket || !reservation?.id) return;

    socket.emit('joinReservation', reservation.id);

    const handleStatusUpdate = (updatedStatus: { newStatus: ReservationStatus }) => {
      const { newStatus } = updatedStatus;
      mutate(
        (current: { status: ReservationStatus }) => ({
          ...current,
          status: newStatus,
        }),
        false,
      );
    };

    socket.off('listenStatus').on('listenStatus', handleStatusUpdate);

    return () => {
      socket.off('listenStatus', handleStatusUpdate);
    };
  }, [me, socket, reservation, mutate]);

  const currentIndex = ACTIVE_STEPS.findIndex((item) => item.status === reservation?.status);

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
        <Header.Center>
          <Text $size="xl">예약</Text>
        </Header.Center>
      </Header>

      <Flex $dir="col" $gap="xl">
        <Flex $dir="col" $align="center" $gap="sm">
          <div style={{ width: '100%' }}>
            <List css={{ display: 'flex', alignItems: 'flex-start', listStyle: 'none' }}>
              {ACTIVE_STEPS.map((item, index) => {
                const completed = index < currentIndex;
                const active = index === currentIndex;

                return (
                  <Item key={item.status}>
                    <Indicator $active={active} $completed={completed}>
                      {completed ? <Check size={14} /> : item.step}
                    </Indicator>

                    <Label $active={active}>{item.label}</Label>
                  </Item>
                );
              })}
            </List>
          </div>
        </Flex>

        {/* TODO: skeleton */}
        {me?.role === UserRole.PETSITTER ? (
          reservation?.clientUser ? (
            <ClientCard clientUser={reservation?.clientUser} />
          ) : null
        ) : me?.role === UserRole.CLIENT ? (
          reservation?.petsitterUser ? (
            <PetsitterCard petsitterUser={reservation?.petsitterUser} />
          ) : null
        ) : null}

        <PetContainer pets={reservation?.pets} />

        {/* 상세 예약 정보 */}
        <Box
          $p="md"
          $br="lg"
          css={(theme) => css`
            border: 1px solid ${theme.colors.border.default};
            background-color: ${theme.colors.background.box.default};
          `}
        >
          <Flex $dir="col" $gap="lg">
            <Flex $align="center" $gap="md">
              <CalendarDays />
              <Flex $dir="col" $gap="sm">
                <Text $size="sm" $color="secondary">
                  예약 날짜
                </Text>
                <Text>{displayDate}</Text>
              </Flex>
            </Flex>
            <Flex $align="center" $gap="md">
              <Clock />
              <Flex $dir="col" $gap="sm">
                <Text $size="sm" $color="secondary">
                  예약 시간
                </Text>
                <Text>{timeRange(reservation?.startTime, reservation?.endTime, true)}</Text>
              </Flex>
            </Flex>
            <Flex $justify="between" $align="center">
              <Flex $align="center" $gap="md">
                <MapPin />
                <Flex $dir="col" $gap="sm">
                  <Text $size="sm" $color="secondary">
                    돌봄 장소
                  </Text>
                  <Flex $dir="col">
                    <Text>{reservation?.address}</Text>
                    <Text $size="xs" $color="secondary">
                      상세주소: {reservation?.detailAddress}
                    </Text>
                  </Flex>
                </Flex>
              </Flex>

              <Link to={`/reservations/${reservation?.id}/maps`}>
                <Flex $align="center" $gap="sm">
                  <Text $size="sm" $color="accent">
                    지도 보기
                  </Text>
                  <ChevronRight size={16} />
                </Flex>
              </Link>
            </Flex>
          </Flex>
        </Box>

        {reservation?.id && (
          <LatestActivitiesCard
            reservationId={reservation.id}
            activities={reservation.latestActivities as JournalActivity[] | undefined}
          />
        )}
      </Flex>

      {me && reservation && (
        <BottomCTA>
          <ProgressButton me={me} reservation={reservation} />
        </BottomCTA>
      )}
    </>
  );
}

export const List = styled.ol`
  display: flex;
  align-items: flex-start;
  width: 100%;
  padding: 0;
  margin: 0;
  list-style: none;
`;

export const Item = styled.li`
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 14px;
    left: calc(50% + 20px);
    width: calc(100% - 40px);
    height: 2px;
    background: ${({ theme }) => theme.colors.border.divider.default};
  }
`;

export const Indicator = styled.div<{
  $active: boolean;
  $completed: boolean;
}>`
  position: relative;
  z-index: 1;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 28px;
  height: 28px;
  border-radius: 50%;

  color: ${({ $active, $completed }) => ($active || $completed ? '#fff' : '#888')};

  background: ${({ $active, $completed, theme }) =>
    $active || $completed ? theme.colors.background.accent : theme.colors.background.layer1};

  ${({ theme }) => theme.typography.scale.lg};
`;

export const Label = styled.span<{ $active: boolean }>`
  font-size: 12px;
  white-space: nowrap;

  color: ${({ $active, theme }) => ($active ? theme.colors.text.accent : theme.colors.text.secondary)};

  font-weight: ${({ $active, theme }) => ($active ? theme.typography.fontWeight.bold : theme.typography.fontWeight.regular)};
`;
