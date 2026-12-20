import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import { css } from '@emotion/react';
import { CalendarDays, Clock4, Copy, Map, MapPin, Star } from 'lucide-react';
import { fetcher, patcher } from '@/api';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import Confirm from '@/pages/users/:id/book/component/Confirm';
import Button from '@/components/ui/atoms/Button/Button';
import { ReservationStatus } from '@/types/reservation.type';
import dayjs from 'dayjs';
import { PetSpecies, type Pet } from '@/types/pet.type';
import { Divider, ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import styled from '@emotion/styled';
import Flex from '@/components/ui/Flex';
import Text from '@/components/ui/atoms/Text/Text';

import { useClipboard } from '@/components/useClipboard';
import Header from '@/components/headers/Header';
import Box from '@/components/ui/Box';

export default function ConfirmPage() {
  const navigate = useNavigate();
  const { reservationId } = useParams();

  const [checked, setChecked] = useState(false);

  const { copy } = useClipboard();

  // 펫시터 정보를 토대로 예약 가져오기 (draft 상태)
  const { data: reservation } = useAuthSWR(`/reservations/${reservationId}`, fetcher);

  const { trigger } = useAuthSWRMutation(reservation?.id ? `/reservations/${reservation.id}` : null, patcher, {
    onSuccess: (data) => {
      if (data?.status === ReservationStatus.PENDING) {
        navigate(`/reservations`);
      }
    },
  });

  const displaySpecies = (species?: PetSpecies) => {
    switch (species) {
      case PetSpecies.DOG:
        return '강아지';
      case PetSpecies.CAT:
        return '고양이';
      default:
        return '반려동물';
    }
  };

  const handelReserve = () => {
    const payload = {
      status: ReservationStatus.PENDING,
    };

    trigger(payload);
  };

  const displayDate =
    reservation?.startDate && reservation?.endDate
      ? dayjs(reservation.startDate).isSame(reservation.endDate)
        ? `${dayjs(reservation.startDate).format('YYYY년 MM월 DD일 (ddd)')}`
        : `${dayjs(reservation.startDate).format('YYYY년 MM월 DD일 (ddd)')} - ${dayjs(reservation.endDate).format('YYYY년 MM월 DD일 (ddd)')}`
      : '';

  const displayTime =
    reservation?.startTime && reservation?.endTime
      ? `${reservation.startTime.slice(0, 5)} ~ ${reservation.endTime.slice(0, 5)}`
      : '';

  const getDurationText = (startTime?: string, endTime?: string) => {
    if (!startTime || !endTime) return '';

    const start = dayjs(`2000-01-01 ${startTime}`);
    const end = dayjs(`2000-01-01 ${endTime}`);

    const diffMinutes = end.diff(start, 'minute');
    if (diffMinutes <= 0) return '';

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    if (hours > 0 && minutes > 0) return `총 ${hours}시간 ${minutes}분`;
    if (hours > 0) return `총 ${hours}시간`;
    return `총 ${minutes}분`;
  };

  return (
    <>
      <Header>
        <Header.Center>예약 확인</Header.Center>
      </Header>

      <Box $p="lg">
        <Flex $dir="col" $gap="lg">
          {/* 펫시터 정보 */}
          <Box $p="lg" $br="lg" css={{ border: '1px solid grey' }}>
            <Flex $gap="lg" css={{ paddingBottom: '12px' }}>
              <PetsitterImageWrapper>
                <ImageCentered src={reservation?.petsitter?.photo ?? '/imgs/user-profile.webp'} />
              </PetsitterImageWrapper>

              <Flex $dir="col" $justify="center">
                <div>
                  <Text $size="xl">{`${reservation?.petsitter?.nickname}  펫시터`}</Text>
                </div>

                <Flex $align="center" $gap="xs">
                  <Star
                    size={16}
                    fill="currentColor"
                    css={(theme) => css`
                      color: ${theme.colors.background.accent};
                    `}
                  />
                  <Text $size="sm" $weight="bold" $color="inverse">
                    {reservation?.petsitter?.star != null ? reservation.petsitter?.star : '-'}
                  </Text>
                  ·
                  <div>
                    <Text $size="sm">리뷰 {reservation?.petsitter?.reviewCount}개</Text>
                  </div>
                </Flex>
              </Flex>
            </Flex>

            <Divider />

            <Flex $dir="col" $gap="xl" css={{ paddingTop: '12px' }}>
              <Flex $align="center" $gap="md">
                <CalendarDays />
                <Flex $dir="col" $gap="xs">
                  <Text $size="xs">예약 날짜</Text>
                  <Text $size="sm">{displayDate}</Text>
                </Flex>
              </Flex>

              <Flex $align="center" $gap="md">
                <Clock4 />
                <Flex $dir="col" $gap="xs">
                  <Text $size="xs">예약 시간</Text>
                  <Text $size="sm">{displayTime}</Text>
                  <Text $size="xs">{getDurationText(reservation?.startTime, reservation?.endTime)}</Text>
                </Flex>
              </Flex>
            </Flex>
          </Box>

          {/* 펫 정보 */}
          <div
            css={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              border: '1px solid gray',
              padding: '8px',
              borderRadius: '10px',
            }}
          >
            <span>{`예약 반려동물 (${reservation?.pets?.length ?? 0}마리)`}</span>

            <ul css={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {reservation?.pets?.map((pet: Pet) => (
                <li key={pet.id}>
                  <Flex $gap="lg">
                    <PetImageWrapper>
                      <ImageCentered
                        src={
                          pet?.photo
                            ? pet.photo
                            : pet?.species === PetSpecies.DOG
                              ? '/imgs/dog-profile.webp'
                              : pet?.species === PetSpecies.CAT
                                ? '/imgs/cat-profile.webp'
                                : undefined
                        }
                      />
                    </PetImageWrapper>

                    <Flex $dir="col" $justify="center" $gap="md">
                      <Text $weight="bold">{pet?.name}</Text>
                      <Text $size="sm">
                        {`${displaySpecies(pet?.species)}`} · {pet?.breed} · {pet?.age}살
                      </Text>
                    </Flex>
                  </Flex>
                </li>
              ))}
            </ul>
          </div>

          {/* 돌봄 장소 */}
          <div
            css={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              border: '1px solid gray',
              padding: '8px',
              borderRadius: '10px',
            }}
          >
            <span>방문 주소</span>
            <Flex $align="center" $gap="md">
              <MapPin />
              <span>{reservation?.address}</span>
            </Flex>

            <Divider />

            <Text $size="sm">상세 주소</Text>
            <span>{reservation?.detailAddress}</span>

            <Flex>
              <button
                type="button"
                onClick={() => copy(`${reservation?.address} ${reservation?.detailAddress}`, '주소가 복사되었습니다.')}
                css={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
              >
                <Copy />
                <span>주소 복사</span>
              </button>
              <button css={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                <Map />
                <span>지도 보기</span>
              </button>
            </Flex>
          </div>

          <Confirm value={checked} onValueChange={setChecked} />
        </Flex>
      </Box>

      <BottomCTA>
        <Button type="button" onClick={handelReserve} disabled={!checked} variant="accent" size="2xl" fullWidth>
          예약하기
        </Button>
      </BottomCTA>
    </>
  );
}

const PetsitterImageWrapper = styled(ImageWrapper)`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const PetImageWrapper = styled(ImageWrapper)`
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.radius.md};
`;
