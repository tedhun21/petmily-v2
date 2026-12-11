import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import HomeAd from '@/pages/home/components/HomeAd';
import RealTimeReviews from './components/RealTimeReviews';
import PreviousPetsitters from './components/PreviousPetsitters';
import NavigationHeader from '@/components/headers/NavigationHeader';
import EventSwiper from './components/EventSwiper';
import AdSwiper from './components/AdSwiper';
import Box from '@/components/ui/Box';
import Button from '@/components/ui/atoms/Button/Button';

export default function HomePage() {
  return (
    <>
      <NavigationHeader />
      <main>
        <HomeAd />

        <NoticeWrapper>
          <Button asChild>
            <Link to="/faq">자주 묻는 질문</Link>
          </Button>
        </NoticeWrapper>

        <Box $p="md">
          <EventSwiper />
        </Box>

        <Box $p="md">
          <AdSwiper />
        </Box>

        <PreviousPetsitters />

        <RealTimeReviews />
      </main>
    </>
  );
}

const NoticeWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  padding: 8px;
`;
