import { Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import { css } from '@emotion/react';
import Box from '@/components/ui/Box';

const events = ['첫 만남\n 50% 할인 쿠폰', '내 반려동물 자랑대회', '펫 친구 초대 이벤트'];

export default function EventSwiper() {
  const delay = 3000 / events.length;
  return (
    <Swiper modules={[Pagination]} pagination={{ dynamicBullets: true, clickable: true }} autoplay={{ delay }}>
      {events.map((event, index) => (
        <SwiperSlide key={index}>
          <Box
            $p="2xl"
            $br="lg"
            $shadow="md"
            css={(theme) => css`
              border: 1px solid ${theme.colors.border.default};
            `}
          >
            {event}
          </Box>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
