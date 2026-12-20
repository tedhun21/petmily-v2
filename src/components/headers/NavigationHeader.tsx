import styled from '@emotion/styled';

import TopHeader from './components/top-header/TopHeader';
import NavigationBar from './components/NavigationBar';
import { useEffect, useRef } from 'react';

export default function NavigationHeader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      document.documentElement.style.setProperty('--navigation-header-height', `${entry.contentRect.height}px`);
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <Sticky ref={ref}>
      <TopHeader />
      <NavigationBar />
    </Sticky>
  );
}

const Sticky = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.background.surface};
  z-index: ${({ theme }) => theme.zIndex.header};
`;
