import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { SocketContext } from '@/contexts/SocketProvider';
import Spinner from '@/components/Spinner';
import { ReservationStatus, type Reservation } from '@/types/reservation.type';
import { UserRole, type User } from '@/types/user.type';
import Button from '@/components/ui/atoms/Button/Button';
import Flex from '@/components/ui/Flex';
import dayjs from 'dayjs';
import { useAuthSWRMutation } from '@/hooks/authSWR';
import { patcher } from '@/api';

interface ProgressButtonProps {
  me: User;
  reservation: Reservation;
}

export default function ProgressButton({ me, reservation }: ProgressButtonProps) {
  const navigate = useNavigate();
  const { socket } = useContext(SocketContext);

  const isToday = dayjs(reservation?.startDate).isSame(dayjs(), 'day');
  const isCareEnded = !dayjs().isBefore(dayjs(`${reservation.endDate}T${reservation.endTime}`));

  const { isMutating, trigger: updateTrigger } = useAuthSWRMutation(
    reservation?.id ? `/reservations/${reservation.id}` : null,
    patcher,
  );

  const handleUpdateStatus = (newStatus: ReservationStatus) => {
    updateTrigger({ status: newStatus });
  };

  const goReview = () => navigate(`/reservations/${reservation.id}/review`);
  const goJournal = () => navigate(`/reservations/${reservation.id}/journal`);

  return (
    <Flex
      $gap="sm"
      css={{
        width: '100%',
        '> button': {
          flex: 1,
        },
      }}
    >
      {/* 펫시터 */}
      {me.role === UserRole.PETSITTER && (
        <>
          {reservation.status === ReservationStatus.PENDING && (
            <>
              <Button
                variant="secondary"
                size="xl"
                disabled={isMutating}
                onClick={() => handleUpdateStatus(ReservationStatus.CANCELED)}
              >
                취소
              </Button>
              <Button
                variant="accent"
                size="xl"
                disabled={isMutating}
                onClick={() => handleUpdateStatus(ReservationStatus.ACCEPTED)}
              >
                {isMutating ? <Spinner /> : '수락'}
              </Button>
            </>
          )}

          {reservation.status === ReservationStatus.ACCEPTED && (
            <Button
              variant="accent"
              size="xl"
              disabled={isMutating}
              onClick={() => handleUpdateStatus(ReservationStatus.IN_PROGRESS)}
            >
              {isMutating ? <Spinner /> : '돌봄 시작'}
            </Button>
          )}

          {reservation.status === ReservationStatus.IN_PROGRESS && (
            <>
              <Button variant="accent" size="xl" onClick={goJournal}>
                {reservation.journal ? '돌봄일지 수정' : '돌봄일지 작성'}
              </Button>
              {isCareEnded && (
                <Button
                  variant="accent"
                  size="xl"
                  disabled={isMutating}
                  onClick={() => handleUpdateStatus(ReservationStatus.COMPLETED)}
                >
                  {isMutating ? <Spinner /> : '돌봄 완료'}
                </Button>
              )}
            </>
          )}

          {reservation.status === ReservationStatus.COMPLETED && (
            <Button variant="accent" size="xl" onClick={goJournal}>
              돌봄일지 보기
            </Button>
          )}
        </>
      )}

      {/* 고객 */}
      {me.role === UserRole.CLIENT && (
        <>
          {reservation.status === ReservationStatus.PENDING && (
            <Button>{isMutating ? <Spinner /> : '예약 취소'}</Button>
          )}

          {reservation.status === ReservationStatus.ACCEPTED && (
            <>
              <Button disabled size="xl">
                예약 확정
              </Button>
              <Button size="xl" disabled={isMutating} onClick={() => handleUpdateStatus(ReservationStatus.CANCELED)}>
                {isMutating ? <Spinner /> : '취소'}
              </Button>
            </>
          )}

          {reservation.status === ReservationStatus.IN_PROGRESS && <Button>돌봄 진행중</Button>}

          {reservation.status === ReservationStatus.COMPLETED && (
            <>
              <Button variant="accent" size="xl" onClick={goReview}>
                {reservation.review ? '리뷰 수정' : '리뷰 작성'}
              </Button>
              <Button disabled size="xl">
                돌봄 완료
              </Button>
            </>
          )}
        </>
      )}
    </Flex>
  );
}
