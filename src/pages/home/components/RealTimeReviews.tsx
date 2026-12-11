import useSWR from 'swr';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { fetcher } from '@/api';
import ReviewCard from './RealTimeReviewCard';
import type { Review } from '@/types/review.type';
import Text from '@/components/ui/atoms/Text/Text';
import RealTimeReviewCardSkeleton from './RealTimeReviewsSkeleton';

const LIMIT = 10;

export default function RealTimeReviews() {
  const { isLoading, data } = useSWR(`/reviews?page=1&limit=${LIMIT}`, fetcher);

  if (isLoading) {
    return (
      <section>
        {Array.from({ length: LIMIT }).map((_, index) => (
          <RealTimeReviewCardSkeleton key={index} />
        ))}
      </section>
    );
  }
  return (
    <section>
      {data && data.results?.length > 0 ? (
        <>
          <Text $size="lg">실시간 리뷰</Text>
          <Swiper
            slidesPerView="auto"
            centeredSlides={true}
            spaceBetween={16}
            grabCursor={true}
            loop={false}
            pagination={{
              dynamicBullets: true,
              clickable: true,
            }}
            autoplay={{
              delay: 5000,
              disableOnInteraction: false,
            }}
            modules={[Autoplay, Pagination, Navigation]}
            style={{ width: '100%' }}
          >
            {data &&
              data?.results.length > 0 &&
              data?.results.map((review: Review) => (
                <SwiperSlide key={review.id} style={{ width: '300px' }}>
                  <ReviewCard review={review} />
                </SwiperSlide>
              ))}
          </Swiper>
        </>
      ) : null}
    </section>
  );
}
