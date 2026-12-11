import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { useAuthSWR } from '@/hooks/authSWR';
import { fetcher } from '@/api';
import type { Petsitter } from '@/types/user.type';
import UsedPetsitterCard from './PreviousPetsitterCard';
import UsedPetsittersSkeleton from './PreviousPetsittersSkeleton';
import type { OffsetResponse } from '@/types/common.type';
import Text from '@/components/ui/atoms/Text/Text';

const LIMIT = 10;

export default function UsedPetsitters() {
  const { data: me } = useAuthSWR('/users/me', fetcher);

  const { data, isLoading } = useAuthSWR(`/reservations/previous-petsitters?page=1&limit=${LIMIT}`, fetcher);

  if (!me) return null;

  if (isLoading) {
    return (
      <section>
        {Array.from({ length: LIMIT }).map((_, index) => (
          <UsedPetsittersSkeleton key={index} />
        ))}
      </section>
    );
  }

  return (
    <section>
      {data && data[0]?.results.length > 0 && (
        <>
          <Text $size="lg">이용한 펫시터 서비스</Text>
          <Swiper
            slidesPerView="auto"
            modules={[Pagination]}
            spaceBetween={8}
            pagination={{ dynamicBullets: true }}
            style={{ width: '100%' }}
          >
            {data.map((page: OffsetResponse<Petsitter>) =>
              page?.results?.map((petsitter: Petsitter) => (
                <SwiperSlide key={petsitter.user.id} style={{ width: '220px' }}>
                  <UsedPetsitterCard petsitter={petsitter} />
                </SwiperSlide>
              )),
            )}
          </Swiper>
        </>
      )}
    </section>
  );
}
